import Link from "next/link";
import { buttonClassName } from "./button";
import { Icon } from "./icon";

// Figma Web/Header (58:90). 데스크톱(1024 이상) 상단 헤더. 모바일 TopBar를 대신한다.
// 왼쪽 로고·작품 전체 링크, 오른쪽 검색과 로그인(guest) 또는 닉네임(member). 닉네임은 서비스 닉네임만 쓴다.
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type SiteHeaderProps =
  | { type?: "guest"; loginHref?: string; searchHref: string }
  | { type: "member"; nickname: string; accountHref: string; searchHref: string };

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
        <Link
          href={props.searchHref}
          className={`inline-flex size-(--size-hit) items-center justify-center text-ink ${FOCUS}`}
        >
          <Icon name="search" label="검색" />
        </Link>
        {props.type === "member" ? (
          <Link
            href={props.accountHref}
            className={`inline-flex min-h-(--size-hit) items-center gap-(--space-xs) nova-label text-ink ${FOCUS}`}
          >
            <Icon name="user" />
            {props.nickname}
          </Link>
        ) : (
          <Link href={props.loginHref ?? "/"} className={buttonClassName({ variant: "secondary" })}>
            로그인
          </Link>
        )}
      </div>
    </header>
  );
}
