import type {
  getDatasetsParams,
  getDatasetsResponse,
  getDatasetsFacetsResponse,
  DatasetRecord,
} from "./api.types";
import { ApiError } from "./errors";

const baseUrl = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/+$/, "");

function apiUrl(path: string) {
  return new URL(`${baseUrl}${path}`, window.location.origin);
}

async function fetchJson<T>(url: URL, what: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new ApiError(
      `Failed to fetch ${what} (${response.status})`,
      response.status,
    );
  }
  return await response.json();
}

export async function getDatasets(
  params: getDatasetsParams = {},
): Promise<getDatasetsResponse> {
  const { filter = {} } = params;
  if (process.env.NODE_ENV === "development") {
    const { getFakeDatasets } = await import("@/mocks/handlers");
    return await getFakeDatasets(params);
  }

  const url = apiUrl("/datasets");

  if (Object.keys(filter).length > 0) {
    url.searchParams.set("filter", JSON.stringify(filter));
  }

  return fetchJson(url, "datasets");
}

export async function getDataset(id: string): Promise<DatasetRecord> {
  if (process.env.NODE_ENV === "development") {
    const { fakeDatasets } = await import("@/mocks/handlers");
    return fakeDatasets.get(id);
  }

  const url = apiUrl(`/datasets/${encodeURIComponent(id)}`);
  return fetchJson(url, "dataset");
}

export async function getDatasetsFacets(
  params: getDatasetsParams = {},
): Promise<getDatasetsFacetsResponse> {
  const { filter = {} } = params;
  if (process.env.NODE_ENV === "development") {
    const { getFakeDatasetsFacets } = await import("@/mocks/handlers");
    return await getFakeDatasetsFacets(params);
  }

  const url = apiUrl("/datasets/facets");

  if (Object.keys(filter).length > 0) {
    url.searchParams.set("filter", JSON.stringify(filter));
  }

  return fetchJson(url, "datasets facets");
}
