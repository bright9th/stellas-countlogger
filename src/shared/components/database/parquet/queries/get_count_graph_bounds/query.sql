SELECT MIN(timestamp) * 1000 AS minimum_timestamp,
       MAX(timestamp) * 1000 AS maximum_timestamp
FROM read_parquet('messages.parquet');
