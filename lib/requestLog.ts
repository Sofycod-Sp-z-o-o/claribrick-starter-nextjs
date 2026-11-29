import { logger, newRequestId } from "./logger";

/** Wraps a route handler: assigns a request id, logs entry/exit, and attaches the id to the response headers. */
export function withRequestLog(routeName: string, handler: (req: Request, requestId: string) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    const requestId = req.headers.get("x-request-id") ?? newRequestId();
    const start = Date.now();
    logger.info({ requestId, route: routeName, method: req.method }, "request.start");
    try {
      const res = await handler(req, requestId);
      res.headers.set("x-request-id", requestId);
      logger.info({ requestId, route: routeName, status: res.status, durationMs: Date.now() - start }, "request.end");
      return res;
    } catch (err) {
      logger.error(
        {
          requestId,
          route: routeName,
          durationMs: Date.now() - start,
          err: err instanceof Error ? err.message : String(err),
        },
        "request.error",
      );
      throw err;
    }
  };
}
