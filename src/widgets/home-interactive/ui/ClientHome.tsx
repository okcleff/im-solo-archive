"use client";

import { useState, useCallback, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { SeasonCardData, ParticipantCardData } from "@/entities/participant";
import { ParticipantCard } from "@/entities/participant";
import { SeasonTabs } from "@/features/season-select";
import { FilterBar, filterParticipants } from "@/features/participant-filter";

/** v1은 예전 안내 모달의 "다시 보지 않기" 키. 이미 닫은 사용자는 배너도 보지 않는다. */
const LEGACY_NOTICE_KEY = "notice-dismissed-v1";
const NOTICE_STORAGE_KEY = "notice-banner-dismissed-v2";

interface Props {
  seasons: SeasonCardData[];
  initialSeasonNo: number;
  initialGender: string;
  initialQuery: string;
}

function ParticipantBoard({
  title,
  tone,
  participants,
}: {
  title: string;
  tone: "info" | "secondary";
  participants: ParticipantCardData[];
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block w-2 h-2 rounded-full ${
              tone === "info" ? "bg-info" : "bg-secondary"
            }`}
          />
          <h2 className="section-title">{title}</h2>
        </div>
        <span className="text-xs text-base-content/45">
          {participants.length}명
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3">
        {participants.map((participant) => (
          <ParticipantCard
            key={`${participant.seasonNo}-${participant.gender}-${participant.handle}`}
            participant={participant}
            asLink
          />
        ))}
      </div>
    </section>
  );
}

export default function ClientHome({
  seasons,
  initialSeasonNo,
  initialGender,
  initialQuery,
}: Props) {
  const pathname = usePathname();

  // URL은 history.replaceState로만 갱신되므로, 뒤로가기로 재마운트될 때
  // 서버 props(이전 값)가 아니라 현재 URL에서 상태를 복원한다.
  const searchParams = useSearchParams();
  const [selectedSeasonNo, setSelectedSeasonNo] = useState(() => {
    const season = searchParams.get("season");
    return season ? Number(season) : initialSeasonNo;
  });
  const [selectedGender, setSelectedGender] = useState(
    () => searchParams.get("gender") ?? initialGender,
  );
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") ?? initialQuery,
  );

  const hasQuery = searchQuery.trim().length > 0;

  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    const dismissed =
      localStorage.getItem(NOTICE_STORAGE_KEY) === "true" ||
      localStorage.getItem(LEGACY_NOTICE_KEY) === "true";
    if (!dismissed) setShowNotice(true);
  }, []);

  const dismissNotice = () => {
    localStorage.setItem(NOTICE_STORAGE_KEY, "true");
    setShowNotice(false);
  };

  const currentSeason =
    seasons.find((s) => s.seasonNo === selectedSeasonNo) ?? seasons[0];
  const isLatestSeason = currentSeason.seasonNo === seasons[0].seasonNo;
  const searchScopeParticipants = hasQuery
    ? seasons.flatMap((s) => s.participants)
    : currentSeason.participants;

  const filtered = filterParticipants(searchScopeParticipants, selectedGender, searchQuery);
  const males = filtered.filter((p) => p.gender === "M");
  const females = filtered.filter((p) => p.gender === "F");

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const nextSeasonNo =
        "season" in updates
          ? Number(updates.season ?? seasons[0].seasonNo)
          : selectedSeasonNo;
      const nextGender =
        "gender" in updates ? (updates.gender ?? "all") : selectedGender;
      const nextQuery =
        "q" in updates ? (updates.q ?? "") : searchQuery;

      setSelectedSeasonNo(nextSeasonNo);
      setSelectedGender(nextGender);
      setSearchQuery(nextQuery);

      const params = new URLSearchParams();
      if (nextSeasonNo !== seasons[0].seasonNo)
        params.set("season", String(nextSeasonNo));
      if (nextGender !== "all") params.set("gender", nextGender);
      if (nextQuery.trim()) params.set("q", nextQuery);

      const qs = params.toString();
      // 필터 상태는 클라이언트에만 있으므로 서버 RSC 요청 없이 URL만 갱신한다.
      window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    },
    [pathname, selectedSeasonNo, selectedGender, searchQuery, seasons],
  );

  return (
    <>
      <SeasonTabs
        seasons={seasons}
        selectedSeasonNo={currentSeason.seasonNo}
        onChange={(no) => updateParams({ season: String(no), q: null })}
      />

      <FilterBar
        gender={selectedGender}
        query={searchQuery}
        onGenderChange={(g) => updateParams({ gender: g })}
        onQueryChange={(q) => updateParams({ q })}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-14 space-y-8">
        {isLatestSeason && !hasQuery ? (
          <p className="rounded-lg border border-base-300 bg-base-200/60 px-4 py-3 text-sm leading-relaxed text-base-content/70">
            <span aria-hidden="true">ⓘ </span>
            방영 중인 기수는 방송 진행에 따라 출연자 정보가 순차적으로
            업데이트됩니다.
          </p>
        ) : null}

        {filtered.length === 0 ? (
          <p className="text-sm text-base-content/55 py-12 text-center">
            검색 결과가 없습니다.
          </p>
        ) : selectedGender === "all" ? (
          <>
            {males.length > 0 && (
              <ParticipantBoard
                title="남성 출연자"
                tone="info"
                participants={males}
              />
            )}
            {females.length > 0 && (
              <ParticipantBoard
                title="여성 출연자"
                tone="secondary"
                participants={females}
              />
            )}
          </>
        ) : (
          <ParticipantBoard
            title={selectedGender === "M" ? "남성 출연자" : "여성 출연자"}
            tone={selectedGender === "M" ? "info" : "secondary"}
            participants={filtered}
          />
        )}
      </div>

      {/* 첫 화면을 가리지 않도록 목록 아래 작은 배너로 안내한다. 하단이라 늦게 나타나도 레이아웃 이동(CLS)이 없다. */}
      {showNotice ? (
        <aside
          aria-label="사이트 안내"
          className="mx-4 mb-10 flex items-start gap-3 rounded-xl border border-base-300 bg-base-200/60 px-4 py-3 text-xs leading-relaxed text-base-content/70 sm:mx-6"
        >
          <p className="flex-1">
            비공식 팬 아카이브로, 출연진 정보에 누락이나 오류가 있을 수
            있습니다. 정정·제보·제안은{" "}
            <a
              href="mailto:imsoloarchive@gmail.com"
              className="link link-primary break-all"
            >
              imsoloarchive@gmail.com
            </a>
            으로 보내주세요.
          </p>
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="안내 닫기"
            className="btn btn-ghost btn-xs -mr-1 -mt-0.5 text-base-content/60"
          >
            ✕
          </button>
        </aside>
      ) : null}
    </>
  );
}
