"use client";

import { useEffect, useRef, useState } from "react";
import type { SeasonNavItem } from "@/entities/participant";
import { trackSeasonTabClick } from "@/shared/analytics/events";

interface Props {
  seasons: SeasonNavItem[];
  selectedSeasonNo: number;
  onChange: (seasonNo: number) => void;
}

/**
 * 기수 선택 칩. 평소에는 가로 스크롤 한 줄, "전체"를 누르면 줄바꿈해 모두 펼친다.
 */
export default function SeasonTabs({
  seasons,
  selectedSeasonNo,
  onChange,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const sorted = [...seasons].sort((a, b) => b.seasonNo - a.seasonNo);

  // 선택된 기수가 가로 스크롤 밖에 있으면 보이는 위치로 옮긴다.
  useEffect(() => {
    if (expanded) return;
    const el = listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    el?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [selectedSeasonNo, expanded]);

  return (
    <div className="flex items-start gap-2">
      <div
        ref={listRef}
        role="tablist"
        aria-label="기수 선택"
        className={`-mx-1 flex flex-1 gap-1.5 px-1 py-0.5 ${
          expanded ? "flex-wrap" : "overflow-x-auto scrollbar-hide"
        }`}
      >
        {sorted.map((s) => {
          const active = s.seasonNo === selectedSeasonNo;
          return (
            <button
              key={s.seasonNo}
              role="tab"
              aria-selected={active}
              onClick={() => {
                onChange(s.seasonNo);
                trackSeasonTabClick(s.seasonNo);
              }}
              className={`tabular h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-sm font-bold transition-colors duration-150 ${
                active
                  ? "border-base-content bg-base-content text-base-100"
                  : "hairline bg-base-100 text-base-content hover:border-base-content"
              }`}
            >
              {s.seasonNo}기
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="h-9 shrink-0 cursor-pointer px-1 text-[13px] font-semibold text-ink-2 hover:text-base-content"
      >
        {expanded ? "접기" : "전체"}
      </button>
    </div>
  );
}
