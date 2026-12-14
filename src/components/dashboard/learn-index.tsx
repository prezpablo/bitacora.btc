import { LEARN_HUB, roomHub } from "@/domain/nav";
import { HubIndex } from "./hub-index";

export function LearnIndex() {
  return <HubIndex {...roomHub("aprender")} items={LEARN_HUB} />;
}
