import { Hahmlet, IBM_Plex_Sans_KR, Noto_Serif_KR } from "next/font/google";

// 서체 3종 (Figma 텍스트 스타일 nova/* 기준). 고정 굵기 서체는 스타일에서 쓰는 굵기만 받는다.
// 한글은 next/font의 subsets 목록에 없지만, Google Fonts가 unicode-range 조각으로 나눠 주고
// next/font가 그 조각을 모두 자체 호스팅하므로 화면에 나온 글자의 조각만 내려받는다.
// preload는 작은 latin 조각만 한다. 각 변수는 루트 레이아웃이 <html>에 붙이고 globals.css의 --font-*가 참조한다.

// 제목·본문 읽기: display·title(700), section·item(600), read·quote(400)
// 가변 폰트(wght 200–900)라 weight를 생략해 가변 파일 한 벌을 받는다. 굵기를 배열로 주면 같은 파일을
// 가리키는 @font-face가 굵기마다 반복돼 render-blocking 폰트 CSS만 3배가 된다(PR #2 리뷰 M1).
export const notoSerifKr = Noto_Serif_KR({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-serif-kr",
});

// UI: body·meta(400), label(500), control(600)
// preload 끔: 이 서체는 굵기를 여러 개 받으면 next/font(16.4.6)가 500·600의 한글 조각까지 latin으로 분류해
// 186개를 preload했다(빌드 CSS로 확인). UI 글자는 대부분 한글 조각이라 latin preload의 이득도 작다.
export const ibmPlexSansKr = IBM_Plex_Sans_KR({
  weight: ["400", "500", "600"],
  preload: false,
  display: "swap",
  variable: "--font-ibm-plex-sans-kr",
});

// 로고 'Nova' 전용 (Bold 20)
export const hahmlet = Hahmlet({
  weight: "700",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hahmlet",
});

export const fontVariables = [notoSerifKr.variable, ibmPlexSansKr.variable, hahmlet.variable].join(" ");
