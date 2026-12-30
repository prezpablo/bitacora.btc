import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { labFill, labFor } from "@/content/aprender/laboratorio-load";
import type { AppLang } from "@/lib/locale";
import { LabSeal, PressedMark } from "./lab-intro";

const DESC_ORDER = [3, 6, 1, 5, 2, 4, 7, 0];

type Tile = { id: string; kind: "piece" | "desc"; pairId: string; label: string };

export function PieceMatchLab({
  lang,
  onDone,
  onSkip,
  onGoLab,
}: {
  lang: AppLang;
  onDone: () => void;
  onSkip: () => void;
  onGoLab: () => void;
}) {
  const pack = labFor(lang);
  const w = pack.warmup;
  const pairs = w.pairs;
  const pieces: Tile[] = pairs.map((pair) => ({ id: `p-${pair.id}`, kind: "piece", pairId: pair.id, label: pair.piece }));
  const descriptions: Tile[] = DESC_ORDER.map((i) => {
    const pair = pairs[i]!;
    return { id: `d-${pair.id}`, kind: "desc" as const, pairId: pair.id, label: pair.description };
  });
  const [matched, setMatched] = useState<string[]>([]);
  const [selected, setSelected] = useState<Tile | null>(null);
  const [live, setLive] = useState("");
  const [clarity, setClarity] = useState<"low" | "mid" | "high" | null>(null);
  const pieceRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const descRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const done = matched.length === pairs.length;
  const found = useMemo(() => new Set(matched), [matched]);

  const announceMatch = (pairId: string) => {
    const pair = pairs.find((row) => row.id === pairId)!;
    setLive(labFill(w.matchedLive, { piece: pair.piece, explain: pair.explain, n: pair.stop }));
  };

  const pick = (tile: Tile) => {
    if (found.has(tile.pairId)) return;
    if (!selected) {
      setSelected(tile);
      setLive(tile.kind === "piece" ? labFill(w.pickedPiece, { piece: tile.label }) : w.pickedDescription);
      return;
    }
    if (selected.id === tile.id) {
      setSelected(null);
      return;
    }
    if (selected.kind === tile.kind) {
      setSelected(tile);
      setLive(tile.kind === "piece" ? labFill(w.pickedPiece, { piece: tile.label }) : w.pickedDescription);
      return;
    }
    if (selected.pairId === tile.pairId) {
      const next = [...matched, tile.pairId];
      setMatched(next);
      setSelected(null);
      announceMatch(tile.pairId);
      if (next.length === pairs.length) onDone();
      return;
    }
    const pieceId = selected.kind === "piece" ? selected.pairId : tile.pairId;
    const pair = pairs.find((row) => row.id === pieceId)!;
    setSelected(null);
    setLive(`${labFill(w.wrong, { hint: pair.hint })} ${pair.piece}: ${pair.description}. ${pair.explain}`);
  };

  const move = (kind: "piece" | "desc", index: number, dir: number) => {
    const list = kind === "piece" ? pieces : descriptions;
    const refs = kind === "piece" ? pieceRefs : descRefs;
    const next = (index + dir + list.length) % list.length;
    refs.current[next]?.focus();
  };

  const onKey = (event: KeyboardEvent<HTMLButtonElement>, kind: "piece" | "desc", index: number) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      move(kind, index, 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      move(kind, index, -1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setSelected(null);
    }
  };

  const reset = () => {
    setMatched([]);
    setSelected(null);
    setClarity(null);
    setLive("");
  };

  const renderTile = (tile: Tile, index: number, kind: "piece" | "desc") => {
    const pair = pairs.find((row) => row.id === tile.pairId)!;
    const isMatched = found.has(tile.pairId);
    const isSelected = selected?.id === tile.id;
    const refs = kind === "piece" ? pieceRefs : descRefs;
    return (
      <button
        key={tile.id}
        type="button"
        ref={(node) => {
          refs.current[index] = node;
        }}
        className="ap-match-tile"
        aria-pressed={isSelected}
        data-matched={isMatched ? "true" : "false"}
        onClick={() => pick(tile)}
        onKeyDown={(event) => onKey(event, kind, index)}
      >
        <span className="font-bold">
          <PressedMark on={isSelected || isMatched} />
          {tile.label}
        </span>
        {isSelected ? <span>{w.selected}</span> : null}
        {isMatched ? (
          <>
            <span>✓ {w.matched}</span>
            {kind === "piece" ? (
              <>
                <span>{pair.explain}</span>
                <span>{labFill(w.tryStop, { n: pair.stop })}</span>
              </>
            ) : null}
          </>
        ) : null}
      </button>
    );
  };

  return (
    <section className="ap-card space-y-4" id="parada-0" aria-labelledby="parada-0-title">
      <LabSeal text={pack.intro.seal} />
      <h3 id="parada-0-title" tabIndex={-1} className="font-display text-lg font-bold">
        {w.title}
      </h3>
      <p className="ap-measure">{w.lead}</p>
      <p className="ap-muted text-sm">{w.keyboardHelp}</p>
      <p>
        {labFill(w.progress, { n: matched.length })}
      </p>
      {!done ? (
        <button type="button" className="ap-btn" onClick={onSkip}>
          {w.skip}
        </button>
      ) : null}
      <div className="ap-match-grid">
        <div role="list" aria-label={w.piecesLabel} className="space-y-2">
          {pieces.map((tile, index) => (
            <div key={tile.id} role="listitem">
              {renderTile(tile, index, "piece")}
            </div>
          ))}
        </div>
        <div role="list" aria-label={w.descriptionsLabel} className="space-y-2">
          {descriptions.map((tile, index) => (
            <div key={tile.id} role="listitem">
              {renderTile(tile, index, "desc")}
            </div>
          ))}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {live}
      </p>
      {live ? <p className="ap-measure rounded-md bg-[#efece7] p-3">{live}</p> : null}
      {done ? (
        <div className="space-y-3">
          <h4 className="font-bold">{w.summaryTitle}</h4>
          <p>{w.summaryLead}</p>
          <ol className="ap-toy-chain" aria-label={w.chainAria}>
            {w.chain.map((step, index) => (
              <li key={step}>
                {step}
                {index < w.chain.length - 1 ? <span aria-hidden="true"> → </span> : null}
                {step === w.chain[5] ? <p className="ap-muted text-sm">{w.chainFeeNote}</p> : null}
                {step === w.chain[5] ? (
                  <p>
                    <span aria-hidden="true">→ </span>
                    {w.chainBranch}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
          <p className="sr-only">{w.chainAria}</p>
          <fieldset className="space-y-2">
            <legend className="font-medium">{w.clarityPrompt}</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["low", w.clarityLow],
                  ["mid", w.clarityMid],
                  ["high", w.clarityHigh],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="ap-btn"
                  aria-pressed={clarity === id}
                  onClick={() => {
                    setClarity(id);
                    setLive(w.clarityThanks);
                  }}
                >
                  <PressedMark on={clarity === id} />
                  {label}
                </button>
              ))}
            </div>
            {clarity ? <p>{w.clarityThanks}</p> : null}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ap-btn ap-btn-primary" onClick={onGoLab}>
              {w.ctaLab}
            </button>
            <button type="button" className="ap-btn" onClick={reset}>
              {w.repeat}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
