# GA4 커스텀 이벤트

이벤트는 코드에서 `window.dataLayer.push({ event, ...params })`로 보내고(`src/shared/analytics/events.ts`), **GTM**(`NEXT_PUBLIC_GTM_ID`)이 GA4로 전달한다.
그래서 **새 이벤트는 GTM에 트리거와 태그를 추가해야 GA4에 들어온다.**

## 이벤트 목록

| 이벤트 | 발생 위치 | 파라미터 | 주요 이벤트 후보 |
|---|---|---|---|
| `participant_card_click` | 홈·기수 페이지 출연자 카드 | `season_no`, `name`, `gender` | ✅ |
| `season_tab_click` | 홈 기수 탭 | `season_no` | |
| `search` | 홈 검색 제출 | `search_term` | |
| `profile_nav_click` | 출연자 페이지 → 다른 출연자 링크 | `link_type`, `season_no`, `name`, `gender`, `to_season_no`, `to_name`, `to_gender` | ✅ (페이지 간 이동 = 이탈 방지 지표) |
| `source_link_click` | 출연자 페이지 출처(기사) 칩 | `season_no`, `name`, `gender`, `source_name`, `source_host` | |

`profile_nav_click`의 `link_type` 값:

| 값 | 링크 |
|---|---|
| `prev` / `next` | 하단 이전·다음 출연자 (같은 기수) |
| `same_season` | "N기 다른 출연자" 칩 |
| `same_handle` | "다른 기수 {이름}" 칩 |
| `final_choice` | 요약의 최종 선택 상대 이름 |

`highlight_expand`는 구현하지 않았다. 방송 하이라이트가 2~4문장이라 접지 않고 전부 보여주기 때문이다. 나중에 접기/더보기 UI를 넣으면 이 이름으로 추가한다.

## GTM 설정 (새 이벤트마다 1회)

1. **변수** → 사용자 정의 변수 → *데이터 영역 변수*로 위 파라미터를 각각 만든다 (예: `dlv - link_type`).
2. **트리거** → *맞춤 이벤트*, 이벤트 이름 `profile_nav_click` (또는 `source_link_click`).
3. **태그** → *Google 애널리틱스: GA4 이벤트*, 이벤트 이름은 같게, 이벤트 매개변수에 1번 변수를 연결하고 2번 트리거를 붙인다.
4. 미리보기로 확인한 뒤 게시한다.

## GA4 설정

- **관리 → 맞춤 정의**: `link_type`, `to_season_no`, `source_name` 등을 이벤트 범위 맞춤 측정기준으로 등록해야 보고서에서 나눠 볼 수 있다.
- **관리 → 주요 이벤트**: `participant_card_click`, `profile_nav_click`을 주요 이벤트로 지정하는 것을 권장한다.
