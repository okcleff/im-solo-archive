import type {
  Participant,
  ParticipantCardData,
  ParticipantRef,
  Season,
  SeasonCardData,
  SeasonNavItem,
} from '../model/schemas';

/**
 * 출연자 상세 페이지 경로를 생성한다.
 */
export function getParticipantUrl(p: ParticipantRef): string {
  return `/season/${p.seasonNo}/${p.gender.toLowerCase()}/${encodeURIComponent(p.handle)}`;
}

/**
 * 카드/메타 설명에 사용할 짧은 출연자 요약 문자열을 반환한다.
 *
 * 우선순위: 직업 -> 지역 -> `정보 미공개`
 */
export function getParticipantSummary(p: Participant): string {
  return p.profile.job || p.profile.region || '정보 미공개';
}

/**
 * 시즌 목록에서 가장 최근 방영일을 ISO 날짜 문자열로 반환한다.
 *
 * @returns 시즌/회차 데이터가 비어 있으면 빈 문자열
 */
export function getLatestAirDate(seasons: Season[]): string {
  return (
    seasons
      .flatMap((s) => s.episodes.map((e) => e.airDate))
      .sort()
      .at(-1) ?? ''
  );
}

/**
 * 시즌 번호가 가장 큰 최신 시즌을 반환한다.
 */
export function getLatestSeason(seasons: Season[]): Season {
  return seasons.reduce((a, b) => (a.seasonNo > b.seasonNo ? a : b));
}

/** 서로를 최종 선택한 상대 이름 (최종 커플). 없으면 `null` */
export function getMutualPartnerName(season: Season, p: Participant): string | null {
  if (!p.finalChoice) return null;
  const partner = season.participants.find(
    (c) => c.gender !== p.gender && c.handle === p.finalChoice,
  );
  return partner && partner.finalChoice === p.handle ? partner.handle : null;
}

/** 카드 렌더링에 필요한 필드만 남긴 출연자 데이터 */
export function toParticipantCardData(
  p: Participant,
  season: Season,
): ParticipantCardData {
  return {
    seasonNo: p.seasonNo,
    gender: p.gender,
    handle: p.handle,
    profile: p.profile,
    couple: getMutualPartnerName(season, p),
  };
}

/** 홈(클라이언트)으로 넘길 경량 시즌 목록 */
export function toSeasonCardData(seasons: Season[]): SeasonCardData[] {
  return seasons.map((s) => ({
    seasonNo: s.seasonNo,
    label: s.label,
    participants: s.participants.map((p) => toParticipantCardData(p, s)),
  }));
}

/** 기수 내비게이션용 최소 데이터 */
export function toSeasonNavItems(seasons: Season[]): SeasonNavItem[] {
  return seasons.map((s) => ({ seasonNo: s.seasonNo }));
}
