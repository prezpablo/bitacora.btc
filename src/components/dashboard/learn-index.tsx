import { LEARN_HUB, roomHub } from "@/domain/nav";
import { useT } from "@/lib/i18n";
import { HubIndex } from "./hub-index";

export function LearnIndex() {
  const t = useT();
  return (
    <div className="space-y-2">
      <HubIndex {...roomHub("aprender")} items={LEARN_HUB} />
      <p className="px-1">
        <a
          href="#cuaderno"
          className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-2"
        >
          {t("learnNotebook")}
        </a>
      </p>
    </div>
  );
}
