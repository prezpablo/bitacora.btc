import type { Certainty } from "@/domain/aprender-progress";
import { tCopy } from "@/content/aprender/copy";
import type { AppLang } from "@/lib/locale";

const LEVELS: { id: Certainty; bars: number }[] = [
  { id: "try", bars: 1 },
  { id: "hunch", bars: 2 },
  { id: "sure", bars: 3 },
];

export function CertaintyMeter({
  lang,
  labels,
  value,
  onChange,
  name,
}: {
  lang: AppLang;
  labels: { sure: string; hunch: string; try: string };
  value: Certainty | null;
  onChange: (next: Certainty) => void;
  name: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="font-medium">{tCopy(lang, "certaintyAria")}</legend>
      <div role="radiogroup" aria-label={tCopy(lang, "certaintyAria")} className="flex flex-wrap gap-2">
        {LEVELS.map((level) => {
          const checked = value === level.id;
          return (
            <label
              key={level.id}
              className="ap-touch ap-btn inline-flex cursor-pointer items-center gap-2"
              style={checked ? { borderColor: "#9a5600", borderWidth: 2 } : undefined}
            >
              <input
                type="radio"
                name={name}
                value={level.id}
                checked={checked}
                onChange={() => onChange(level.id)}
                className="size-4"
              />
              <span aria-hidden="true" className="inline-flex items-end gap-0.5">
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className="inline-block w-1.5 rounded-sm"
                    style={{
                      height: 6 + n * 4,
                      background: n <= level.bars ? "#9a5600" : "#8a847c",
                    }}
                  />
                ))}
              </span>
              <span>{labels[level.id]}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
