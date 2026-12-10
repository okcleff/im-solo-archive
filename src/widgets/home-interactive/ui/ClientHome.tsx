"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import type {
  SeasonCardData,
  ParticipantCardData,
} from "@/entities/participant";
import { ParticipantCard, getSeasonTheme } from "@/entities/participant";
import { SeasonTabs } from "@/features/season-select";
import { FilterBar, filterParticipants } from "@/features/participant-filter";

/** v1은 예전 안내 모달의 "다시 보지 않기" 키. 이미 닫은 사용자는 배너도 보지 않는다. */
const LEGACY_NOTICE_KEY = "notice-dismissed-v1";
const NOTICE_STORAGE_KEY = "notice-banner-dismissed-v2";

interface Props {
  seasons: SeasonCardData[];
}

const FILTER_STATE_KEY = "soloHomeFilters";

interface SavedFilters {
  season: number;
  gender: string;
  q: string;
}

type HistoryStateWithFilters = Record<string, unknown> & {
  [FILTER_STATE_KEY]?: SavedFilters;
};

function ParticipantBoard({
  title,
  participants,
  showSeason,
}: {
  title: string;
  participants: ParticipantCardData[];
  showSeason: boolean;
}) {
  return (
    <section aria-label={title}>
      <h2 className="section-title">
        {title}{" "}
        <span className="tabular font-semibold text-ink-3">
          {participants.length}
        </span>
      </h2>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {participants.map((participant) => (
          <ParticipantCard
            key={`${participant.seasonNo}-${participant.gender}-${participant.handle}`}
            participant={participant}
            showSeason={showSeason}
            asLink
          />
        ))}
      </div>
    </section>
  );
}

export default function ClientHome({ seasons }: Props) {

  // 서버(빌드)에서는 기본값(최신 기수·전체·검색어 없음)으로 렌더링해 홈을 정적 페이지로 둔다.
  // 마운트 후 상태를 복원하는 순서:
  //   1) history.state — 뒤로가기·새로고침 시 마지막 필터 상태
  //   2) 주소의 ?season=&gender=&q= — 외부 링크·검색엔진 SearchAction 진입
  const [selectedSeasonNo, setSelectedSeasonNo] = useState(seasons[0].seasonNo);
  const [selectedGender, setSelectedGender] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const saved = (window.history.state as HistoryStateWithFilters | null)?.[
      FILTER_STATE_KEY
    ];
    const params = new URLSearchParams(window.location.search);
    const season = saved?.season ?? Number(params.get("season"));
    const gender = saved?.gender ?? params.get("gender");
    const q = saved?.q ?? params.get("q");

    if (season && seasons.some((s) => s.seasonNo === season)) {
      setSelectedSeasonNo(season);
    }
    if (gender === "M" || gender === "F") setSelectedGender(gender);
    if (q) setSearchQuery(q);
  }, [seasons]);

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
  const seasonTheme = getSeasonTheme(currentSeason);
  const searchScopeParticipants = hasQuery
    ? seasons.flatMap((s) => s.participants)
    : currentSeason.participants;

  const filtered = filterParticipants(
    searchScopeParticipants,
    selectedGender,
    searchQuery,
  );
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
      const nextQuery = "q" in updates ? (updates.q ?? "") : searchQuery;

      setSelectedSeasonNo(nextSeasonNo);
      setSelectedGender(nextGender);
      setSearchQuery(nextQuery);

      // 주소는 바꾸지 않는다. 주소가 바뀌면 GA4가 "브라우저 기록 변경"을
      // 새 page_view로 세어 탭·필터를 누를 때마다 조회수가 부풀려진다.
      // 대신 현재 기록 항목의 state에 저장해 뒤로가기·새로고침 때 복원한다.
      // (Next.js 라우터가 쓰는 기존 state 값은 그대로 유지한다.)
      const filters: SavedFilters = {
        season: nextSeasonNo,
        gender: nextGender,
        q: nextQuery,
      };
      window.history.replaceState(
        { ...(window.history.state ?? {}), [FILTER_STATE_KEY]: filters },
        "",
      );
    },
    [selectedSeasonNo, selectedGender, searchQuery, seasons],
  );

  return (
    <>
      <div className="px-5 sm:px-6">
        <FilterBar
          gender={selectedGender}
          query={searchQuery}
          onGenderChange={(g) => updateParams({ gender: g })}
          onQueryChange={(q) => updateParams({ q })}
        />
      </div>

      {/* 기수 칩은 출연자 목록을 보는 동안만 따라온다 (헤더 높이 56px 아래). */}
      <div>
        <div className="sticky top-14 z-30 mt-4 border-b hairline bg-base-200 px-5 py-2.5 sm:px-6">
          <SeasonTabs
            seasons={seasons}
            selectedSeasonNo={currentSeason.seasonNo}
            onChange={(no) => updateParams({ season: String(no), q: null })}
          />
        </div>

        <div className="px-5 pt-6 pb-14 sm:px-6 space-y-10">
          {hasQuery ? (
            <p className="text-sm text-ink-2">
              전체 기수에서 &lsquo;{searchQuery}&rsquo; 검색 결과{" "}
              <span className="tabular font-bold text-base-content">
                {filtered.length}명
              </span>
            </p>
          ) : (
            <div>
              <p className="tabular text-[28px] font-extrabold tracking-[-0.04em]">
                {currentSeason.seasonNo}기
                {seasonTheme ? (
                  <span className="ml-2 text-lg font-bold tracking-[-0.02em] text-ink-2">
                    {seasonTheme}
                  </span>
                ) : null}
              </p>
              <Link
                href={`/season/${currentSeason.seasonNo}`}
                prefetch={false}
                className="mt-0.5 inline-block text-[13px] font-semibold text-ink-2 underline underline-offset-2 hover:text-base-content"
              >
                {currentSeason.seasonNo}기 최종 선택 결과 보기
              </Link>
              {isLatestSeason ? (
                <p className="mt-2 text-[13px] text-ink-3">
                  방영 중인 기수는 방송 진행에 따라 출연자 정보가 순차적으로
                  업데이트됩니다.
                </p>
              ) : null}
            </div>
          )}

          {filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-ink-2">
              조건에 맞는 출연자가 없습니다. 이름이나 직업을 다르게 입력해
              보세요.
            </p>
          ) : selectedGender === "all" ? (
            <>
              {males.length > 0 && (
                <ParticipantBoard
                  title="남자 출연자"
                  participants={males}
                  showSeason={hasQuery}
                />
              )}
              {females.length > 0 && (
                <ParticipantBoard
                  title="여자 출연자"
                  participants={females}
                  showSeason={hasQuery}
                />
              )}
            </>
          ) : (
            <ParticipantBoard
              title={selectedGender === "M" ? "남자 출연자" : "여자 출연자"}
              participants={filtered}
              showSeason={hasQuery}
            />
          )}
        </div>
      </div>

      {/* 첫 화면을 가리지 않도록 목록 아래 작은 배너로 안내한다. 하단이라 늦게 나타나도 레이아웃 이동(CLS)이 없다. */}
      {showNotice ? (
        <aside
          aria-label="사이트 안내"
          className="mx-5 mb-10 flex items-start gap-3 border-y hairline py-3 text-[13px] leading-relaxed text-ink-2 sm:mx-6"
        >
          <p className="flex-1">
            비공식 팬 아카이브라 출연진 정보에 누락이나 오류가 있을 수 있습니다.
            정정·제보·제안은{" "}
            <a
              href="mailto:imsoloarchive@gmail.com"
              className="break-all underline underline-offset-2 hover:text-base-content"
            >
              imsoloarchive@gmail.com
            </a>
            으로 보내주세요.
          </p>
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="안내 닫기"
            className="-mr-1 h-6 w-6 cursor-pointer text-ink-3 hover:text-base-content"
          >
            ✕
          </button>
        </aside>
      ) : null}
    </>
  );
}
