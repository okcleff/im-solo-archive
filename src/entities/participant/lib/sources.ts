/**
 * 출처 URL을 사람이 읽을 수 있는 매체명으로 바꾼다.
 *
 * 매핑에 없는 도메인은 `www.`를 뺀 hostname을 그대로 보여준다.
 * 매체명을 확신할 수 없는 도메인은 일부러 매핑하지 않는다.
 */
const SOURCE_NAMES: Record<string, string> = {
  "wikitree.co.kr": "위키트리",
  "topstarnews.net": "톱스타뉴스",
  "v.daum.net": "다음뉴스",
  "gukjenews.com": "국제뉴스",
  "etoday.co.kr": "이투데이",
  "news.nate.com": "네이트뉴스",
  "m.news.nate.com": "네이트뉴스",
  "mt.co.kr": "머니투데이",
  "news.mt.co.kr": "머니투데이",
  "instagram.com": "인스타그램",
  "isplus.com": "일간스포츠",
  "enews.imbc.com": "iMBC연예",
  "news1.kr": "뉴스1",
  "sports.khan.co.kr": "스포츠경향",
  "blog.naver.com": "네이버 블로그",
  "koreadaily.com": "미주중앙일보",
  "ggilbo.com": "금강일보",
  "tvreport.co.kr": "TV리포트",
  "tenasia.co.kr": "텐아시아",
  "mediapen.com": "미디어펜",
  "xportsnews.com": "엑스포츠뉴스",
  "slist.kr": "싱글리스트",
  "spotvnews.co.kr": "스포티비뉴스",
  "starnewskorea.com": "스타뉴스",
  "mydaily.co.kr": "마이데일리",
  "insight.co.kr": "인사이트",
  "joynews24.com": "조이뉴스24",
  "hankookilbo.com": "한국일보",
  "m.hankookilbo.com": "한국일보",
  "star.ytn.co.kr": "YTN star",
  "newsis.com": "뉴시스",
  "hankyung.com": "한국경제",
  "fnnews.com": "파이낸셜뉴스",
  "sisamagazine.co.kr": "시사매거진",
  "breaknews.com": "브레이크뉴스",
};

/** URL의 hostname (`www.` 제외). 파싱 실패 시 `null` */
export function getSourceHost(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** 출처 URL → 표시용 매체명 */
export function getSourceName(url: string): string {
  const host = getSourceHost(url);
  if (!host) return url;
  if (SOURCE_NAMES[host]) return SOURCE_NAMES[host];
  if (host.endsWith(".tistory.com")) return "티스토리 블로그";
  return host;
}
