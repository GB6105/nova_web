import Link from "next/link";
import { SiteShell } from "@/components/site-shell";

export default function NotFound() {
  return (
    <SiteShell>
    <main className="page-x mx-auto w-full max-w-screen-sm py-16 text-center">
      <h1 className="text-xl font-bold">찾을 수 없는 페이지예요</h1>
      <p className="mt-2 text-[15px] text-black/60 dark:text-white/60">아직 공개되지 않았거나 주소가 바뀌었을 수 있어요.</p>
      <Link href="/" className="mt-6 inline-flex min-h-11 items-center underline underline-offset-4">
        작품 목록으로
      </Link>
    </main>
    </SiteShell>
  );
}
