import type { EnsureQueryParam } from "../type";

export type GetCountGraphRowsParam = EnsureQueryParam<{
  queryType: "get_count_graph_rows";
  params: {
    start_timestamp: number;
    end_timestamp: number;
    target_count: number;
  };
}>;

export type GetCountGraphRowsData = {
  id: number;
  author_id: number;
  content: string;
  timestamp: number;
  username: string | null;
};
