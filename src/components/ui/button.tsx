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

const STYLES: Record<ButtonVariant, { on: string; off: string }> = {
  primary: { on: "rounded-full bg-accent text-accent-ink", off: "rounded-full bg-paper-3 text-ink-2" },
  secondary: {
    on: "rounded-full border border-rule text-ink",
    off: "rounded-full border border-rule bg-paper-2 text-ink-2",
  },
  kakao: { on: "rounded-md bg-kakao text-kakao-ink", off: "rounded-md bg-paper-3 text-ink-2" },
  ghost: { on: "rounded-full text-ink-2", off: "rounded-full text-ink-2" },
};

// <Link>·<a>에도 같은 모양을 쓰도록 className만 따로 내보낸다. 비활성 링크는 aria-disabled와 함께 쓴다.
export function buttonClassName({
  variant = "primary",
  disabled = false,
  className,
}: { variant?: ButtonVariant; disabled?: boolean; className?: string } = {}) {
  const s = STYLES[variant];
  return cx(BASE, disabled ? cx(s.off, "cursor-not-allowed") : s.on, className);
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
