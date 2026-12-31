import { defineEventHandler, getRequestURL, setHeader, setResponseStatus } from "h3";
import { handleAlbumPublicGet } from "../../../../src/infrastructure/album-public.ts";

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event);
  const result = await handleAlbumPublicGet(url.pathname);
  setResponseStatus(event, result.status);
  setHeader(event, "content-type", result.contentType);
  setHeader(event, "cache-control", result.cacheControl);
  return result.body;
});
