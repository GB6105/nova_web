import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClassName } from "./button";
import { Icon } from "./icon";

// Figma Web/Header (58:90). 데스크톱(1024 이상) 상단 헤더. 모바일 TopBar를 대신한다.
// 왼쪽 로고·작품 전체 링크, 오른쪽 검색과 로그인(guest) 또는 닉네임(member). 닉네임은 서비스 닉네임만 쓴다.
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// guest: login 슬롯에 로그인 동작이 있는 버튼(클라이언트 컴포넌트)을 넘긴다. 없으면 loginHref 링크.
// member: 마이페이지가 생기기 전에는 accountHref 없이 닉네임만 보인다. trailing에는 로그아웃 같은 버튼을 넘긴다.
type SiteHeaderProps =
  | { type?: "guest"; login?: ReactNode; loginHref?: string; searchHref?: string }
  | { type: "member"; nickname: string; accountHref?: string; trailing?: ReactNode; searchHref?: string };

export function SiteHeader(props: SiteHeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-rule bg-paper px-(--space-2xl)">
      <div className="flex items-center gap-(--space-2xl)">
        <Link href="/" className={`nova-logo inline-flex min-h-(--size-hit) items-center text-ink ${FOCUS}`}>
          Nova
        </Link>
        <nav className="flex items-center gap-(--space-xl)">
          <Link href="/works" className={`inline-flex min-h-(--size-hit) items-center nova-label text-ink ${FOCUS}`}>
            작품 전체
          </Link>
        </nav>
      </div>
      <div className="flex items-center gap-(--space-sm)">
        {props.searchHref && (
          <Link
            href={props.searchHref}
            className={`inline-flex size-(--size-hit) items-center justify-center text-ink ${FOCUS}`}
          >
            <Icon name="search" label="검색" />
          </Link>
        )}
        {props.type === "member" ? (
          <>
            {props.accountHref ? (
              <Link
                href={props.accountHref}
                className={`inline-flex min-h-(--size-hit) items-center gap-(--space-xs) nova-label text-ink ${FOCUS}`}
              >
                <Icon name="user" />
                {props.nickname}
              </Link>
            ) : (
              <span className="inline-flex min-h-(--size-hit) items-center gap-(--space-xs) nova-label text-ink">
                <Icon name="user" />
                {props.nickname}
              </span>
            )}
            {props.trailing}
          </>
        ) : (
          (props.login ?? (
            <Link href={props.loginHref ?? "/"} className={buttonClassName({ variant: "secondary" })}>
              로그인
            </Link>
          ))
        )}
      </div>
    </header>
  );
}
