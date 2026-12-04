import type {
  GetModuloIdRowsData,
  GetModuloIdRowsParam,
} from "./get_modulo_id_rows/type";
import type {
  GetTimestampSampledRowsData,
  GetTimestampSampledRowsParam,
} from "./get_timestamp_sampled_rows/type";
import type {
  GetCountGraphRowsData,
  GetCountGraphRowsParam,
} from "./get_count_graph_rows/type";
import type {
  GetCountGraphBoundsData,
  GetCountGraphBoundsParam,
} from "./get_count_graph_bounds/type";

export type QueryDataMap = {
  get_modulo_id_rows: GetModuloIdRowsData[];
  get_timestamp_sampled_rows: GetTimestampSampledRowsData[];
  get_count_graph_rows: GetCountGraphRowsData[];
  get_count_graph_bounds: GetCountGraphBoundsData;
};

export type QueryParamOption =
  | GetModuloIdRowsParam
  | GetTimestampSampledRowsParam
  | GetCountGraphRowsParam
  | GetCountGraphBoundsParam;

export type QueryData<T extends QueryParamOption> =
  T extends GetModuloIdRowsParam
    ? GetModuloIdRowsData[]
    : T extends GetTimestampSampledRowsParam
      ? GetTimestampSampledRowsData[]
      : T extends GetCountGraphRowsParam
        ? GetCountGraphRowsData[]
        : T extends GetCountGraphBoundsParam
          ? GetCountGraphBoundsData
          : never;
