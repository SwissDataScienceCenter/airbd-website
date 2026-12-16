import { describe, expect, it } from "vitest";
import { pruneEmptySelections } from "./utils";

describe("pruneEmptySelections", () => {
  const facets = {
    modalities: [
      { id: "eeg", name: "EEG", count: 3 },
      { id: "mri", name: "MRI", count: 0 },
    ],
    tasks: [{ id: "rest", name: "Rest", count: 2 }],
  };

  it("removes selected values whose count dropped to zero", () => {
    expect(
      pruneEmptySelections(
        { modalities: ["eeg", "mri"], tasks: ["rest"] },
        facets,
      ),
    ).toEqual({ modalities: ["eeg"], tasks: ["rest"] });
  });

  it("returns null when nothing changes", () => {
    expect(pruneEmptySelections({ modalities: ["eeg"] }, facets)).toBeNull();
  });
});
