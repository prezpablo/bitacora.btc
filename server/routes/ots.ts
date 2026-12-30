import { defineEventHandler, getRequestURL, setHeader, setResponseStatus } from "h3";
import { handleOtsStamp } from "../../src/infrastructure/ots-stamp.ts";

/** Non-POST methods land here. POST is handled by ots.post.ts. */
export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store");
  const result = await handleOtsStamp({
    method: event.method,
    url: getRequestURL(event).href,
    headers: event.headers,
    body: new Uint8Array(),
  });
  setResponseStatus(event, result.status);
  setHeader(event, "content-type", result.contentType);
  return result.body;
});
