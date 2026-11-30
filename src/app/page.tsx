import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { WORK_STATUS_LABEL } from "@/lib/format";
import { workPath } from "@/lib/paths";

export default function HomePage() {
  return (
    <main className="page-x mx-auto w-full max-w-screen-sm py-6">
      <h1 className="text-lg font-bold">작품</h1>
      <Suspense fallback={<ListSkeleton />}>
        <WorkList />
      </Suspense>
    </main>
  );
}

async function WorkList() {
  const supabase = await createClient();
  const { data: works, error } = await supabase
    .from("works")
    .select("slug, title, logline, genres, status")
    .order("created_at", { ascending: false });
  if (error) throw error;

  if (works.length === 0) {
    return <p className="mt-6 text-[15px] text-black/60 dark:text-white/60">아직 공개된 작품이 없어요.</p>;
  }

  return (
    <ul className="mt-4 divide-y divide-black/10 dark:divide-white/10">
      {works.map((work) => (
        <li key={work.slug}>
          <Link href={workPath(work.slug)} className="block py-4">
            <p className="text-xs text-black/55 dark:text-white/55">
              {[WORK_STATUS_LABEL[work.status] ?? work.status, ...work.genres].join(" · ")}
            </p>
            <p className="mt-1 text-lg font-bold">{work.title}</p>
            {work.logline && (
              <p className="mt-1 text-[15px] leading-6 text-black/70 dark:text-white/70">{work.logline}</p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ListSkeleton() {
  return (
    <div className="mt-4 space-y-4" aria-hidden="true">
      {[0, 1].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-xl bg-black/5 dark:bg-white/5" />
      ))}
    </div>
  );
}
