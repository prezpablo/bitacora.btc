import { defineEventHandler, getRequestURL, setHeader, setResponseStatus } from "h3";
import {
  albumDisabledStatus,
  albumFeatureReady,
} from "../../../../src/infrastructure/album-enabled.ts";
import { handleAlbumLeafSubmit } from "../../../../src/infrastructure/album-leaf.ts";
import { readCappedBody } from "../../../../src/infrastructure/capped-body.ts";

const LEAF_CAP = 64;

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store");
  if (!albumFeatureReady()) {
    setResponseStatus(event, albumDisabledStatus());
    setHeader(event, "content-type", "application/json; charset=utf-8");
    return { error: "unavailable" };
  }
  const body = await readCappedBody(event.headers, event.node?.req, LEAF_CAP);
  if (!body) {
    setResponseStatus(event, 400);
    setHeader(event, "content-type", "application/json; charset=utf-8");
    return { error: "body" };
  }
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
