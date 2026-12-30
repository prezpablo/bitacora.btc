import { defineEventHandler, getRequestURL, readRawBody, setHeader, setResponseStatus } from "h3";
import { handleOtsStamp } from "../../src/infrastructure/ots-stamp.ts";

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store");
  const raw = await readRawBody(event, false);
  const body = raw ? new Uint8Array(raw) : new Uint8Array();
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
