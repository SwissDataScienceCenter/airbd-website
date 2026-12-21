import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import LoadingOverlay from "./LoadingOverlay";

describe("LoadingOverlay", () => {
  it("renders nothing when not loading", () => {
    expect(renderToStaticMarkup(<LoadingOverlay show={false} />)).toBe("");
  });

  it("waits for the delay before rendering, to avoid flicker", () => {
    expect(renderToStaticMarkup(<LoadingOverlay show />)).toBe("");
  });
});
