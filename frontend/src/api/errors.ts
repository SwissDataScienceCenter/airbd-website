export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Use in loaders: maps ApiError to a route error Response; rethrows anything else. */
export function toRouteError(e: unknown, message: string): never {
  if (e instanceof ApiError) throw new Response(message, { status: e.status });
  throw e;
}
