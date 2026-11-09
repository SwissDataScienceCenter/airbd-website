import { datasets } from "./seeds";
import type { DatasetRecord, getDatasetsResponse } from "../api/api.types";

export const fakeDatasets = {
  records: {} as Record<string, DatasetRecord>,

  async getAll(): Promise<DatasetRecord[]> {
    return Object.keys(fakeDatasets.records)
      .map((key) => fakeDatasets.records[key])
      .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
  },

  async get(id: string): Promise<DatasetRecord | null> {
    return fakeDatasets.records[id] || null;
  },

  // @ts-expect-error: any is used here to allow for flexible input values
  async create(values) {
    fakeDatasets.records[values.id] = values;
  },
};

export async function getFakeDatasets(
  limit = 20,
  offset = 0,
): Promise<getDatasetsResponse> {
  // Simulate a network delay for demonstration purposes
  await new Promise((resolve) => setTimeout(resolve, 50));
  const datasets = await fakeDatasets.getAll();
  const results = datasets.slice(offset, offset + limit);
  return {
    limit: limit,
    offset: offset,
    total: datasets.length,
    results: results,
  };
}

// Pre-populate the fake datasets with some initial data from seeds.ts
datasets.forEach((dataset) => {
  fakeDatasets.create(dataset);
});
