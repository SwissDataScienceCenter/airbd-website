import { afterEach, describe, expect, it, vi } from "vitest";

async function loadClient(apiUrl = "") {
  vi.stubEnv("VITE_API_URL", apiUrl);
  vi.resetModules();
  return await import("./client");
}

function stubBrowser(response: () => Response) {
  vi.stubGlobal("window", { location: { origin: "https://app.example" } });
  const fetchMock = vi.fn<typeof fetch>(async () => response());
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function calledUrls(fetchMock: ReturnType<typeof stubBrowser>) {
  return fetchMock.mock.calls.map(([url]) => String(url));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("API client", () => {
  it("calls /api/v1 on the page origin by default", async () => {
    const fetchMock = stubBrowser(() => Response.json({ results: [] }));
    const { getDatasets, getDataset, getDatasetsFacets } = await loadClient();

    await getDatasets();
    await getDataset("123");
    await getDatasetsFacets();

    expect(calledUrls(fetchMock)).toEqual([
      "https://app.example/api/v1/datasets",
      "https://app.example/api/v1/datasets/123",
      "https://app.example/api/v1/datasets/facets",
    ]);
  });

  it("adds the filter as a JSON query parameter", async () => {
    const fetchMock = stubBrowser(() => Response.json({ results: [] }));
    const { getDatasets } = await loadClient();
    const filter = { modalities: ["EEG"] };

    await getDatasets({ filter });

    const url = new URL(calledUrls(fetchMock)[0]);
    expect(url.pathname).toBe("/api/v1/datasets");
    expect(JSON.parse(url.searchParams.get("filter") ?? "")).toEqual(filter);
  });

  it("uses a build-time override without double slashes", async () => {
    const fetchMock = stubBrowser(() => Response.json({ results: [] }));
    const { getDatasets } = await loadClient("https://api.example/api/v1/");

    await getDatasets();

    expect(calledUrls(fetchMock)).toEqual([
      "https://api.example/api/v1/datasets",
    ]);
  });

  it("returns fallbacks when the API fails", async () => {
    stubBrowser(() => new Response(null, { status: 500 }));
    const { getDatasets, getDataset, getDatasetsFacets } = await loadClient();

    await expect(getDatasets()).resolves.toEqual({ results: [] });
    await expect(getDataset("123")).resolves.toBeNull();
    await expect(getDatasetsFacets()).resolves.toEqual({});
  });
});
