import Link from "next/link";
import type { Participant, Season } from "../model/schemas";
import { getParticipantUrl } from "../lib/helpers";
import GenderMark from "./GenderMark";

const ROW = 52;

/**
 * 기수 최종 선택 다이어그램. 남(왼쪽)과 여(오른쪽)를 선으로 잇는다.
 * - 실선(강조색): 서로 선택한 최종 커플
 * - 점선: 한쪽만 선택
 * 방향은 이름 아래 "→ 상대" 캡션으로 보여준다. 정적 SVG라 JS 없이 렌더링된다.
 */
export default function CoupleDiagram({ season }: { season: Season }) {
  const men = season.participants.filter((p) => p.gender === "M");
  const women = season.participants.filter((p) => p.gender === "F");
  if (men.length === 0 || women.length === 0) return null;

  const rows = Math.max(men.length, women.length);
  const height = rows * ROW;
  const y = (i: number) => (i + 0.5) * ROW;
  const idx = (list: Participant[], handle: string | null) =>
    handle ? list.findIndex((c) => c.handle === handle) : -1;

  type Line = { from: number; to: number; mutual: boolean; key: string };
  const lines: Line[] = [];
  men.forEach((m, i) => {
    const j = idx(women, m.finalChoice);
    if (j === -1) return;
    const mutual = women[j].finalChoice === m.handle;
    lines.push({ from: i, to: j, mutual, key: `m${i}-f${j}` });
  });
  women.forEach((w, j) => {
    const i = idx(men, w.finalChoice);
    if (i === -1 || men[i].finalChoice === w.handle) return; // 커플은 위에서 이미 그림
    lines.push({ from: i, to: j, mutual: false, key: `f${j}-m${i}` });
  });

  const hasAnyChoice = lines.length > 0;

  const Name = ({ p, align }: { p: Participant; align: "left" | "right" }) => (
    <li
      className={`flex flex-col justify-center ${align === "right" ? "items-end text-right" : "items-start"}`}
      style={{ height: ROW }}
    >
      <Link
        href={getParticipantUrl(p)}
        prefetch={false}
        className="flex items-center gap-1.5 text-base font-extrabold tracking-[-0.02em] hover:underline"
      >
        {align === "left" ? <GenderMark gender={p.gender} /> : null}
        {p.handle}
        {align === "right" ? <GenderMark gender={p.gender} /> : null}
      </Link>
      <span className="text-[11px] text-ink-3">
        {p.finalChoice ? `→ ${p.finalChoice}` : "선택 안 함"}
      </span>
    </li>
  );

  return (
    <figure>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(72px,1.4fr)_minmax(0,1fr)] gap-2">
        <ul aria-label="남성 출연자">{men.map((p) => <Name key={p.handle} p={p} align="right" />)}</ul>
        <svg
          viewBox={`0 0 100 ${height}`}
          preserveAspectRatio="none"
          width="100%"
          height={height}
          aria-hidden="true"
          className="overflow-visible"
        >
          {lines
            .sort((a, b) => Number(a.mutual) - Number(b.mutual))
            .map((l) => (
              <line
                key={l.key}
                x1={0}
                y1={y(l.from)}
                x2={100}
                y2={y(l.to)}
                vectorEffect="non-scaling-stroke"
                strokeWidth={l.mutual ? 2.5 : 1.25}
                strokeDasharray={l.mutual ? undefined : "4 4"}
                className={l.mutual ? "stroke-accent" : "stroke-ink-3"}
              />
            ))}
        </svg>
        <ul aria-label="여성 출연자">{women.map((p) => <Name key={p.handle} p={p} align="left" />)}</ul>
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-3">
        {hasAnyChoice ? (
          <>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-5 bg-accent" aria-hidden="true" />
              서로 선택 (최종 커플)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-5 border-t border-dashed border-ink-3" aria-hidden="true" />
              한쪽만 선택
            </span>
          </>
        ) : (
          <span>최종 선택 정보가 없습니다.</span>
        )}
      </figcaption>
    </figure>
  );
}
