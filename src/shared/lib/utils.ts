/**
 * 현재 연도를 반환한다.
 *
 * 테스트나 서버/클라이언트 경계 제어를 위해 기준 날짜를 주입할 수 있다.
 */
export function getCurrentYear(date: Date = new Date()): number {
  return date.getFullYear();
}

/**
 * 한글 단어 뒤에 받침 유무에 맞는 조사를 붙인다.
 *
 * @example withJosa("영숙", "과", "와") // "영숙과"
 * @example withJosa("영수", "과", "와") // "영수와"
 */
export function withJosa(
  word: string,
  withBatchim: string,
  withoutBatchim: string,
): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return `${word}${hasBatchim ? withBatchim : withoutBatchim}`;
}
