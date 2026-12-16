import { describe, expect, it } from "vitest";
import { fakeDatasets, getFakeDatasetsFacets } from "./handlers";

describe("mock filtering", () => {
  it("ORs within a facet and ANDs across facets", async () => {
    const or = await fakeDatasets.getAll({ modalities: ["meg", "stereo-eeg"] });
    expect(or).toHaveLength(4);
    const and = await fakeDatasets.getAll({
      modalities: ["meg", "stereo-eeg"],
      conditions: ["parkinson's disease"],
    });
    expect(and).toHaveLength(1);
  });

  it("counts only matching datasets but lists every value", async () => {
    const facets = await getFakeDatasetsFacets({
      filter: {
        modalities: ["meg", "stereo-eeg"],
        conditions: ["parkinson's disease"],
      },
    });
    const count = (id: string) =>
      facets.modalities?.find((f) => f.id === id)?.count;
    expect(count("stereo-eeg")).toBe(1);
    expect(count("meg")).toBe(0);
  });
});
