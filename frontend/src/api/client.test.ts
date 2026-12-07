import { afterEach, describe, expect, it, vi } from "vitest";

async function loadClient(apiUrl = "") {
  vi.stubEnv("VITE_API_URL", apiUrl);
  vi.resetModules();
  // Import errors after resetModules so ApiError is the same class the client throws.
  const { ApiError } = await import("./errors");
  return { ...(await import("./client")), ApiError };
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

  it("encodes the dataset id in the URL path", async () => {
    const fetchMock = stubBrowser(() => Response.json({}));
    const { getDataset } = await loadClient();

    await getDataset("a/b?c");

    expect(calledUrls(fetchMock)).toEqual([
      "https://app.example/api/v1/datasets/a%2Fb%3Fc",
    ]);
  });

  it("throws an ApiError with the status when the API fails", async () => {
    stubBrowser(() => new Response(null, { status: 500 }));
    const { getDatasets, getDataset, getDatasetsFacets, ApiError } =
      await loadClient();

    for (const call of [
      getDatasets,
      () => getDataset("123"),
      getDatasetsFacets,
    ]) {
      const error = await call().catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ status: 500 });
    }
    await expect(getDatasets()).rejects.toThrow(
      "Failed to fetch datasets (500)",
    );
  });

  it("throws an ApiError with status 404 for a missing dataset", async () => {
    stubBrowser(() => new Response(null, { status: 404 }));
    const { getDataset, ApiError } = await loadClient();

    const error = await getDataset("missing").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404 });
  });
});
