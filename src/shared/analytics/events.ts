declare global {
  interface Window {
    dataLayer: Record<string, unknown>[];
  }
}

export function trackEvent(
  event: string,
  params?: Record<string, string | number | null | undefined>,
) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

export function trackSeasonTabClick(seasonNo: number) {
  trackEvent("season_tab_click", { season_no: seasonNo });
}

export function trackParticipantCardClick(
  seasonNo: number,
  name: string,
  gender: string
) {
  trackEvent("participant_card_click", { season_no: seasonNo, name, gender });
}

export function trackSearch(query: string) {
  if (!query.trim()) return;
  trackEvent("search", { search_term: query });
}

export type ProfileNavLinkType =
  | "prev"
  | "next"
  | "same_season"
  | "same_handle"
  | "final_choice";

/** 출연자 페이지에서 다른 출연자 페이지로 이동하는 링크 클릭 */
export const PROFILE_NAV_CLICK = "profile_nav_click";
/** 출연자 페이지의 출처(기사) 링크 클릭 */
export const SOURCE_LINK_CLICK = "source_link_click";
