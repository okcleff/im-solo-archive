import type { Season } from "../model/schemas";

/**
 * 출생 연도와 기준 연도를 받아 한국식 나이를 문자열로 반환한다.
 *
 * @param birthYear 출생 연도. 비공개인 경우 `null`
 * @param currentYear 계산 기준 연도
 * @returns 예: `34세`, 출생 연도가 없으면 `미공개`
 */
export function formatKoreanAge(
  birthYear: number | null,
  currentYear: number,
): string {
  if (birthYear === null) return '미공개';
  return `${currentYear - birthYear + 1}세`;
}

/**
 * 카드 표시용 나이+출생연도 복합 문자열을 반환한다.
 * birthYear가 null이면 null 반환 — 카드에서 해당 줄을 숨긴다.
 *
 * @returns 예: `"35세 (1992년생)"` | `null`
 */
export function formatAgeWithBirthYear(
  birthYear: number | null,
  currentYear: number,
): string | null {
  if (birthYear === null) return null;
  const age = currentYear - birthYear + 1;
  return `${age}세 (${birthYear}년생)`;
}

/**
 * 방송 당시 한국식 나이를 계산한다. 기준은 해당 기수의 첫 방영 연도다.
 *
 * @returns 출생 연도가 없거나 올해 방송이라 현재 나이와 같으면 `null`
 */
export function getBroadcastAge(
  season: Pick<Season, "episodes">,
  birthYear: number | null,
  currentYear: number,
): { age: number; year: number } | null {
  if (birthYear === null) return null;
  const year = Math.min(
    ...season.episodes.map((e) => Number(e.airDate.slice(0, 4))),
  );
  if (year === currentYear) return null;
  return { age: year - birthYear + 1, year };
}
