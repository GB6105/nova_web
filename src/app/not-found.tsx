import type { Metadata } from "next";
import Link from "next/link";
import { MobileTopBar } from "@/components/site-chrome";
import { SiteShell } from "@/components/site-shell";
import { buttonClassName } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "찾을 수 없는 페이지" };

// Figma F4·W-F4. 없는 주소와 notFound()가 함께 쓴다.
export default function NotFound() {
  return (
    <SiteShell>
      <MobileTopBar />
      <main className="page-x mx-auto flex w-full max-w-read flex-1 flex-col pt-(--space-lg) lg:justify-center lg:pt-0">
        <EmptyState
          titleAs="h1"
          title="찾는 페이지가 없어요"
          description="주소가 바뀌었거나 내려간 회차예요."
          action={
            <Link href="/" className={buttonClassName({ variant: "secondary" })}>
              홈으로
            </Link>
          }
        />
      </main>
    </SiteShell>
  );
}
