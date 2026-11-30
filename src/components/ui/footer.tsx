import Link from "next/link";

// Figma Footer (39:205). 약관·처리방침 링크와 사업자 정보 자리.
// 문의하기 경로는 아직 없어 inquiryHref가 있을 때만 링크로 만든다.
const LINK =
  "inline-flex min-h-(--size-hit) items-center nova-label text-ink-2 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Footer({ inquiryHref }: { inquiryHref?: string }) {
  return (
    <footer className="flex flex-col items-start gap-(--space-sm) bg-paper-2 px-(--space-md) pt-(--space-2xl) pb-(--space-3xl) lg:px-(--space-2xl)">
      <p className="nova-logo text-ink">Nova</p>
      <nav className="flex flex-wrap items-start gap-x-(--space-md)">
        <Link href="/terms" className={LINK}>
          이용약관
        </Link>
        <Link href="/privacy" className={LINK}>
          개인정보처리방침
        </Link>
        {inquiryHref && (
          <Link href={inquiryHref} className={LINK}>
            문의하기
          </Link>
        )}
      </nav>
      <p className="nova-meta text-ink-2">사업자 정보는 통신판매업 신고 후 기재</p>
    </footer>
  );
}
