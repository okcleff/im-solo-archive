'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import type { SeasonNavItem } from '@/entities/participant';

interface Props {
  seasons: SeasonNavItem[];
  currentSeasonNo?: number;
}

export default function SeasonNav({ seasons, currentSeasonNo }: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const latestSeasonNo = seasons[0]?.seasonNo;

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open, close]);

  return (
    <div ref={containerRef} className={`dropdown dropdown-end ${open ? 'dropdown-open' : ''}`}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="기수별 페이지 열기"
        className="btn btn-ghost btn-sm gap-1 px-2.5 font-semibold"
      >
        기수
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`w-3.5 h-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.25}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* 닫힌 상태에서도 DOM에 남긴다: 크롤러가 전 기수 링크를 볼 수 있어야 한다.
          visibility 기반으로 숨기므로 닫혀 있을 때는 탭 순서에서도 제외된다. */}
      <div
        className={`menu dropdown-content mt-2 w-[288px] rounded-xl border hairline bg-base-100 p-3 shadow-lg z-50 ${
          open ? "visible opacity-100 animate-float-in" : "invisible opacity-0"
        }`}
      >
          <p className="px-1 pb-2 text-[13px] font-semibold text-ink-2">
            기수별 출연자 ({seasons.length}개 기수)
          </p>

          <div className="grid grid-cols-5 gap-1.5 max-h-[58vh] overflow-y-auto pr-1 pt-1">
            {seasons.map((s) => {
              const isLatest = s.seasonNo === latestSeasonNo;
              const isCurrent = s.seasonNo === currentSeasonNo;
              return (
                <Link
                  key={s.seasonNo}
                  href={`/season/${s.seasonNo}`}
                  onClick={close}
                  className={
                    isCurrent
                      ? 'btn btn-primary btn-sm relative h-10 min-h-10 rounded-lg px-0 tabular'
                      : 'btn btn-ghost btn-sm relative h-10 min-h-10 rounded-lg border hairline px-0 font-semibold tabular'
                  }
                >
                  {isLatest && !isCurrent ? (
                    <span
                      className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-base-content"
                      aria-label="최신 기수" title="최신 기수"
                    />
                  ) : null}
                  {s.seasonNo}
                </Link>
              );
            })}
          </div>
      </div>
    </div>
  );
}
