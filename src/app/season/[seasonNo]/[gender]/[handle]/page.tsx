import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  SEASONS_DATA,
  getParticipantByRoute,
  getSeasonByNo,
  getSameHandleParticipants,
} from "@/entities/participant/server";
import {
  formatAgeWithBirthYear,
  buildParticipantTitle,
  buildParticipantDescription,
  getParticipantUrl,
  getAdjacentParticipants,
  getFinalChoiceStatus,
  buildPersonJsonLd,
  ParticipantSourceList,
  type Participant,
  type FinalChoiceStatus,
} from "@/entities/participant";
import { buildOpenGraph, getSiteUrl } from "@/shared/config/site";
import { getCurrentYear } from "@/shared/lib/utils";
import JsonLd from "@/shared/ui/JsonLd";
import TrackedLink from "@/shared/ui/TrackedLink";
import {
  PROFILE_NAV_CLICK,
  type ProfileNavLinkType,
} from "@/shared/analytics/events";

interface Props {
  params: Promise<{ seasonNo: string; gender: string; handle: string }>;
}

export function generateStaticParams() {
  return SEASONS_DATA.flatMap((s) =>
    s.participants.map((p) => ({
      seasonNo: String(p.seasonNo),
      gender: p.gender.toLowerCase(),
      handle: p.handle,
    })),
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { seasonNo, gender, handle } = await params;
  const season = getSeasonByNo(SEASONS_DATA, Number(seasonNo));
  const p = getParticipantByRoute(
    SEASONS_DATA,
    Number(seasonNo),
    gender,
    handle,
  );
  if (!season || !p) return {};

  const url = `${getSiteUrl()}${getParticipantUrl(p)}`;
  const title = buildParticipantTitle(p);
  const description = buildParticipantDescription(season, p, getCurrentYear());

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: buildOpenGraph({ title, description, url, type: "profile" }),
  };
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const SAME_HANDLE_VISIBLE = 10;

type Ref = Pick<Participant, "seasonNo" | "gender" | "handle">;

/** profile_nav_click 이벤트 파라미터 */
function navParams(from: Ref, to: Ref, linkType: ProfileNavLinkType) {
  return {
    link_type: linkType,
    season_no: from.seasonNo,
    name: from.handle,
    gender: from.gender,
    to_season_no: to.seasonNo,
    to_name: to.handle,
    to_gender: to.gender,
  };
}

function SummaryItem({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border border-base-300 bg-base-100 px-3 py-2.5 ${
        wide ? "col-span-2 sm:col-span-1" : ""
      }`}
    >
      <dt className="text-[11px] font-semibold text-base-content/50">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold leading-snug break-keep">
        {children}
      </dd>
    </div>
  );
}

function FinalChoiceValue({
  from,
  status,
}: {
  from: Ref;
  status: FinalChoiceStatus;
}) {
  if (status.kind === "none") {
    return <span className="text-base-content/60">선택 안 함</span>;
  }
  const partner = status.partner;
  const name = status.kind === "mutual" ? status.partner.handle : status.name;
  const nameNode = partner ? (
    <TrackedLink
      href={getParticipantUrl(partner)}
      prefetch={false}
      className="link link-primary"
      event={PROFILE_NAV_CLICK}
      eventParams={navParams(from, partner, "final_choice")}
    >
      {name}
    </TrackedLink>
  ) : (
    name
  );
  return (
    <>
      {nameNode}
      <span
        className={`ml-1.5 text-[11px] font-medium ${
          status.kind === "mutual" ? "text-primary" : "text-base-content/50"
        }`}
      >
        {status.kind === "mutual" ? "♥ 최종 커플" : "커플 불발"}
      </span>
    </>
  );
}

function ParticipantChip({
  from,
  participant,
  linkType,
  label,
}: {
  from: Ref;
  participant: Participant;
  linkType: ProfileNavLinkType;
  label: React.ReactNode;
}) {
  return (
    <TrackedLink
      href={getParticipantUrl(participant)}
      prefetch={false}
      className="btn btn-ghost btn-sm rounded-full border border-base-300 font-medium whitespace-nowrap"
      event={PROFILE_NAV_CLICK}
      eventParams={navParams(from, participant, linkType)}
    >
      {label}
    </TrackedLink>
  );
}

export default async function ParticipantPage({ params }: Props) {
  const { seasonNo, gender, handle } = await params;
  const season = getSeasonByNo(SEASONS_DATA, Number(seasonNo));
  if (!season) notFound();

  const p = getParticipantByRoute(
    SEASONS_DATA,
    Number(seasonNo),
    gender,
    handle,
  );
  if (!p) notFound();

  const base = getSiteUrl();
  const ageText = formatAgeWithBirthYear(p.profile.birthYear, getCurrentYear());
  const finalChoice = getFinalChoiceStatus(season, p);
  const { prev, next } = getAdjacentParticipants(season, p);
  const sameSeasonParticipants = season.participants.filter(
    (candidate) =>
      !(candidate.gender === p.gender && candidate.handle === p.handle),
  );
  const sameHandleParticipants = getSameHandleParticipants(SEASONS_DATA, p);
  const sameHandleVisible = sameHandleParticipants.slice(0, SAME_HANDLE_VISIBLE);
  const sameHandleRest = sameHandleParticipants.slice(SAME_HANDLE_VISIBLE);

  const jsonLd = buildPersonJsonLd({
    base,
    participant: p,
    summary: buildParticipantDescription(season, p, getCurrentYear()),
  });
  const isMale = p.gender === "M";
  const accentBadge = isMale
    ? "bg-info text-info-content"
    : "bg-secondary text-secondary-content";

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="px-4 pt-4 sm:pt-10">
        <div className="mx-auto max-w-3xl">
          <Link
            href={`/season/${p.seasonNo}`}
            className="btn btn-ghost btn-xs -ml-2 rounded-full px-2 text-base-content/60"
          >
            ← {p.seasonNo}기 출연자 목록
          </Link>

          <div className="mt-2 flex items-center gap-2">
            <p className="text-sm font-semibold text-base-content/60">
              나는 SOLO {p.seasonNo}기
            </p>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold ${accentBadge}`}
            >
              {isMale ? "남성 출연자" : "여성 출연자"}
            </span>
          </div>
          <h1 className="mt-1 font-(--font-title) text-4xl tracking-tight text-base-content sm:text-5xl">
            {p.handle}
          </h1>

          {/* 첫 화면 요약: 모바일 390px 폭에서 나이·직업·지역·최종선택이 한 화면에 보이도록 2열 컴팩트 그리드 */}
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <SummaryItem label="나이">{ageText ?? "미공개"}</SummaryItem>
            <SummaryItem label="지역">{p.profile.region ?? "미공개"}</SummaryItem>
            <SummaryItem label="직업" wide>
              {p.profile.job ?? "미공개"}
            </SummaryItem>
            <SummaryItem label="최종 선택" wide>
              <FinalChoiceValue from={p} status={finalChoice} />
            </SummaryItem>
          </dl>

          {p.instagram ? (
            <div className="mt-3">
              <a
                href={`https://instagram.com/${p.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm rounded-full border-base-300 bg-base-100 px-4 shadow-none hover:bg-base-200"
                aria-label={`${p.handle} 인스타그램 @${p.instagram}`}
              >
                <InstagramIcon className="w-3.5 h-3.5" />@{p.instagram}
              </a>
            </div>
          ) : null}
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 py-5 space-y-4">
        {p.bio ? (
          <section className="card border border-base-300 bg-base-100 shadow-sm">
            <div className="card-body p-4 sm:p-6">
              <h2 className="text-base font-semibold">방송 하이라이트</h2>
              <p className="mt-1 text-[15px] leading-relaxed text-base-content/85">
                {p.bio}
              </p>
            </div>
          </section>
        ) : null}

        {/* 같은 기수 · 동명 출연자로 이어지는 내부 링크.
            출연자 페이지끼리 서로를 참조해 크롤러가 상세 페이지를 순회할 수 있게 한다. */}
        {sameSeasonParticipants.length > 0 ? (
          <section className="card border border-base-300 bg-base-100 shadow-sm">
            <div className="card-body p-4 sm:p-6">
              <h2 className="text-base font-semibold mb-2">
                {p.seasonNo}기 다른 출연자
              </h2>
              <ul className="flex flex-wrap gap-2">
                {sameSeasonParticipants.map((candidate) => (
                  <li key={`${candidate.gender}-${candidate.handle}`}>
                    <ParticipantChip
                      from={p}
                      participant={candidate}
                      linkType="same_season"
                      label={
                        <>
                          {candidate.handle}
                          <span className="text-[10px] text-base-content/45">
                            {candidate.gender === "M" ? "남" : "여"}
                          </span>
                        </>
                      }
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {sameHandleParticipants.length > 0 ? (
          <section className="card border border-base-300 bg-base-100 shadow-sm">
            <div className="card-body p-4 sm:p-6">
              <h2 className="text-base font-semibold">다른 기수 {p.handle}</h2>
              <p className="mb-2 text-xs text-base-content/55">
                나는 SOLO는 기수마다 같은 가명을 사용합니다. 동명의 다른 기수
                출연자를 확인해 보세요.
              </p>
              <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-hide">
                {sameHandleVisible.map((candidate) => (
                  <li key={`${candidate.seasonNo}-${candidate.gender}`}>
                    <ParticipantChip
                      from={p}
                      participant={candidate}
                      linkType="same_handle"
                      label={`${candidate.seasonNo}기 ${candidate.handle}`}
                    />
                  </li>
                ))}
              </ul>
              {sameHandleRest.length > 0 ? (
                <details className="group mt-1">
                  <summary className="cursor-pointer list-none text-xs font-medium text-base-content/60 hover:text-base-content">
                    <span className="group-open:hidden">
                      이전 기수 {sameHandleRest.length}명 더보기 ▼
                    </span>
                    <span className="hidden group-open:inline">접기 ▲</span>
                  </summary>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {sameHandleRest.map((candidate) => (
                      <li key={`${candidate.seasonNo}-${candidate.gender}`}>
                        <ParticipantChip
                          from={p}
                          participant={candidate}
                          linkType="same_handle"
                          label={`${candidate.seasonNo}기 ${candidate.handle}`}
                        />
                      </li>
                    ))}
                  </ul>
                </details>
              ) : null}
            </div>
          </section>
        ) : null}

        {prev || next ? (
          <nav
            aria-label={`${p.seasonNo}기 출연자 이동`}
            className="grid grid-cols-2 gap-2"
          >
            {prev ? (
              <TrackedLink
                href={getParticipantUrl(prev)}
                prefetch={false}
                event={PROFILE_NAV_CLICK}
                eventParams={navParams(p, prev, "prev")}
                className="surface-card flex flex-col rounded-xl px-4 py-3"
              >
                <span className="text-[11px] text-base-content/50">
                  ← 이전 출연자
                </span>
                <span className="font-semibold">
                  {p.seasonNo}기 {prev.handle}
                  <span className="ml-1 text-[10px] font-normal text-base-content/45">
                    {prev.gender === "M" ? "남" : "여"}
                  </span>
                </span>
              </TrackedLink>
            ) : (
              <span />
            )}
            {next ? (
              <TrackedLink
                href={getParticipantUrl(next)}
                prefetch={false}
                event={PROFILE_NAV_CLICK}
                eventParams={navParams(p, next, "next")}
                className="surface-card flex flex-col items-end rounded-xl px-4 py-3 text-right"
              >
                <span className="text-[11px] text-base-content/50">
                  다음 출연자 →
                </span>
                <span className="font-semibold">
                  {p.seasonNo}기 {next.handle}
                  <span className="ml-1 text-[10px] font-normal text-base-content/45">
                    {next.gender === "M" ? "남" : "여"}
                  </span>
                </span>
              </TrackedLink>
            ) : (
              <span />
            )}
          </nav>
        ) : null}

        {p.sources.length + p.bioSources.length > 0 ? (
          <section className="px-1 pt-2">
            <h2 className="mb-2 text-sm font-semibold text-base-content/60">
              출처
            </h2>
            <ParticipantSourceList participant={p} />
            <p className="mt-3 text-xs leading-relaxed text-base-content/50">
              출연자 사진은 초상권 보호를 위해 게재하지 않습니다. 출처 링크에서
              확인하실 수 있습니다.
            </p>
          </section>
        ) : null}
      </div>
    </>
  );
}
