import Link from "next/link";
import { cx } from "@/lib/cx";

// Figma WorkCard (39:55). type=Feature(가로, 강조)/Half(세로 2열).
// Figma 설명: 표지는 cover 프레임 이미지 채우기로 교체 → coverUrl prop. 표지가 없으면 paper-3 바탕만 보인다.
type WorkCardProps = {
  type?: "feature" | "half";
  coverUrl?: string;
  title: string;
  // Feature에서만 보인다(Half에는 한 줄 소개가 없다).
  logline?: string;
  meta: string;
  href?: string;
  className?: string;
};

export function WorkCard({ type = "feature", coverUrl, title, logline, meta, href, className }: WorkCardProps) {
  const half = type === "half";
  const cover = (
    <span
      className={cx(
        "block shrink-0 overflow-hidden bg-paper-3",
        half ? "aspect-158/237 w-full rounded-md" : "h-39 w-26 rounded-[12px]",
      )}
    >
      {coverUrl && (
        // 원격 이미지 주소가 아직 정해지지 않아 next/image 대신 img를 쓴다.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={coverUrl} alt="" loading="lazy" className="size-full object-cover" />
      )}
    </span>
  );
  const cls = cx(
    "flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    half
      ? "w-full flex-col gap-(--space-xs)"
      : "items-center gap-(--space-md) rounded-lg bg-paper-2 py-(--space-sm) pr-(--space-md) pl-(--space-sm)",
    className,
  );
  const body = half ? (
    <>
      {cover}
      <span className="nova-item text-ink">{title}</span>
      <span className="nova-meta text-ink-2">{meta}</span>
    </>
  ) : (
    <>
      {cover}
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="nova-item text-ink">{title}</span>
        {logline && <span className="nova-meta text-ink-2">{logline}</span>}
        <span className="nova-meta text-accent">{meta}</span>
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
