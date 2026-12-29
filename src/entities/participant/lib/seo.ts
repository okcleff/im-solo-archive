/**
 * 기수·출연자 페이지의 title / description 생성기.
 *
 * 검색 유입이 "N기 + 가명" + "직업·나이·최종 선택" 의도로 들어오므로
 * 실제 데이터가 있는 항목만 키워드로 노출한다.
 */
import type { Participant, Season } from "../model/schemas";
import { formatAgeWithBirthYear, getBroadcastAge } from "./age";
import {
  formatFinalChoiceText,
  getFinalChoiceStatus,
} from "./selectors";

export const DESCRIPTION_MAX = 155;

/** `"34기 (다둥이 특집)"` → `"다둥이 특집"`, 특집명이 없으면 `null` */
export function getSeasonTheme(season: Pick<Season, "label">): string | null {
  return season.label.match(/\((.+)\)/)?.[1]?.trim() ?? null;
}

/** 첫 문장만 잘라낸다. */
export function getFirstSentence(text: string): string {
  // 따옴표 안의 마침표("…살고 있다.")에서 끊지 않도록 따옴표 짝이 맞는 위치에서만 자른다.
  const end = /[.!?](?=\s|$)/g;
  let m: RegExpExecArray | null;
  while ((m = end.exec(text))) {
    const head = text.slice(0, m.index + 1);
    const quotes = (head.match(/["“”]/g) ?? []).length;
    if (quotes % 2 === 0) return head.trim();
  }
  return text.trim();
}

/** 글자 수 상한에 맞춰 자르고 말줄임표를 붙인다. */
export function truncate(text: string, max = DESCRIPTION_MAX): string {
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  return chars.slice(0, max - 1).join("").trimEnd() + "…";
}

/** 서로 선택한 최종 커플 목록 (남 기준 정렬) */
export function getMutualCouples(season: Season): [Participant, Participant][] {
  return season.participants
    .filter((p) => p.gender === "M")
    .flatMap((m) => {
      const status = getFinalChoiceStatus(season, m);
      return status.kind === "mutual"
        ? [[m, status.partner] as [Participant, Participant]]
        : [];
    });
}

export function buildParticipantTitle(p: Participant): string {
  const keywords = [
    p.profile.job ? "직업" : null,
    p.profile.birthYear ? "나이" : null,
    "최종선택",
  ].filter(Boolean);
  return `나는솔로 ${p.seasonNo}기 ${p.handle} ${keywords.join("·")} 프로필`;
}

export function buildParticipantDescription(
  season: Season,
  p: Participant,
  currentYear: number,
): string {
  const gender = p.gender === "M" ? "남" : "여";
  const age = formatAgeWithBirthYear(p.profile.birthYear, currentYear);
  const broadcastAge = getBroadcastAge(season, p.profile.birthYear, currentYear);
  const facts = [
    age?.replace(" (", "(") ?? null,
    broadcastAge ? `방송 당시 ${broadcastAge.age}세` : null,
    p.profile.job,
    p.profile.region ? `${p.profile.region} 거주` : null,
  ].filter(Boolean);
  const finalChoice = formatFinalChoiceText(getFinalChoiceStatus(season, p));

  const head = `나는 SOLO ${p.seasonNo}기 ${p.handle}(${gender})${
    facts.length > 0 ? ` - ${facts.join(", ")}` : ""
  }. 최종 선택: ${finalChoice}.`;

  if (p.bio) return truncate(`${head} ${getFirstSentence(p.bio)}`);

  const theme = getSeasonTheme(season);
  const tail = `${p.seasonNo}기${
    theme ? `(${theme})` : ""
  } 출연자 ${p.handle}의 프로필과 같은 기수 출연자, 최종 커플 결과를 함께 확인해 보세요.`;
  return truncate(`${head} ${tail}`);
}

export function buildSeasonTitle(season: Season): string {
  const theme = getSeasonTheme(season);
  return `나는솔로 ${season.seasonNo}기${
    theme ? ` ${theme}` : ""
  } 출연자 직업·나이·최종 커플`;
}

export function buildSeasonDescription(season: Season): string {
  const theme = getSeasonTheme(season);
  const couples = getMutualCouples(season);
  const coupleText =
    couples.length > 0
      ? `최종 커플: ${couples.map(([m, f]) => `${m.handle}♥${f.handle}`).join(", ")}.`
      : "최종 커플 없음.";
  const names = (g: "M" | "F") =>
    season.participants
      .filter((p) => p.gender === g)
      .map((p) => p.handle)
      .join("·");
  return truncate(
    `나는 SOLO ${season.seasonNo}기${theme ? `(${theme})` : ""} 출연자 ${
      season.participants.length
    }명의 직업·나이·지역과 최종 선택 결과를 정리했습니다. ${coupleText} 남: ${names(
      "M",
    )} / 여: ${names("F")}`,
  );
}
