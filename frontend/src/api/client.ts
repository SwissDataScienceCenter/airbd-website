import type {
  getDatasetsParams,
  getDatasetsResponse,
  getDatasetsFacetsResponse,
  DatasetRecord,
} from "./api.types";
const baseUrl = (import.meta.env.VITE_API_URL || "/api/v1").replace(/\/+$/, "");

function apiUrl(path: string) {
  return new URL(`${baseUrl}${path}`, window.location.origin);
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

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch datasets: ${response.status} ${response.statusText}`,
    );
  }
  return await response.json();
}

export async function getDataset(id: string): Promise<DatasetRecord | null> {
  if (process.env.NODE_ENV === "development") {
    const { fakeDatasets } = await import("@/mocks/handlers");
    return fakeDatasets.get(id);
  }

  const url = apiUrl(`/datasets/${id}`);
  const response = await fetch(url);
  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(
      `Failed to fetch dataset: ${response.status} ${response.statusText}`,
    );
  }
  return await response.json();
}

export async function getDatasetsFacets(
  params: getDatasetsParams = {},
): Promise<getDatasetsFacetsResponse> {
  const { filter = {} } = params;
  if (process.env.NODE_ENV === "development") {
    const { getFakeDatasetsFacets } = await import("@/mocks/handlers");
    return await getFakeDatasetsFacets();
  }

  const url = apiUrl("/datasets/facets");

  if (Object.keys(filter).length > 0) {
    url.searchParams.set("filter", JSON.stringify(filter));
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch datasets facets: ${response.status} ${response.statusText}`,
    );
  }
  return await response.json();
}
