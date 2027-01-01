import { defineEventHandler, getRequestURL, setHeader, setResponseStatus } from "h3";
import {
  albumDisabledStatus,
  albumFeatureReady,
} from "../../../../src/infrastructure/album-enabled.ts";
import {
  ALBUM_CARD_BODY_CAP,
  albumCardContentTypeOk,
  handleAlbumCardIssue,
} from "../../../../src/infrastructure/album-card-issue.ts";
import { readCappedBody } from "../../../../src/infrastructure/capped-body.ts";
import { sameOriginOk } from "../../../../src/infrastructure/ots-stamp.ts";

export default defineEventHandler(async (event) => {
  setHeader(event, "cache-control", "no-store");
  if (!albumFeatureReady()) {
    setResponseStatus(event, albumDisabledStatus());
    setHeader(event, "content-type", "application/json; charset=utf-8");
    return { error: "unavailable" };
  }
  if (event.method !== "POST") {
    setResponseStatus(event, 405);
    setHeader(event, "content-type", "application/json; charset=utf-8");
    return { error: "method" };
  }
  const url = getRequestURL(event).href;
  if (!sameOriginOk(url, event.headers)) {
    setResponseStatus(event, 403);
    setHeader(event, "content-type", "application/json; charset=utf-8");
    return { error: "origin" };
  }
  if (!albumCardContentTypeOk(event.headers)) {
    setResponseStatus(event, 415);
    setHeader(event, "content-type", "application/json; charset=utf-8");
    return { error: "type" };
  }
  const body = await readCappedBody(event.headers, event.node?.req, ALBUM_CARD_BODY_CAP);
  if (!body) {
    setResponseStatus(event, 413);
    setHeader(event, "content-type", "application/json; charset=utf-8");
    return { error: "body" };
  }
  const result = await handleAlbumCardIssue({
    method: event.method,
    url,
    headers: event.headers,
    body,
  });
  setResponseStatus(event, result.status);
  setHeader(event, "content-type", result.contentType);
  setHeader(event, "cache-control", result.cacheControl);
  if (result.retryAfterSec) setHeader(event, "retry-after", String(result.retryAfterSec));
  return result.body;
});
