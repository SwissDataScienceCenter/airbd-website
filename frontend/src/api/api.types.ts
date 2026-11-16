export type getDatasetsParams = {
  filter?: Record<string, string[]>;
};

export type DatasetRecord = {
  id: string;
  slug: string;
  title: string;
  description?: string;
  organizations?: string[];
  participants?: number;
  modalities?: string[];
  conditions?: string[];
  tasks?: string[];
  stimulations?: string[];
  age_range?: { min: number; max: number };
  created_at: string;
  updated_at: string;
};

export type getDatasetsResponse = {
  limit: number;
  offset: number;
  total: number;
  results: DatasetRecord[];
};

export type facetsKeys =
  "modalities" | "stimulations" | "conditions" | "tasks" | "age_groups";

type facets = {
  id: string;
  name: string;
  count: number;
};

type ageFacets = {
  id: string;
  name: string;
  count: number;
  age_range: { min?: number; max?: number };
};

export type getDatasetsFacetsResponse = {
  modalities?: facets[];
  conditions?: facets[];
  tasks?: facets[];
  stimulations?: facets[];
  age_groups?: ageFacets[];
};
