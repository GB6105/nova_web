import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./icon";

// Figma Button (36:114). Variant=Primary/Secondary/Kakao/Ghost × State=Default/Disabled.
// Figma 설명: 높이 48(터치 영역 기준). Primary는 화면당 하나. Kakao는 카카오 로그인 규격(노란 배경,
// 말풍선 심볼). Ghost는 "다음에 할게요" 같은 낮은 강조 행동.
export type ButtonVariant = "primary" | "secondary" | "kakao" | "ghost";

const BASE =
  "inline-flex h-(--size-control) items-center justify-center gap-(--space-xs) px-(--space-xl) nova-control whitespace-nowrap " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// aria: aria-disabled="true"인 버튼(포커스를 유지하며 잠그는 경우)도 disabled와 같은 모양이 되도록 하는 클래스.
// Tailwind가 찾을 수 있게 클래스 이름을 그대로 적는다.
const STYLES: Record<ButtonVariant, { on: string; off: string; aria: string }> = {
  primary: {
    on: "rounded-full bg-accent text-accent-ink",
    off: "rounded-full bg-paper-3 text-ink-2",
    aria: "aria-disabled:bg-paper-3 aria-disabled:text-ink-2 aria-disabled:cursor-not-allowed",
  },
  secondary: {
    on: "rounded-full border border-rule text-ink",
    off: "rounded-full border border-rule bg-paper-2 text-ink-2",
    aria: "aria-disabled:bg-paper-2 aria-disabled:text-ink-2 aria-disabled:cursor-not-allowed",
  },
  kakao: {
    on: "rounded-md bg-kakao text-kakao-ink",
    off: "rounded-md bg-paper-3 text-ink-2",
    aria: "aria-disabled:bg-paper-3 aria-disabled:text-ink-2 aria-disabled:cursor-not-allowed",
  },
  ghost: { on: "rounded-full text-ink-2", off: "rounded-full text-ink-2", aria: "aria-disabled:cursor-not-allowed" },
};

// <Link>·<a>에도 같은 모양을 쓰도록 className만 따로 내보낸다. 비활성 링크는 aria-disabled와 함께 쓴다.
export function buttonClassName({
  variant = "primary",
  disabled = false,
  className,
}: { variant?: ButtonVariant; disabled?: boolean; className?: string } = {}) {
  const s = STYLES[variant];
  return cx(BASE, disabled ? cx(s.off, "cursor-not-allowed") : cx(s.on, s.aria), className);
}

type ButtonProps = Omit<ComponentProps<"button">, "children"> & {
  variant?: ButtonVariant;
  icon?: IconName;
  children: ReactNode;
};

export function Button({ variant = "primary", icon, disabled, className, type = "button", children, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={buttonClassName({ variant, disabled, className })}
      {...rest}
    >
      {icon && <Icon name={icon} size={20} />}
      {children}
    </button>
  );
}
