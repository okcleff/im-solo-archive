"use client";

import Link from "next/link";
import type { ParticipantCardData } from "../model/schemas";
import { getParticipantUrl } from "../lib/helpers";
import { getCurrentYear } from "@/shared/lib/utils";
import { trackParticipantCardClick } from "@/shared/analytics/events";
import GenderMark from "./GenderMark";

interface Props {
  participant: ParticipantCardData;
  /** 여러 기수가 섞인 목록(검색 결과 등)에서만 기수를 표시한다. */
  showSeason?: boolean;
  onClick?: () => void;
  asLink?: boolean;
  className?: string;
}

/**
 * 타이포그래픽 네임 카드. 사진 대신 큰 이름과 직업이 카드의 얼굴이다.
 */
export default function ParticipantCard({
  participant: p,
  showSeason = false,
  onClick,
  asLink = false,
  className = "",
}: Props) {
  const href = getParticipantUrl(p);
  const age = p.profile.birthYear
    ? getCurrentYear() - p.profile.birthYear + 1
    : null;

  const content = (
    <div
      className={`surface-card flex h-full flex-col rounded-xl px-3.5 pb-3 pt-3 sm:px-4 sm:pt-3.5 ${className}`.trim()}
    >
      <div className="flex items-center gap-1.5">
        <GenderMark gender={p.gender} />
        <h3 className="text-[19px] font-extrabold leading-tight tracking-[-0.03em] sm:text-xl">
          {p.handle}
        </h3>
        {showSeason ? (
          <span className="tabular ml-auto text-xs font-semibold text-ink-3">
            {p.seasonNo}기
          </span>
        ) : null}
      </div>

      <p className="mt-1.5 line-clamp-2 text-[13px] font-medium leading-snug text-ink-2 sm:text-sm">
        {p.profile.job ?? "직업 미공개"}
      </p>

      <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
        <p className="tabular truncate text-xs text-ink-3">
          {[p.profile.region, age ? `${age}세` : null]
            .filter(Boolean)
            .join(", ")}
        </p>
        {p.couple ? (
          <span className="shrink-0 text-xs font-bold text-accent">
            ♥ {p.couple}
          </span>
        ) : null}
      </div>
    </div>
  );

  if (asLink) {
    return (
      <article className="h-full">
        <Link
          href={href}
          prefetch={false}
          className="block h-full rounded-xl"
          onClick={() => trackParticipantCardClick(p.seasonNo, p.handle, p.gender)}
        >
          {content}
        </Link>
      </article>
    );
  }

  return (
    <article className="h-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          trackParticipantCardClick(p.seasonNo, p.handle, p.gender);
          onClick?.();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            trackParticipantCardClick(p.seasonNo, p.handle, p.gender);
            onClick?.();
          }
        }}
        aria-label={`${p.handle} 상세 정보 보기`}
        className="h-full cursor-pointer rounded-xl"
      >
        {content}
      </div>
    </article>
  );
}
