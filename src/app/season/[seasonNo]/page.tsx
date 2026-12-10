import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SEASONS_DATA, getSeasonByNo, getAdjacentSeasons } from '@/entities/participant/server';
import {
  ParticipantCard,
  CoupleDiagram,
  buildSeasonJsonLd,
  buildSeasonTitle,
  buildSeasonDescription,
  getMutualCouples,
  getSeasonTheme,
  toParticipantCardData,
} from '@/entities/participant';
import { buildOpenGraph, getSiteUrl } from '@/shared/config/site';
import JsonLd from '@/shared/ui/JsonLd';

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-');
  return `${y}.${m}.${d}`;
}

interface Props {
  params: Promise<{ seasonNo: string }>;
}

export function generateStaticParams() {
  return SEASONS_DATA.map((s) => ({ seasonNo: String(s.seasonNo) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { seasonNo } = await params;
  const season = getSeasonByNo(SEASONS_DATA, Number(seasonNo));
  if (!season) return {};

  const base = getSiteUrl();
  const url = `${base}/season/${season.seasonNo}`;
  const title = buildSeasonTitle(season);
  const description = buildSeasonDescription(season);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: buildOpenGraph({ title, description, url }),
  };
}

export default async function SeasonPage({ params }: Props) {
  const { seasonNo } = await params;
  const season = getSeasonByNo(SEASONS_DATA, Number(seasonNo));
  if (!season) notFound();

  const base = getSiteUrl();
  const isLatestSeason = season.seasonNo === SEASONS_DATA[0].seasonNo;
  const theme = getSeasonTheme(season);
  const couples = getMutualCouples(season);
  const males = season.participants.filter((p) => p.gender === 'M');
  const females = season.participants.filter((p) => p.gender === 'F');
  const { prev, next } = getAdjacentSeasons(SEASONS_DATA, season.seasonNo);
  const firstEp = season.episodes[0];
  const lastEp = season.episodes[season.episodes.length - 1];

  const jsonLd = buildSeasonJsonLd({ base, season });

  const board = (title: string, list: typeof males) =>
    list.length > 0 ? (
      <section aria-label={title}>
        <h2 className="section-title">
          {title} <span className="tabular font-semibold text-ink-3">{list.length}</span>
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
          {list.map((p) => (
            <ParticipantCard
              key={p.handle}
              participant={toParticipantCardData(p, season)}
              asLink
            />
          ))}
        </div>
      </section>
    ) : null;

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="mx-auto max-w-5xl px-5 sm:px-6">
        <header className="pt-5 sm:pt-12">
          <Link href="/#season-index" className="text-[13px] font-semibold text-ink-2 hover:text-base-content">
            ← 전체 기수
          </Link>
          <h1 className="mt-4">
            <span className="display-name tabular block text-[88px] sm:text-[128px]">
              {season.seasonNo}기
            </span>
            <span className="mt-2 block text-2xl font-extrabold tracking-[-0.03em] text-ink-2 sm:text-3xl">
              {theme ?? '나는 SOLO'}
              <span className="sr-only"> 나는 SOLO {season.seasonNo}기 출연자</span>
            </span>
          </h1>

          <dl className="mt-6 grid grid-cols-3 border-y hairline">
            <div className="py-3">
              <dt className="text-xs text-ink-3">출연자</dt>
              <dd className="tabular mt-0.5 text-lg font-extrabold">
                {season.participants.length}명
              </dd>
            </div>
            <div className="border-l hairline py-3 pl-3">
              <dt className="text-xs text-ink-3">최종 커플</dt>
              <dd className={`tabular mt-0.5 text-lg font-extrabold ${couples.length > 0 ? 'text-accent' : ''}`}>
                {couples.length}쌍
              </dd>
            </div>
            <div className="border-l hairline py-3 pl-3">
              <dt className="text-xs text-ink-3">방영 회차</dt>
              <dd className="tabular mt-0.5 text-lg font-extrabold">
                {firstEp.ep}–{lastEp.ep}회
              </dd>
            </div>
          </dl>
          <p className="tabular mt-2 text-xs text-ink-3">
            {formatDate(firstEp.airDate)} ~ {formatDate(lastEp.airDate)} 방영
          </p>

          {isLatestSeason ? (
            <p className="mt-4 text-[13px] text-ink-2">
              방영 중인 기수는 방송 진행에 따라 출연자 정보가 순차적으로
              업데이트됩니다.
            </p>
          ) : null}
        </header>

        <section aria-labelledby="final-choice-heading" className="mt-12">
          <h2 id="final-choice-heading" className="section-title">
            최종 선택
          </h2>
          <div className="mx-auto mt-4 max-w-xl">
            <CoupleDiagram season={season} />
          </div>
        </section>

        <div className="mt-14 space-y-10">
          {board('남자 출연자', males)}
          {board('여자 출연자', females)}
        </div>

        {/* 기수 간 순차 이동 링크: 크롤러가 한 기수에서 인접 기수로 이어갈 수 있게 한다. */}
        <nav aria-label="기수 이동" className="mt-14 grid grid-cols-2 border-y hairline">
          {prev ? (
            <Link href={`/season/${prev.seasonNo}`} className="group flex flex-col border-r hairline py-4 pr-3">
              <span className="text-xs text-ink-3">이전 기수</span>
              <span className="tabular mt-0.5 text-lg font-extrabold group-hover:underline">
                {prev.seasonNo}기
                {getSeasonTheme(prev) ? (
                  <span className="ml-1.5 text-sm font-semibold text-ink-2">{getSeasonTheme(prev)}</span>
                ) : null}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/season/${next.seasonNo}`} className="group flex flex-col items-end py-4 pl-3 text-right">
              <span className="text-xs text-ink-3">다음 기수</span>
              <span className="tabular mt-0.5 text-lg font-extrabold group-hover:underline">
                {next.seasonNo}기
                {getSeasonTheme(next) ? (
                  <span className="ml-1.5 text-sm font-semibold text-ink-2">{getSeasonTheme(next)}</span>
                ) : null}
              </span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>
    </>
  );
}
