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
              // OR within a facet, AND across facets (same as the backend).
              filter[key].some((value) =>
                elArray?.includes(value.toLowerCase()),
              );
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
  // Like the backend: list every value; count = matching datasets that have it,
  // available = datasets matching the other facets' filters that have it.
  const { filter = {} } = params;
  const allDatasets = await fakeDatasets.getAll();
  const matching = new Set(await fakeDatasets.getAll(filter));
  const eligible = Object.fromEntries(
    await Promise.all(
      facetsKeys.map(async (key) => [
        key,
        new Set(await fakeDatasets.getAll({ ...filter, [key]: [] })),
      ]),
    ),
  );
  const facets: facetsComputeType = {
    conditions: {},
    modalities: {},
    stimulations: {},
    tasks: {},
  };

  for (const dataset of allDatasets) {
    for (const key of facetsKeys) {
      for (const el of dataset[key] || []) {
        const id = el.toLowerCase();
        facets[key][id] ??= { id: id, name: el, count: 0, available: 0 };
        if (matching.has(dataset)) facets[key][id].count += 1;
        if (eligible[key].has(dataset)) facets[key][id].available += 1;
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
    output[key].sort((a, b) => a.name.localeCompare(b.name));
  }
  return output;
}
