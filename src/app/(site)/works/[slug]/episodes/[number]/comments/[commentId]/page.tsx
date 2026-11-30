import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ReplyThread } from "@/components/reply-thread";
import { SignInPrompt } from "@/components/signin-prompt";
import { MobileTopBar } from "@/components/site-chrome";
import { canReadComments } from "@/lib/comments";
import { loadThread } from "@/lib/comment-data";
import { loadEpisodeContext } from "@/lib/episode-context";
import { getEpisodeMeta, parseEpisodeNumber } from "@/lib/episode-meta";
import { episodePath } from "@/lib/paths";

export async function generateMetadata({
  params,
}: PageProps<"/works/[slug]/episodes/[number]/comments/[commentId]">): Promise<Metadata> {
  const { slug, number: rawNumber } = await params;
  const number = parseEpisodeNumber(rawNumber);
  if (number === null) return {};
  const meta = await getEpisodeMeta(slug, number);
  if (!meta) return {};
  return { title: `답글 · ${meta.isPrologue ? "프롤로그" : `${number}화`} · ${meta.workTitle}` };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function RepliesPage({ params }: PageProps<"/works/[slug]/episodes/[number]/comments/[commentId]">) {
  return (
    <Suspense fallback={<div className="page-x pt-(--space-lg)" aria-hidden="true"><div className="mx-auto h-[calc(var(--size-control)*4)] max-w-read animate-pulse rounded-lg bg-paper-2" /></div>}>
      <Replies params={params} />
    </Suspense>
  );
}

async function Replies({ params }: { params: PageProps<"/works/[slug]/episodes/[number]/comments/[commentId]">["params"] }) {
  const { slug, number, commentId } = await params;
  if (!UUID.test(commentId)) notFound();
  const { supabase, work, episode, viewer, isMember, viewerKind } = await loadEpisodeContext(slug, number);
  const base = episodePath(work.slug, episode.number);
  const listHref = `${base}/comments`;
  const here = `${listHref}/${commentId}`;

  if (!canReadComments({ isMember, isPrologue: episode.is_prologue })) {
    return (
      <>
        <MobileTopBar type="back" title="답글" titleAs="p" backHref={listHref} />
        <main className="page-x">
          <div className="mx-auto max-w-read pt-(--space-lg)">
            <h1 className="sr-only">답글</h1>
            <SignInPrompt kind={viewerKind === "incomplete" ? "incomplete" : "guest"} next={here} />
          </div>
        </main>
      </>
    );
  }

  const thread = await loadThread(supabase, episode.id, commentId);
  if (!thread) notFound();
  // 답글 주소로 들어와도 원댓글 기준 화면으로 보낸다(답글은 1단계만).
  if ("redirectTo" in thread) redirect(`${listHref}/${thread.redirectTo}`);

  return (
    <>
      <MobileTopBar type="back" title="답글" titleAs="p" backHref={listHref} />
      <main className="page-x">
        <div className="mx-auto w-full max-w-read pt-(--space-lg) pb-(--space-2xl) lg:pt-(--space-2xl) lg:pb-(--space-3xl)">
          <h1 className="nova-title sr-only mb-(--space-md) text-ink lg:not-sr-only">답글</h1>
          <ReplyThread
            parent={thread.parent}
            replies={thread.replies}
            viewer={{ kind: viewerKind, userId: viewer.userId }}
            episodeId={episode.id}
            next={here}
          />
        </div>
      </main>
    </>
  );
}
