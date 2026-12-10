import type { Participant } from "../model/schemas";
import { getSourceHost, getSourceName } from "../lib/sources";
import { TrackedAnchor } from "@/shared/ui/TrackedLink";
import { SOURCE_LINK_CLICK } from "@/shared/analytics/events";

interface Props {
  participant: Pick<
    Participant,
    "seasonNo" | "gender" | "handle" | "sources" | "bioSources"
  >;
}

/**
 * 출처 목록. 긴 URL 대신 매체명을 보여주고, 같은 매체가 여러 번이면 번호를 붙인다.
 * 프로필 출처와 하이라이트 출처를 합쳐 중복 URL은 한 번만 표시한다.
 */
export default function ParticipantSourceList({ participant: p }: Props) {
  const unique = Array.from(new Set([...p.sources, ...p.bioSources]));
  if (unique.length === 0) return null;
  // 같은 매체끼리 모아 보여준다 (첫 등장 순서 유지).
  const order = new Map<string, number>();
  unique.forEach((url) => {
    const name = getSourceName(url);
    if (!order.has(name)) order.set(name, order.size);
  });
  const urls = [...unique].sort(
    (a, b) => order.get(getSourceName(a))! - order.get(getSourceName(b))!,
  );

  const totals = new Map<string, number>();
  for (const url of urls) {
    const name = getSourceName(url);
    totals.set(name, (totals.get(name) ?? 0) + 1);
  }
  const seen = new Map<string, number>();

  return (
    <ul className="flex flex-wrap gap-2">
      {urls.map((url) => {
        const name = getSourceName(url);
        const n = (seen.get(name) ?? 0) + 1;
        seen.set(name, n);
        const label = (totals.get(name) ?? 0) > 1 ? `${name} ${n}` : name;
        return (
          <li key={url}>
            <TrackedAnchor
              event={SOURCE_LINK_CLICK}
              eventParams={{
                season_no: p.seasonNo,
                name: p.handle,
                gender: p.gender,
                source_name: name,
                source_host: getSourceHost(url),
              }}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={url}
              className="inline-flex items-center gap-1 rounded-full border border-base-300 px-3 py-1 text-xs text-base-content/70 hover:border-base-content/30 hover:text-base-content"
            >
              {label}
              <span aria-hidden="true" className="text-base-content/40">
                ↗
              </span>
            </TrackedAnchor>
          </li>
        );
      })}
    </ul>
  );
}
