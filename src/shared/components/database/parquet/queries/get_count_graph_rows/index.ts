import type { QueryIndex, QueryPredicateResult } from "../type";
import type { QueryParamOption } from "../typeExtend";
import query from "./query.sql?raw";
import type { GetCountGraphRowsData, GetCountGraphRowsParam } from "./type";

const index: QueryIndex = {
  queryPredicate: async (connection, queryParam: QueryParamOption) => {
    if (queryParam.queryType !== "get_count_graph_rows")
      return { result: "skipped" };

    const { start_timestamp, end_timestamp, target_count } = queryParam.params;
    if (
      !Number.isFinite(start_timestamp) ||
      !Number.isFinite(end_timestamp) ||
      start_timestamp > end_timestamp ||
      !Number.isInteger(target_count) ||
      target_count < 1
    ) {
      return {
        result: "failed",
        reasons: ["Invalid time range or target_count:", queryParam.params],
      };
    }

    const stmt = await connection.prepare(query);
    let predicateResult: QueryPredicateResult<GetCountGraphRowsParam>;

    try {
      const result = await stmt.query(
        start_timestamp,
        end_timestamp,
        target_count
      );
      predicateResult = {
        result: "success",
        data: result
          .toArray()
          .map((row) => row.toJSON()) as GetCountGraphRowsData[],
      };
    } catch (error) {
      predicateResult = { result: "failed", reasons: [error] };
    } finally {
      await stmt.close();
    }

    return predicateResult;
  },
};

export default index;
