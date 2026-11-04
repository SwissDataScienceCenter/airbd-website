import { fakeDatasets } from "../mocks/handlers";

export async function testApi() {
  const baseUrl = "http://backend:8080";
  const url = `${baseUrl}/catalog/metadata?limit=20&offset=0`;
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

export async function getDatasets(query?: string | null) {
  // Simulate a network delay for demonstration purposes
  await new Promise((resolve) => setTimeout(resolve, 500));
  let datasets = await fakeDatasets.getAll();
  if (query) {
    datasets = datasets.filter((dataset) =>
      dataset.title?.toLowerCase().includes(query.toLowerCase()),
    );
  }
  return datasets;
}

export async function getLatestDatasets(limit: number = 4) {
  const datasets = await fakeDatasets.getAll();
  return datasets.slice(0, limit);
}

export async function getDataset(id: string) {
  return fakeDatasets.get(id);
}
