import { NextRequest, NextResponse } from "next/server";
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  timestamp: () => {
    const now = new Date();
    const d = String(now.getUTCDate()).padStart(2, "0");
    const m = String(now.getUTCMonth() + 1).padStart(2, "0");
    const y = now.getUTCFullYear();
    const h = String(now.getUTCHours()).padStart(2, "0");
    const min = String(now.getUTCMinutes()).padStart(2, "0");
    const s = String(now.getUTCSeconds()).padStart(2, "0");
    return `,"time":"${d}.${m}.${y} [${h}:${min}:${s} UTC/Z]"`;
  },
  ...(process.env.NODE_ENV === "development" && {
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
      },
    },
  }),
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ApiHandler = (request: NextRequest, context: any) => Promise<NextResponse>;

export function withLogging(handler: ApiHandler): ApiHandler {
  return async (request, context) => {
    const start = Date.now();
    const response = await handler(request, context);
    logger.info(
      { method: request.method, path: request.nextUrl.pathname, status: response.status, ms: Date.now() - start },
      "API request"
    );
    return response;
  };
}
