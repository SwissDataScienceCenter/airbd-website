import { datasets } from "./seeds";
import type { DatasetRecord } from "../api/api.types";

export const fakeDatasets = {
  records: {} as Record<string, DatasetRecord>,

  async getAll(): Promise<DatasetRecord[]> {
    return Object.keys(fakeDatasets.records)
      .map((key) => fakeDatasets.records[key])
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  },

  async get(id: string): Promise<DatasetRecord | null> {
    return fakeDatasets.records[id] || null;
  },

  // @ts-expect-error: any is used here to allow for flexible input values
  async create(values): Promise<DatasetRecord> {
    // Generate a random createdAt date within the last 10 seconds
    const createdAt = new Date(
      Date.parse(values.store?.promotions[0].date || new Date().toDateString()),
    );
    const updatedAt = createdAt;
    const description = values.store?.description?.Abstract || "";
    const newDataset = { createdAt, updatedAt, description, ...values };
    fakeDatasets.records[newDataset.id] = newDataset;
    return newDataset;
  },
};

// Pre-populate the fake datasets with some initial data from seeds.ts
datasets.forEach((dataset) => {
  fakeDatasets.create(dataset);
});
