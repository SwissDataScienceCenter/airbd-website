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

/** Inclusive age range in years. A missing max means no upper limit. */
export type ageRangeType = {
  min: number;
  max?: number;
};

/** Inclusive age range in years of a dataset's participants. */
export type datasetAgeRangeType = {
  min: number;
  max: number;
};

export type DatasetRecord = {
  id: string;
  slug: string;
  title: string;
  description?: string;
  organizations: string[];
  participants: number | null;
  modalities: string[];
  conditions: string[];
  tasks: string[];
  stimulations: string[];
  age_range: datasetAgeRangeType;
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
  /** Datasets in the current results that have this value. */
  count: number;
  /** Datasets matching the other facets' filters that have this value. */
  available: number;
};

type ageFacets = {
  id: string;
  name: string;
  count: number;
  available: number;
  age_range: ageRangeType;
};

export type getDatasetsFacetsResponse = {
  modalities?: facets[];
  conditions?: facets[];
  tasks?: facets[];
  stimulations?: facets[];
  age_groups?: ageFacets[];
};
