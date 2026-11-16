import {
  fakeDatasets,
  getFakeDatasets,
  getFakeDatasetsFacets,
} from "@/mocks/handlers";
import type {
  getDatasetsParams,
  getDatasetsResponse,
  getDatasetsFacetsResponse,
} from "./api.types";

const baseUrl = process.env.API_URL || "http://backend:8080";

export async function getDatasets(
  params: getDatasetsParams = {},
): Promise<getDatasetsResponse> {
  const { filter = {} } = params;
  if (process.env.NODE_ENV === "development") {
    return await getFakeDatasets();
  }

  const url = new URL(`${baseUrl}/datasets`);

  if (Object.keys(filter).length > 0) {
    url.searchParams.set("filter", JSON.stringify(filter));
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
    return await response.json();
  } catch {
    return { limit: 0, offset: 0, total: 0, results: [] };
  }
}

export async function getDataset(id: string) {
  if (process.env.NODE_ENV === "development") {
    return fakeDatasets.get(id);
  }

  const url = new URL(`${baseUrl}/datasets/${id}`);
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
    return await response.json();
  } catch {
    return null;
  }
}

export async function getDatasetsFacets(
  params: getDatasetsParams = {},
): Promise<getDatasetsFacetsResponse> {
  const { filter = {} } = params;
  if (process.env.NODE_ENV === "development") {
    return await getFakeDatasetsFacets();
  }

  const url = new URL(`${baseUrl}/datasets/facets`);

  if (Object.keys(filter).length > 0) {
    url.searchParams.set("filter", JSON.stringify(filter));
  }

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch data: ${response.statusText}`);
    }
    return await response.json();
  } catch {
    return {};
  }
}
