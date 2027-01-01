import { defineEventHandler, setHeader, setResponseStatus } from "h3";
import {
  albumDisabledStatus,
  albumFeatureReady,
} from "../../../../src/infrastructure/album-enabled.ts";

export default defineEventHandler((event) => {
  setHeader(event, "cache-control", "no-store");
  setHeader(event, "content-type", "application/json; charset=utf-8");
  if (!albumFeatureReady()) {
    setResponseStatus(event, albumDisabledStatus());
    return { error: "unavailable" };
  }
  setResponseStatus(event, 405);
  return { error: "method" };
});
