import type { AsyncDuckDBConnection } from "@duckdb/duckdb-wasm";
import type { QueryData, QueryParamOption } from "./typeExtend";

export type QueryPredicateResult<T extends QueryParamOption> =
  | { result: "success"; data: QueryData<T> }
  | { result: "failed"; reasons: unknown[] };

export type QueryPredicateIndex = (
  connection: AsyncDuckDBConnection,
  queryParam: QueryParamOption
) => Promise<QueryPredicateResult<QueryParamOption>>;

export type QueryPredicate = (
  connection: AsyncDuckDBConnection,
  queryParam: QueryParamOption
) => Promise<{ result: "skipped" } | QueryPredicateResult<QueryParamOption>>;

export type QueryIndex = {
  queryPredicate: QueryPredicate;
};

type QueryParam = {
  queryType: string;
  params: object;
};

export type EnsureQueryParam<T extends QueryParam> = T;

export type QueryTableName = "messages" | "users";
