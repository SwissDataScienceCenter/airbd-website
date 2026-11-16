import { datasets } from "./seeds";
import type {
  DatasetRecord,
  getDatasetsResponse,
  getDatasetsFacetsResponse,
} from "@/api/api.types";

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

export async function getFakeDatasetsFacets(): Promise<getDatasetsFacetsResponse> {
  return {
    age_groups: [
      {
        id: "d865391d-69b1-4032-9804-99e538f54968",
        name: "Child (0-17)",
        count: 4,
        age_range: {
          min: 0,
          max: 18,
        },
      },
      {
        id: "f381f0e9-537b-44e0-9e62-913f3a54b48e",
        name: "Adult (18-64)",
        count: 8,
        age_range: {
          min: 18,
          max: 65,
        },
      },
      {
        id: "7841dcff-cbdd-4943-93db-c44865df8ec0",
        name: "Senior (65+)",
        count: 5,
        age_range: {
          min: 65,
        },
      },
    ],
    conditions: [
      {
        id: "c33ae933-97d8-5f58-81b5-2904f1414785",
        name: "Epilepsy",
        count: 2,
      },
      {
        id: "019fcd52-b4cd-5438-8d87-e8f9c79307f2",
        name: "Healthy",
        count: 3,
      },
      {
        id: "fa8949a1-e1b1-5419-9cb8-ab78abd56fd7",
        name: "Insomnia",
        count: 1,
      },
    ],
    modalities: [
      {
        id: "604d47e3-aa25-54a0-92f0-07a52e535f77",
        name: "ECoG",
        count: 1,
      },
      {
        id: "e23201cb-8fd8-58ca-9829-3fe4783a5352",
        name: "EEG",
        count: 6,
      },
      {
        id: "21d1fe9e-43f4-5a54-907c-3016257b1032",
        name: "EMG",
        count: 5,
      },
    ],
    stimulations: [
      {
        id: "1ee111e9-df89-5903-b58e-de8759797d2a",
        name: "FES",
        count: 1,
      },
      {
        id: "8bd2fe46-2a7b-5e8d-b6da-b1289fd0b3ad",
        name: "TMS",
        count: 1,
      },
    ],
    tasks: [
      {
        id: "2fa92933-bcec-5967-a7bc-3e4282ded43d",
        name: "Clinical monitoring",
        count: 1,
      },
      {
        id: "bf44d8a4-a03c-5eb3-9c45-f0d158b7b529",
        name: "Grasping",
        count: 1,
      },
      {
        id: "239772ab-7e69-5f64-97c4-d4f976e2ae61",
        name: "Imagined movement",
        count: 1,
      },
    ],
  };
}
