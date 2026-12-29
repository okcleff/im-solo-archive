import type { Metadata } from "next";
import Link from "next/link";
import { SEASONS_DATA, SHOW_INFO } from "@/entities/participant/server";
import {
  buildHomeJsonLd,
  getMutualCouples,
  getSeasonTheme,
  toSeasonCardData,
} from "@/entities/participant";
import { buildOpenGraph, getSiteUrl } from "@/shared/config/site";
import JsonLd from "@/shared/ui/JsonLd";
import { ClientHome } from "@/widgets/home-interactive";

const BASE = getSiteUrl();

export const metadata: Metadata = {
  title: `나는 SOLO(나는 솔로) 역대 기수별 출연자 아카이브 | 출연자 프로필 총정리`,
  description: `나는 솔로(나는 SOLO·나는솔로) 역대 출연자를 기수별로 총정리. 1기부터 최신 기수까지 출연자 직업, 나이, 지역, 특징을 한눈에 검색하세요.`,
  alternates: { canonical: BASE },
  openGraph: buildOpenGraph({
    title: `나는 SOLO(나는 솔로) 역대 기수별 출연자 아카이브`,
    description:
      "나는 솔로(나는 SOLO) 역대 출연자를 기수별로 검색하고 비교하세요. 직업·나이·지역·특징 총정리.",
    url: BASE,
  }),
};

const latestSeason = SEASONS_DATA[0];
const totalParticipants = SEASONS_DATA.reduce(
  (sum, s) => sum + s.participants.length,
  0,
);
const HOME_SEASONS = toSeasonCardData(SEASONS_DATA);

const seasonIndex = SEASONS_DATA.map((s) => ({
  seasonNo: s.seasonNo,
  theme: getSeasonTheme(s),
  couples: getMutualCouples(s).length,
  year: s.episodes[0]?.airDate.slice(0, 4) ?? "",
}));

/**
 * GA4 조회 상위 7개 기수 (2026-12-01 ~ 12-28 기준). 주기적으로 갱신한다.
 * 기준: 기수 페이지(/season/N) 조회수 내림차순. 출연자 상세 페이지 조회는 합산하지 않는다.
 */
const POPULAR_SEASON_NOS = [22, 16, 10, 1, 28, 29, 7];
const popularSeasons = POPULAR_SEASON_NOS.filter((no) =>
  SEASONS_DATA.some((s) => s.seasonNo === no),
);
const dolsingSeasons = SEASONS_DATA.filter((s) =>
  getSeasonTheme(s)?.includes("돌싱"),
)
  .map((s) => s.seasonNo)
  .sort((a, b) => a - b);

function QuickLinks({ label, seasonNos }: { label: string; seasonNos: number[] }) {
  if (seasonNos.length === 0) return null;
  return (
    <div className="flex items-baseline gap-3">
      <span className="w-14 shrink-0 text-[13px] text-ink-3">{label}</span>
      <ul className="flex flex-wrap gap-x-3 gap-y-1">
        {seasonNos.map((no) => (
          <li key={no}>
            <Link
              href={`/season/${no}`}
              prefetch={false}
              className="tabular text-sm font-bold underline decoration-base-300 decoration-2 underline-offset-4 hover:decoration-current"
            >
              {no}기
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const FAQ = [
  {
    q: "나는 SOLO 역대 기수는 몇 기까지 있나요?",
    a: `나는 SOLO는 현재 ${latestSeason.seasonNo}기까지 방영되었으며, 본 아카이브는 1기부터 ${latestSeason.seasonNo}기까지 역대 출연자 정보를 기수별로 모두 정리하고 있습니다.`,
  },
  {
    q: "나는 SOLO 기수별 출연자는 어디서 볼 수 있나요?",
    a: "홈 상단의 기수 탭에서 원하는 기수를 선택하면 해당 기수 출연자 목록을 볼 수 있고, 기수별 페이지에서 남녀 출연자 프로필을 각각 확인할 수 있습니다.",
  },
  {
    q: "출연자 정보는 어떤 내용이 정리되어 있나요?",
    a: `각 출연자의 직업, 나이, 지역, 특징과 방영 중 이슈를 정리했습니다. 현재 역대 출연자 약 ${totalParticipants}명의 프로필을 검색·비교할 수 있습니다.`,
  },
  {
    q: "특정 출연자를 이름으로 검색할 수 있나요?",
    a: "네. 홈 화면 검색창에 이름을 입력하면 역대 기수 전체에서 해당 출연자를 찾을 수 있고, 성별 필터로 남녀 출연자를 구분해 볼 수 있습니다.",
  },
];

const homeJsonLd = buildHomeJsonLd({
  base: BASE,
  showInfo: SHOW_INFO,
  seasons: SEASONS_DATA,
  faq: FAQ,
});

interface Props {
  searchParams: Promise<{ season?: string; gender?: string; q?: string }>;
}

export default async function HomePage({ searchParams }: Props) {
  const params = await searchParams;
  const latestSeasonNo = SEASONS_DATA[0].seasonNo;
  const initialSeasonNo = Number(params.season ?? latestSeasonNo);
  const initialGender = params.gender ?? "all";
  const initialQuery = params.q ?? "";

  return (
    <>
      <JsonLd data={homeJsonLd} />

      <div className="mx-auto max-w-6xl">
        <header className="px-5 pt-7 pb-5 sm:px-6 sm:pt-14 sm:pb-8">
          <h1 className="max-w-2xl text-[28px] font-extrabold leading-[1.2] tracking-[-0.04em] sm:text-[44px]">
            나는 SOLO 역대 출연자,
            <br />
            기수별로 한눈에
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-2">
            1기부터 {latestSeason.seasonNo}기까지 {totalParticipants}명의 직업,
            나이, 지역과 최종 선택 결과를 정리한 나는 솔로(나는SOLO) 팬 아카이브입니다.
          </p>
          <nav aria-label="기수 바로가기" className="mt-4 space-y-1">
            <QuickLinks label="인기 기수" seasonNos={popularSeasons} />
            <QuickLinks label="돌싱특집" seasonNos={dolsingSeasons} />
          </nav>
        </header>

        <ClientHome
          seasons={HOME_SEASONS}
          initialSeasonNo={initialSeasonNo}
          initialGender={initialGender}
          initialQuery={initialQuery}
        />

        {/* 전 기수 페이지로 가는 정적 링크 인덱스.
            기수 탭·출연자 카드는 클라이언트 상태로 동작하므로, 크롤러가 기수별
            페이지에 도달할 수 있는 경로를 HTML에 항상 남겨둔다. */}
        <section
          id="season-index"
          aria-labelledby="season-index-heading"
          className="mt-10 scroll-mt-20 px-5 sm:px-6"
        >
          <h2
            id="season-index-heading"
            className="text-[22px] font-extrabold tracking-[-0.03em]"
          >
            기수별 출연자 페이지
          </h2>
          <p className="mt-1 text-[13px] text-ink-3">
            기수를 누르면 출연자 전원과 최종 선택 결과를 볼 수 있습니다.
          </p>

          <table className="mt-4 w-full border-t hairline text-sm">
            <thead className="sr-only">
              <tr>
                <th scope="col">기수</th>
                <th scope="col">특집</th>
                <th scope="col">최종 커플</th>
                <th scope="col">방영 연도</th>
              </tr>
            </thead>
            <tbody>
              {seasonIndex.map((row) => (
                <tr key={row.seasonNo} className="border-b hairline">
                  <th scope="row" className="py-0 text-left font-normal">
                    <Link
                      href={`/season/${row.seasonNo}`}
                      prefetch={false}
                      className="tabular flex h-11 items-center text-base font-extrabold tracking-[-0.02em] hover:underline"
                    >
                      나는 SOLO {row.seasonNo}기
                      <span className="sr-only"> 출연자</span>
                    </Link>
                  </th>
                  <td className="text-ink-2">{row.theme ?? ""}</td>
                  <td className={`tabular text-right ${row.couples > 0 ? "font-bold text-accent" : "text-ink-3"}`}>
                    {row.couples > 0 ? `♥ ${row.couples}쌍` : "커플 없음"}
                  </td>
                  <td className="tabular hidden w-20 text-right text-ink-3 sm:table-cell">
                    {row.year}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="mt-14 px-5 pb-4 sm:px-6"
        >
          <h2
            id="faq-heading"
            className="text-[22px] font-extrabold tracking-[-0.03em]"
          >
            자주 묻는 질문
          </h2>
          <div className="mt-3 border-t hairline">
            {FAQ.map((item) => (
              <details key={item.q} className="group border-b hairline">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-bold">
                  {item.q}
                  <span aria-hidden="true" className="text-ink-3 transition-transform duration-150 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-ink-2">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
