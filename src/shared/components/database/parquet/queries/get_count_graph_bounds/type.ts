import type { EnsureQueryParam } from "../type";

export type GetCountGraphBoundsParam = EnsureQueryParam<{
  queryType: "get_count_graph_bounds";
  params: Record<string, never>;
}>;

export type GetCountGraphBoundsData = {
  minimum_timestamp: number | null;
  maximum_timestamp: number | null;
};
