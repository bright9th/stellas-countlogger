import type { QueryIndex, QueryPredicateResult } from "../type";
import type { QueryParamOption } from "../typeExtend";
import query from "./query.sql?raw";
import type { GetCountGraphBoundsData, GetCountGraphBoundsParam } from "./type";

const index: QueryIndex = {
  queryPredicate: async (connection, queryParam: QueryParamOption) => {
    if (queryParam.queryType !== "get_count_graph_bounds")
      return { result: "skipped" };

    const stmt = await connection.prepare(query);
    let predicateResult: QueryPredicateResult<GetCountGraphBoundsParam>;
    try {
      const result = await stmt.query();
      predicateResult = {
        result: "success",
        data: result
          .toArray()
          .map((row) => row.toJSON())[0] as GetCountGraphBoundsData,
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
