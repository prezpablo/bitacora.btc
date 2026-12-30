import { ShieldCheck } from "lucide-react";
import { labFill, labFor } from "@/content/aprender/laboratorio-load";
import type { AppLang } from "@/lib/locale";

const ICONS = [
  "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M17.5 14v7 M14 17.5h7",
  "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M8 8h.01 M16 8h.01 M12 12h.01 M8 16h.01 M16 16h.01",
  "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2",
  "M4 5h14a2 2 0 0 1 2 2v2 M4 5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16v-4 M22 9h-7a3 3 0 0 0 0 6h7z",
  "M22 2 11 13 M22 2l-7 20-4-9-9-4z",
];

export function LabSeal({ text }: { text: string }) {
  return (
    <div className="ap-lab-seal">
      <ShieldCheck aria-hidden="true" size={20} strokeWidth={2} />
      <span>{text}</span>
    </div>
  );
}

export function PressedMark({ on }: { on: boolean }) {
  return on ? <span aria-hidden="true">✓ </span> : null;
}

export function LabIntro({
  lang,
  onStart,
  onMap,
}: {
  lang: AppLang;
  onStart: () => void;
  onMap: () => void;
}) {
  const pack = labFor(lang);
  const intro = pack.intro;
  return (
    <div className="space-y-4" id="aprender-entrada">
      <LabSeal text={intro.seal} />
      <section className="ap-lab-what">
        <h3>{intro.whatTitle}</h3>
        <p className="ap-measure">{intro.whatText}</p>
      </section>
      <section className="ap-lab-how space-y-2">
        <h3>{intro.howTitle}</h3>
        <p className="ap-measure">{intro.howText}</p>
        <ol className="ap-lab-path" aria-label={intro.gamesLabel}>
          {intro.games.map((game, index) => (
            <li key={game.n} className="ap-lab-step">
              <article className="ap-lab-game">
                <div className="ap-lab-game-top">
                  <span className="ap-lab-num" aria-hidden="true">
                    {game.n}
                  </span>
                  <svg
                    aria-hidden="true"
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#9A5600"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={ICONS[index]} />
                  </svg>
                  <span className="ap-lab-stop-label">{labFill(intro.gameNumber, { n: game.n })}</span>
                </div>
                <div>
                  <h4 className="font-display text-[1.05rem] font-bold">{game.title}</h4>
                  <p className="text-[0.95rem] leading-snug">{game.description}</p>
                </div>
              </article>
              {index < intro.games.length - 1 ? <span className="ap-lab-arrow" aria-hidden="true" /> : null}
            </li>
          ))}
        </ol>
      </section>
      <p className="ap-measure">{intro.safetyNote}</p>
      <div className="ap-lab-actions">
        <button type="button" className="ap-btn ap-btn-primary" onClick={onStart}>
          {intro.ctaStart}
        </button>
        <button type="button" className="ap-btn" onClick={onMap}>
          {intro.ctaMap}
        </button>
      </div>
    </div>
  );
}
