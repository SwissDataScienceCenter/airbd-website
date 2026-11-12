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
