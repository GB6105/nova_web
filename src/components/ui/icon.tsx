import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";

// Figma 00 디자인 시스템 Icon/* (36:3~36:78). SVG 원본은 public/icons/<name>.svg에 그대로 둔다.
// Figma 설명: "24px 아이콘. 색은 인스턴스에서 color 변수로 덮어쓴다." → SVG를 CSS mask로 쓰고
// 색은 currentColor(bg-current)로 칠한다. 아이콘 색은 감싼 요소의 text-* 토큰을 따른다.
// 고대비(forced colors) 모드: forced-color-adjust-none으로 배경이 Canvas로 덮이지 않게 하고, 색은 시스템 글자색(CanvasText)으로 칠한다.
export const ICON_NAMES = [
  "search", "menu", "back", "close", "share", "lock", "star", "star-fill", "heart", "heart-fill",
  "chat", "sliders", "chevron-down", "chevron-right", "check", "plus", "upload", "bell", "user",
  "book", "edit", "more", "kakao",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

// Figma 인스턴스에서 쓰는 크기: 기본 24, 버튼 안 20, 자물쇠 16, 하트 18, 별점 28, 빈 화면 32.
const SIZE_CLASS = { 16: "size-4", 18: "size-4.5", 20: "size-5", 24: "size-6", 28: "size-7", 32: "size-8" } as const;
export type IconSize = keyof typeof SIZE_CLASS;

type IconProps = {
  name: IconName;
  size?: IconSize;
  // 의미가 있는 아이콘(버튼 안에 글자 없이 단독)만 label을 준다. 없으면 보조 기술에서 숨긴다.
  label?: string;
  className?: string;
};

export function Icon({ name, size = 24, label, className }: IconProps) {
  const mask = `url(/icons/${name}.svg)`;
  const style: CSSProperties = {
    maskImage: mask,
    WebkitMaskImage: mask,
    maskSize: "100% 100%",
    WebkitMaskSize: "100% 100%",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
  };
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cx("inline-block shrink-0 bg-current forced-color-adjust-none forced-colors:bg-[CanvasText]", SIZE_CLASS[size], className)}
      style={style}
    />
  );
}
