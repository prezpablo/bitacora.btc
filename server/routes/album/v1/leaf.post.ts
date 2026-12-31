import { defineEventHandler, getRequestURL, readRawBody, setHeader, setResponseStatus } from "h3";
import { handleAlbumLeafSubmit } from "../../../../src/infrastructure/album-leaf.ts";

export default defineEventHandler(async (event) => {
  const raw = await readRawBody(event, false);
  const body = raw ? new Uint8Array(raw) : new Uint8Array();
  const result = handleAlbumLeafSubmit({
    method: event.method,
    url: getRequestURL(event).href,
    headers: event.headers,
    body,
  });
  setResponseStatus(event, result.status);
  setHeader(event, "content-type", result.contentType);
  setHeader(event, "cache-control", result.cacheControl);
  return result.body;
});
