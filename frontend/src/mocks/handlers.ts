import { datasets } from "./seeds";
import {
  type DatasetRecord,
  type getDatasetsParams,
  type getDatasetsResponse,
  type getDatasetsFacetsResponse,
  type facets,
  facetsKeys,
  type filterParams,
} from "@/api/api.types";
import { ApiError } from "@/api/errors";

export const fakeDatasets = {
  records: {} as Record<string, DatasetRecord>,

  async getAll(filter: filterParams = {}): Promise<DatasetRecord[]> {
    return Object.keys(fakeDatasets.records)
      .map((key) => fakeDatasets.records[key])
      .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))
      .filter((e) => {
        let res = true;
        facetsKeys.map((key) => {
          if (filter[key] && filter[key].length > 0) {
            const elArray = e[key]?.map((e) => e.toLowerCase());
            res =
              res &&
              filter[key].filter((value) =>
                elArray?.includes(value.toLowerCase()),
              ).length > 0;
          }
        });
        return res;
      });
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
  const datasets = await fakeDatasets.getAll(filter);
  return { results: datasets };
}

// Pre-populate the fake datasets with some initial data from seeds.ts
datasets.forEach((dataset) => {
  fakeDatasets.create(dataset);
});

interface Dictionary<T> {
  [Key: string]: T;
}

type facetsComputeType = {
  modalities: Dictionary<facets>;
  conditions: Dictionary<facets>;
  tasks: Dictionary<facets>;
  stimulations: Dictionary<facets>;
};

export async function getFakeDatasetsFacets(
  params: getDatasetsParams = {},
): Promise<getDatasetsFacetsResponse> {
  const { filter = {} } = params;
  const allDatasets = await fakeDatasets.getAll();
  const facets: facetsComputeType = {
    conditions: {},
    modalities: {},
    stimulations: {},
    tasks: {},
  };

  // Initialize facets
  for (const dataset of allDatasets) {
    for (const key of facetsKeys) {
      for (const el of dataset[key] || []) {
        const id = el.toLowerCase();
        if (!facets[key][id]) {
          facets[key][id] = {
            id: id,
            name: el,
            count: 0,
          };
        }
      }
    }
  }

  // Perform count for each facet
  for (const key of facetsKeys) {
    const datasets = await fakeDatasets.getAll({ ...filter, [key]: [] });
    for (const dataset of datasets) {
      for (const el of dataset[key] || []) {
        facets[key][el.toLowerCase()]["count"] += 1;
      }
    }
  }

  // Format output
  const output: getDatasetsFacetsResponse = {};
  for (const key of facetsKeys) {
    output[key] = [];
    for (const el in facets[key]) {
      output[key].push(facets[key][el]);
    }
    output[key].sort((a, b) => (a.name.localeCompare(b.name) ? 1 : -1));
  }
  return output;
}
