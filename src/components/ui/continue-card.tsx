import Link from "next/link";
import { cx } from "@/lib/cx";

// Figma ContinueCard (39:56). Figma 설명: 로그인 회원 홈 상단의 이어보기. 진행 막대 길이는 인스턴스에서 조절 → progress(0~100).
type ContinueCardProps = {
  title: string;
  progress: number;
  // 진행률 아래 문구. 기본은 '{N}% 읽음'. 다음 회차로 넘긴 경우 '이어서 읽기'처럼 바꾼다.
  status?: string;
  coverUrl?: string;
  href?: string;
  className?: string;
};

export function ContinueCard({ title, progress, status, coverUrl, href, className }: ContinueCardProps) {
  const pct = Number.isFinite(progress) ? Math.min(100, Math.max(0, Math.round(progress))) : 0;
  const cls = cx(
    "flex items-center gap-(--space-sm) rounded-lg bg-paper-2 py-(--space-sm) pr-(--space-md) pl-(--space-sm)",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    className,
  );
  const body = (
    <>
      <span className="block h-16 w-11 shrink-0 overflow-hidden rounded-sm bg-paper-3">
        {coverUrl && (
          // 원격 이미지 주소가 아직 정해지지 않아 next/image 대신 img를 쓴다.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverUrl} alt="" loading="lazy" className="size-full object-cover" />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="nova-meta text-ink-2">이어보기</span>
        <span className="nova-label truncate text-ink">{title}</span>
        <span
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label="읽은 정도"
          className="block h-1 w-full overflow-hidden rounded-[2px] bg-paper-3"
        >
          <span className="block h-1 rounded-[2px] bg-accent" style={{ width: `${pct}%` }} />
        </span>
        <span className="nova-meta text-ink-2">{status ?? `${pct}% 읽음`}</span>
      </span>
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
