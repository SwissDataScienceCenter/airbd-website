import { describe, expect, it } from "vitest";
import { ApiError, toRouteError } from "./errors";

function thrownBy(fn: () => void): unknown {
  try {
    fn();
  } catch (e) {
    return e;
  }
  throw new Error("expected function to throw");
}

describe("ApiError", () => {
  it("is an Error carrying the HTTP status", () => {
    const error = new ApiError("Failed to fetch dataset (503)", 503);

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ApiError");
    expect(error.message).toBe("Failed to fetch dataset (503)");
    expect(error.status).toBe(503);
  });
});

describe("toRouteError", () => {
  it("converts an ApiError into a Response with the same status", async () => {
    const thrown = thrownBy(() =>
      toRouteError(new ApiError("Dataset not found", 404), "Friendly message"),
    );

    expect(thrown).toBeInstanceOf(Response);
    const response = thrown as Response;
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("Friendly message");
  });

  it("rethrows other errors unchanged", () => {
    const original = new TypeError("Failed to fetch");

    expect(thrownBy(() => toRouteError(original, "Friendly message"))).toBe(
      original,
    );
  });
});
