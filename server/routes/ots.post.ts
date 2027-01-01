import { defineEventHandler, getRequestURL, setHeader, setResponseStatus } from "h3";
import { readCappedBody } from "../../src/infrastructure/capped-body.ts";
import { handleOtsStamp, OTS_DIGEST_BYTES } from "../../src/infrastructure/ots-stamp.ts";

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store");
  const body = await readCappedBody(event.headers, event.node?.req, OTS_DIGEST_BYTES);
  if (!body) {
    setResponseStatus(event, 400);
    setHeader(event, "content-type", "application/json; charset=utf-8");
    return { error: "body" };
  }
  const result = await handleOtsStamp({
    method: event.method,
    url: getRequestURL(event).href,
    headers: event.headers,
    body,
  });
  setResponseStatus(event, result.status);
  setHeader(event, "content-type", result.contentType);
  return result.body;
});
