WITH source AS (
    SELECT
        messages.id,
        messages.author_id,
        messages.content,
        messages.timestamp,
        users.username
    FROM read_parquet('messages.parquet') AS messages
    LEFT JOIN read_parquet('users.parquet') AS users
        ON messages.author_id = users.id
    WHERE messages.timestamp * 1000 BETWEEN ? AND ?
),
query_options AS (
    SELECT ?::BIGINT AS target_count
),
bounds AS (
    SELECT MIN(timestamp) AS min_timestamp, MAX(timestamp) AS max_timestamp
    FROM source
),
bucketed AS (
    SELECT
        source.*,
        LEAST(
            CAST(FLOOR(
                (source.timestamp - bounds.min_timestamp)
                / GREATEST(
                    1.0,
                    (bounds.max_timestamp - bounds.min_timestamp)::DOUBLE
                    / query_options.target_count
                )
            ) AS BIGINT),
            query_options.target_count - 1
        ) AS bucket_index
    FROM source
    CROSS JOIN bounds
    CROSS JOIN query_options
),
ranked AS (
    SELECT
        bucketed.*,
        ROW_NUMBER() OVER (
            PARTITION BY bucket_index
            ORDER BY
            CASE WHEN bucketed.bucket_index = 0
                THEN bucketed.timestamp END ASC,
            CASE WHEN bucketed.bucket_index = query_options.target_count - 1
                THEN bucketed.timestamp END DESC,
            ABS(
                bucketed.timestamp
                - (
                    bounds.min_timestamp
                    + (bucketed.bucket_index + 0.5)
                    * GREATEST(
                        1.0,
                        (bounds.max_timestamp - bounds.min_timestamp)::DOUBLE
                        / query_options.target_count
                    )
                )
            ),
            bucketed.timestamp,
            bucketed.id
        ) AS distance_rank
    FROM bucketed
    CROSS JOIN bounds
    CROSS JOIN query_options
)
SELECT id, author_id, content, timestamp, username
FROM ranked
WHERE distance_rank = 1
ORDER BY timestamp, id;
