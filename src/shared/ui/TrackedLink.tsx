"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackEvent } from "@/shared/analytics/events";

type EventParams = Record<string, string | number | null | undefined>;

interface Props extends Omit<ComponentProps<typeof Link>, "onClick"> {
  /** GA4(dataLayer) 이벤트 이름 */
  event: string;
  /** 직렬화 가능한 이벤트 파라미터. 서버 컴포넌트에서 그대로 넘길 수 있다. */
  eventParams?: EventParams;
}

/** 클릭 시 GA 이벤트를 보내는 내부 링크. 서버 컴포넌트에서 사용할 수 있다. */
export default function TrackedLink({ event, eventParams, ...props }: Props) {
  return <Link {...props} onClick={() => trackEvent(event, eventParams)} />;
}

interface AnchorProps extends Omit<ComponentProps<"a">, "onClick"> {
  event: string;
  eventParams?: EventParams;
}

/** 클릭 시 GA 이벤트를 보내는 외부 링크 */
export function TrackedAnchor({ event, eventParams, ...props }: AnchorProps) {
  return <a {...props} onClick={() => trackEvent(event, eventParams)} />;
}
