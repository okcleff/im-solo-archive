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
  getBroadcastAge,
  buildParticipantTitle,
  buildParticipantDescription,
  getParticipantUrl,
  getAdjacentParticipants,
  getFinalChoiceStatus,
  buildPersonJsonLd,
  ParticipantSourceList,
  GenderMark,
  getSeasonTheme,
  getFirstSentence,
  type Participant,
  type FinalChoiceStatus,
} from "@/entities/participant";
import { buildOpenGraph, getSiteUrl } from "@/shared/config/site";
import { getCurrentYear, withJosa } from "@/shared/lib/utils";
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

function FactRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 border-b hairline py-2.5">
      <dt className="w-10 shrink-0 pt-px text-[13px] text-ink-3">{label}</dt>
      <dd className="min-w-0 text-[15px] font-semibold leading-snug">{children}</dd>
    </div>
  );
}

/**
 * 최종 선택 블록. 이 프로그램의 결말이라 요약 바로 아래에 둔다.
 * 강조색(accent)은 서로 선택한 최종 커플에만 쓴다.
 */
function FinalChoiceBlock({ p, status }: { p: Participant; status: FinalChoiceStatus }) {
  if (status.kind === "none") {
    return (
      <div className="rounded-xl border hairline px-4 py-3.5">
        <p className="text-[13px] text-ink-3">최종 선택</p>
        <p className="mt-0.5 text-[17px] font-bold">아무도 선택하지 않았어요</p>
      </div>
    );
  }

  const partner = status.partner;
  const partnerName = status.kind === "mutual" ? status.partner.handle : status.name;
  const partnerNode = partner ? (
    <TrackedLink
      href={getParticipantUrl(partner)}
      prefetch={false}
      className="underline decoration-2 underline-offset-4 hover:decoration-current"
      event={PROFILE_NAV_CLICK}
      eventParams={navParams(p, partner, "final_choice")}
    >
      {partnerName}
    </TrackedLink>
  ) : (
    partnerName
  );

  if (status.kind === "mutual") {
    return (
      <div className="rounded-xl border-2 border-accent px-4 py-3.5">
        <p className="text-[13px] font-bold text-accent">최종 커플</p>
        <p className="mt-1 flex items-center gap-2.5 text-[26px] font-extrabold tracking-[-0.03em]">
          <span>{p.handle}</span>
          <span aria-hidden="true" className="text-[20px] text-accent">
            ♥
          </span>
          <span className="decoration-accent">{partnerNode}</span>
        </p>
      </div>
    );
  }

  const partnerOutcome = partner
    ? partner.finalChoice
      ? `${withJosa(partner.handle, "은", "는")} ${withJosa(partner.finalChoice, "을", "를")} 선택`
      : `${withJosa(partner.handle, "은", "는")} 아무도 선택하지 않음`
    : null;

  return (
    <div className="rounded-xl border hairline px-4 py-3.5">
      <p className="text-[13px] text-ink-3">최종 선택</p>
      <p className="mt-1 flex items-center gap-2 text-[22px] font-extrabold tracking-[-0.03em]">
        <span>{p.handle}</span>
        <span aria-hidden="true" className="text-[16px] text-ink-3">
          →
        </span>
        <span>{partnerNode}</span>
      </p>
      <p className="mt-1 text-[13px] text-ink-2">
        커플 불발{partnerOutcome ? `, ${partnerOutcome}` : ""}
      </p>
    </div>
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
      className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border hairline bg-base-100 px-3.5 text-sm font-semibold hover:border-current"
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
  const broadcastAge = getBroadcastAge(
    season,
    p.profile.birthYear,
    getCurrentYear(),
  );
  const finalChoice = getFinalChoiceStatus(season, p);
  const theme = getSeasonTheme(season);
  const { prev, next } = getAdjacentParticipants(season, p);
  const sameSeasonParticipants = season.participants.filter(
    (candidate) =>
      !(candidate.gender === p.gender && candidate.handle === p.handle),
  );
  const sameHandleParticipants = getSameHandleParticipants(SEASONS_DATA, p);
  const sameHandleVisible = sameHandleParticipants.slice(0, SAME_HANDLE_VISIBLE);
  const sameHandleRest = sameHandleParticipants.slice(SAME_HANDLE_VISIBLE);
  const lead = p.bio ? getFirstSentence(p.bio) : null;
  const bioRest = p.bio && lead ? p.bio.slice(p.bio.indexOf(lead) + lead.length).trim() : null;

  const jsonLd = buildPersonJsonLd({
    base,
    participant: p,
    summary: buildParticipantDescription(season, p, getCurrentYear()),
  });

  return (
    <>
      <JsonLd data={jsonLd} />

      <article className="mx-auto max-w-2xl px-5 pt-5 sm:pt-12">
        <header>
          <Link
            href={`/season/${p.seasonNo}`}
            className="text-[13px] font-semibold text-ink-2 hover:text-base-content"
          >
            ← {p.seasonNo}기{theme ? ` ${theme}` : ""} 출연자
          </Link>

          <h1 className="mt-5 flex items-end gap-3">
            <span className="display-name text-[76px] sm:text-[104px]">
              {p.handle}
            </span>
            <span className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-2 sm:mb-3.5">
              <GenderMark gender={p.gender} />
              <span className="tabular">{p.seasonNo}기</span>
              <span className="sr-only">
                {p.gender === "M" ? "남성" : "여성"} 출연자
              </span>
            </span>
          </h1>

          {/* 검색으로 들어온 사람이 찾는 답(나이·지역·직업·최종 선택)을 첫 화면에 둔다. */}
          <dl className="mt-5 border-t hairline">
            <FactRow label="나이">
              <span className="tabular">
                {broadcastAge ? "현재 " : null}
                {ageText ?? "미공개"}
              </span>
              {broadcastAge ? (
                <span className="tabular mt-0.5 block text-[13px] font-medium text-ink-2">
                  방송 당시 {broadcastAge.age}세 ({broadcastAge.year}년)
                </span>
              ) : null}
            </FactRow>
            <FactRow label="지역">{p.profile.region ?? "미공개"}</FactRow>
            <FactRow label="직업">{p.profile.job ?? "미공개"}</FactRow>
          </dl>

          <div className="mt-4">
            <FinalChoiceBlock p={p} status={finalChoice} />
          </div>

          {p.instagram ? (
            <a
              href={`https://instagram.com/${p.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-2 hover:text-base-content"
              aria-label={`${p.handle} 인스타그램 @${p.instagram}`}
            >
              <InstagramIcon className="h-4 w-4" />@{p.instagram}
            </a>
          ) : null}
        </header>

        {p.bio ? (
          <section aria-labelledby="highlight-heading" className="mt-10">
            <h2 id="highlight-heading" className="section-title">
              방송 하이라이트
            </h2>
            <p className="mt-3 font-editorial text-[19px] font-medium leading-[1.7] sm:text-[21px]">
              {lead}
            </p>
            {bioRest ? (
              <p className="mt-3 text-base leading-[1.8] text-ink-2">{bioRest}</p>
            ) : null}
          </section>
        ) : null}

        {/* 같은 기수 · 동명 출연자로 이어지는 내부 링크.
            출연자 페이지끼리 서로를 참조해 크롤러가 상세 페이지를 순회할 수 있게 한다. */}
        {sameSeasonParticipants.length > 0 ? (
          <section aria-labelledby="same-season-heading" className="mt-12">
            <h2 id="same-season-heading" className="section-title">
              {p.seasonNo}기 다른 출연자
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 border-t hairline sm:grid-cols-3">
              {sameSeasonParticipants.map((candidate) => (
                <li key={`${candidate.gender}-${candidate.handle}`} className="border-b hairline">
                  <TrackedLink
                    href={getParticipantUrl(candidate)}
                    prefetch={false}
                    className="group flex flex-col py-2.5"
                    event={PROFILE_NAV_CLICK}
                    eventParams={navParams(p, candidate, "same_season")}
                  >
                    <span className="flex items-center gap-1.5 font-bold group-hover:underline">
                      <GenderMark gender={candidate.gender} />
                      {candidate.handle}
                    </span>
                    <span className="mt-0.5 truncate text-xs text-ink-3">
                      {candidate.profile.job ?? "직업 미공개"}
                    </span>
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {sameHandleParticipants.length > 0 ? (
          <section aria-labelledby="same-handle-heading" className="mt-10">
            <h2 id="same-handle-heading" className="section-title">
              역대 {p.handle}
            </h2>
            <p className="mt-1 text-[13px] text-ink-3">
              나는 SOLO는 기수마다 같은 가명을 씁니다. 다른 기수의 {p.handle}도
              확인해 보세요.
            </p>
            <ul className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-hide">
              {sameHandleVisible.map((candidate) => (
                <li key={`${candidate.seasonNo}-${candidate.gender}`}>
                  <ParticipantChip
                    from={p}
                    participant={candidate}
                    linkType="same_handle"
                    label={<span className="tabular">{candidate.seasonNo}기</span>}
                  />
                </li>
              ))}
            </ul>
            {sameHandleRest.length > 0 ? (
              <details className="group mt-2">
                <summary className="cursor-pointer list-none text-[13px] font-semibold text-ink-2 hover:text-base-content">
                  <span className="group-open:hidden">
                    이전 기수 {sameHandleRest.length}명 더보기
                  </span>
                  <span className="hidden group-open:inline">접기</span>
                </summary>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {sameHandleRest.map((candidate) => (
                    <li key={`${candidate.seasonNo}-${candidate.gender}`}>
                      <ParticipantChip
                        from={p}
                        participant={candidate}
                        linkType="same_handle"
                        label={<span className="tabular">{candidate.seasonNo}기</span>}
                      />
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </section>
        ) : null}

        {prev || next ? (
          <nav
            aria-label={`${p.seasonNo}기 출연자 이동`}
            className="mt-12 grid grid-cols-2 border-y hairline"
          >
            {prev ? (
              <TrackedLink
                href={getParticipantUrl(prev)}
                prefetch={false}
                event={PROFILE_NAV_CLICK}
                eventParams={navParams(p, prev, "prev")}
                className="group flex flex-col border-r hairline py-4 pr-3"
              >
                <span className="text-xs text-ink-3">이전 출연자</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-lg font-extrabold tracking-[-0.03em] group-hover:underline">
                  <GenderMark gender={prev.gender} />
                  {prev.handle}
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
                className="group flex flex-col items-end py-4 pl-3 text-right"
              >
                <span className="text-xs text-ink-3">다음 출연자</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-lg font-extrabold tracking-[-0.03em] group-hover:underline">
                  <GenderMark gender={next.gender} />
                  {next.handle}
                </span>
              </TrackedLink>
            ) : (
              <span />
            )}
          </nav>
        ) : null}

        {p.sources.length + p.bioSources.length > 0 ? (
          <section aria-labelledby="sources-heading" className="mt-10">
            <h2 id="sources-heading" className="text-[13px] font-semibold text-ink-2">
              출처
            </h2>
            <div className="mt-2">
              <ParticipantSourceList participant={p} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-3">
              출연자 사진은 초상권 보호를 위해 싣지 않습니다. 출처 기사에서
              확인할 수 있습니다.
            </p>
          </section>
        ) : null}
      </article>
    </>
  );
}
