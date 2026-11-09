export type getDatasetsParams = {
  limit?: number;
  offset?: number;
  sort?: string[];
  filter?: Record<string, unknown>;
};

export type DatasetRecord = {
  id: string;
  slug: string;
  title: string;
  description?: string;
  organization?: string;
  participants?: number;
  modalities?: string[];
  conditions?: string;
  label_coverage?: number;
  created_at: string;
  updated_at: string;
};

export type getDatasetsResponse = {
  limit: number;
  offset: number;
  total: number;
  results: DatasetRecord[];
};
