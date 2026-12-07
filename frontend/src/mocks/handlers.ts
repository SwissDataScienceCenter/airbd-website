import { datasets } from "./seeds";
import {
  type DatasetRecord,
  type getDatasetsParams,
  type getDatasetsResponse,
  type getDatasetsFacetsResponse,
  facetsKeys,
} from "@/api/api.types";
import { ApiError } from "@/api/errors";

export const fakeDatasets = {
  records: {} as Record<string, DatasetRecord>,

  async getAll(): Promise<DatasetRecord[]> {
    return Object.keys(fakeDatasets.records)
      .map((key) => fakeDatasets.records[key])
      .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1));
  },

  async get(id: string): Promise<DatasetRecord> {
    if (!fakeDatasets.records[id]) throw new ApiError("Dataset not found", 404);
    return fakeDatasets.records[id];
  },

  // @ts-expect-error: any is used here to allow for flexible input values
  async create(values) {
    fakeDatasets.records[values.id] = values;
  },
};

export async function getFakeDatasets(
  params: getDatasetsParams = {},
): Promise<getDatasetsResponse> {
  const { filter = {} } = params;
  // Simulate a network delay for demonstration purposes
  await new Promise((resolve) => setTimeout(resolve, 500));
  const datasets = await fakeDatasets.getAll();
  const results = datasets.filter((e) => {
    let res = true;
    facetsKeys.map((key) => {
      if (filter[key] && filter[key].length > 0) {
        const elArray = e[key]?.map((e) => e.toLowerCase());
        res =
          res &&
          filter[key].filter((value) => elArray?.includes(value)).length > 0;
      }
    });
    return res;
  });
  return { results: results };
}

// Pre-populate the fake datasets with some initial data from seeds.ts
datasets.forEach((dataset) => {
  fakeDatasets.create(dataset);
});

export async function getFakeDatasetsFacets(): Promise<getDatasetsFacetsResponse> {
  return {
    age_groups: [
      {
        id: "child",
        name: "Child (0-17)",
        count: 4,
        age_range: {
          min: 0,
          max: 18,
        },
      },
      {
        id: "adult",
        name: "Adult (18-64)",
        count: 8,
        age_range: {
          min: 18,
          max: 65,
        },
      },
      {
        id: "senior",
        name: "Senior (65+)",
        count: 5,
        age_range: {
          min: 65,
        },
      },
    ],
    conditions: [
      {
        id: "epilepsy",
        name: "Epilepsy",
        count: 2,
      },
      {
        id: "healthy",
        name: "Healthy",
        count: 3,
      },
      {
        id: "insomnia",
        name: "Insomnia",
        count: 1,
      },
    ],
    modalities: [
      {
        id: "ecog",
        name: "ECoG",
        count: 1,
      },
      {
        id: "eeg",
        name: "EEG",
        count: 6,
      },
      {
        id: "emg",
        name: "EMG",
        count: 5,
      },
    ],
    stimulations: [
      {
        id: "fes",
        name: "FES",
        count: 1,
      },
      {
        id: "tms",
        name: "TMS",
        count: 1,
      },
    ],
    tasks: [
      {
        id: "monitoring",
        name: "Clinical monitoring",
        count: 1,
      },
      {
        id: "grasping",
        name: "Grasping",
        count: 1,
      },
      {
        id: "movement",
        name: "Imagined movement",
        count: 1,
      },
    ],
  };
}
