import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SEASONS_DATA, SHOW_INFO } from "@/entities/participant/server";
import { SeasonNav } from "@/widgets/season-nav";
import { toSeasonNavItems } from "@/entities/participant";
import { getSiteUrl, SITE_NAME } from "@/shared/config/site";
import ThemeProvider from "@/shared/ui/ThemeProvider";
import ThemeToggle from "@/shared/ui/ThemeToggle";
import {
  GoogleTagManagerScript,
  GoogleTagManagerNoScript,
} from "@/shared/analytics/GoogleTagManager";

const BASE = getSiteUrl();
// 레이아웃은 모든 페이지에 포함되므로 클라이언트에는 기수 번호만 넘긴다.
const SEASON_NAV_ITEMS = toSeasonNavItems(SEASONS_DATA);


export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "any" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/favicon/apple-touch-icon.png",
  },
  title: {
    default: `${SITE_NAME} | 나는 SOLO(나는 솔로) 역대 기수별 출연자 프로필`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "나는 솔로(나는 SOLO·나는솔로) 역대 기수별 출연자 직업, 나이, 지역, 특징, 이슈를 한눈에 검색하세요.",
  keywords: [
    "나는솔로",
    "나는 솔로",
    "나는SOLO",
    "나는솔로 아카이브",
    "나는솔로 역대 출연자",
    "나는 솔로 역대 출연자",
    "나는솔로 역대 기수",
    "나는솔로 기수별 출연자",
    "나는솔로 출연자",
    "나는솔로 출연진",
    "솔로나라",
    "출연자",
    "프로필",
  ],
  // 구글/네이버 소유권 확인은 public/{google,naver}*.html 파일 업로드로 완료됨.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "ko_KR",
    images: [{ url: "/images/im-solo-offical-banner.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/im-solo-offical-banner.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <GoogleTagManagerScript />
        <script
          dangerouslySetInnerHTML={{
            // 저장된 테마 적용. 예전 테마 이름(bumblebee/forest)은 새 이름으로 옮긴다.
            __html: `try{var t=localStorage.getItem("theme");var m={bumblebee:"solo-light",forest:"solo-dark"};if(m[t]){t=m[t];localStorage.setItem("theme",t)}if(t==="solo-light"||t==="solo-dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`,
          }}
        />
        {/* Pretendard: 쓰는 글자만 받는 dynamic subset. 세리프는 하이라이트 인용구용 한 굵기만. */}
        <link
          rel="preconnect"
          href="https://cdn.jsdelivr.net"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="app-shell">
        <GoogleTagManagerNoScript />
        <ThemeProvider>
          <header className="sticky top-0 z-40 border-b hairline bg-base-200">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
              <Link
                href="/"
                className="text-[17px] font-extrabold tracking-[-0.03em] text-base-content"
              >
                {SITE_NAME}
              </Link>

              <div className="flex items-center gap-1">
                <ThemeToggle />
                <SeasonNav seasons={SEASON_NAV_ITEMS} />
              </div>
            </div>
          </header>

          <main>{children}</main>

          <footer className="mt-20 border-t hairline">
            <div className="mx-auto max-w-6xl px-4 py-10 text-[13px] leading-relaxed text-ink-3 sm:px-6">
              <p className="font-bold text-ink-2">{SITE_NAME}</p>
              <p className="mt-2">
                공개된 뉴스 기사를 바탕으로 정리한 비공식 팬 아카이브입니다.
                출연자 사진은 초상권 보호를 위해 싣지 않습니다.
              </p>
              <p className="mt-1">
                방송 다시보기는{" "}
                <a
                  href={SHOW_INFO.officialVod}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="나는 SOLO 공식 VOD (새 탭에서 열림)"
                  className="underline underline-offset-2 hover:text-base-content"
                >
                  나는 SOLO 공식 VOD
                </a>
                에서 볼 수 있습니다. 정정·제보:{" "}
                <a
                  href="mailto:imsoloarchive@gmail.com"
                  className="underline underline-offset-2 hover:text-base-content"
                >
                  imsoloarchive@gmail.com
                </a>
              </p>
              <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                <Link href="/about" prefetch={false} className="hover:text-base-content">
                  사이트 소개
                </Link>
                <Link href="/privacy" prefetch={false} className="hover:text-base-content">
                  개인정보처리방침
                </Link>
                <Link href="/disclaimer" prefetch={false} className="hover:text-base-content">
                  면책조항
                </Link>
              </p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
