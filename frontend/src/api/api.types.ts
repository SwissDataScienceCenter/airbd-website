export type filterParams = {
  modalities?: string[];
  conditions?: string[];
  tasks?: string[];
  stimulations?: string[];
  age_groups?: string[];
};

export type getDatasetsParams = {
  filter?: filterParams;
};

export type ageRangeType = {
  min?: number | null;
  max?: number | null;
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
  age_range?: ageRangeType;
  created_at: string;
  updated_at: string;
};

export type getDatasetsResponse = {
  results: DatasetRecord[];
};

export type fullFacetsKeysType =
  "modalities" | "stimulations" | "conditions" | "tasks" | "age_groups";
export type facetsKeysType =
  "modalities" | "stimulations" | "conditions" | "tasks";
export const facetsKeys: facetsKeysType[] = [
  "modalities",
  "stimulations",
  "conditions",
  "tasks",
];

export type facets = {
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
