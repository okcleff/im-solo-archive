import type { Metadata } from 'next';

export const SITE_NAME = '나는 SOLO 아카이브';
export const SITE_DESCRIPTION =
  '나는 솔로(나는 SOLO·나는솔로) 역대 기수별 출연자 직업, 나이, 지역, 특징을 한눈에 검색하세요.';

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_BASE_URL ?? 'https://im-solo-archive.vercel.app';
}

/** 기본 OG 이미지 (출연자 사진은 초상권 방침상 사용하지 않는다) */
export const DEFAULT_OG_IMAGE = '/images/im-solo-offical-banner.jpg';

/**
 * 페이지별 openGraph 객체.
 *
 * Next.js 메타데이터는 최상위 키 단위로 덮어쓰므로, 페이지에서 openGraph를 지정하면
 * 레이아웃의 siteName·locale·images가 사라진다. 공통 값을 항상 함께 채운다.
 */
export function buildOpenGraph(params: {
  title: string;
  description: string;
  url: string;
  type?: 'website' | 'profile';
}): NonNullable<Metadata['openGraph']> {
  const common = {
    siteName: SITE_NAME,
    locale: 'ko_KR',
    title: params.title,
    description: params.description,
    url: params.url,
    images: [{ url: DEFAULT_OG_IMAGE }],
  };
  return params.type === 'profile'
    ? { ...common, type: 'profile' }
    : { ...common, type: 'website' };
}
