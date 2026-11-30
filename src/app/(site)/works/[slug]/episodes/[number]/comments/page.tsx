import { Suspense } from "react";
import type { Metadata } from "next";
import { CommentCard } from "@/components/comment-card";
import { CommentSortSelect } from "@/components/comment-sort-select";
import { CommentWrite } from "@/components/comment-write";
import { SignInPrompt } from "@/components/signin-prompt";
import { MobileTopBar } from "@/components/site-chrome";
import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { canReadComments, commentListQuery, COMMENT_COUNT_MAX, COMMENT_PAGE_SIZE, parseCommentCount, parseSort } from "@/lib/comments";
import { countVisibleComments, loadTopComments } from "@/lib/comment-data";
import { loadEpisodeContext } from "@/lib/episode-context";
import { getEpisodeMeta, parseEpisodeNumber } from "@/lib/episode-meta";
import { episodePath } from "@/lib/paths";

export async function generateMetadata({ params }: PageProps<"/works/[slug]/episodes/[number]/comments">): Promise<Metadata> {
  const { slug, number: rawNumber } = await params;
  const number = parseEpisodeNumber(rawNumber);
  if (number === null) return {};
  const meta = await getEpisodeMeta(slug, number);
  if (!meta) return {};
  return { title: `${meta.isPrologue ? "프롤로그" : `${number}화`} 댓글 · ${meta.workTitle}` };
}

export default function CommentsPage({ params, searchParams }: PageProps<"/works/[slug]/episodes/[number]/comments">) {
  return (
    <Suspense fallback={<div className="page-x pt-(--space-lg)" aria-hidden="true"><div className="mx-auto h-[calc(var(--size-control)*4)] max-w-read animate-pulse rounded-lg bg-paper-2" /></div>}>
      <Comments params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Comments({
  params,
  searchParams,
}: {
  params: PageProps<"/works/[slug]/episodes/[number]/comments">["params"];
  searchParams: PageProps<"/works/[slug]/episodes/[number]/comments">["searchParams"];
}) {
  const [{ slug, number }, query] = await Promise.all([params, searchParams]);
  const { supabase, work, episode, viewer, isMember, viewerKind } = await loadEpisodeContext(slug, number);
  const sort = parseSort(query.sort);
  const count = parseCommentCount(query.count);
  const base = episodePath(work.slug, episode.number);
  const here = `${base}/comments${commentListQuery(sort, count)}`;
  const title = episode.is_prologue ? "프롤로그 댓글" : `${episode.number}화 댓글`;

  // 비회원·가입 미완료 회원은 프롤로그가 아닌 회차의 댓글을 보지 않는다(잠긴 회차의 내용을 줄이기 위해).
  const readable = canReadComments({ isMember, isPrologue: episode.is_prologue });
  const [{ rows, hasMore }, total] = readable
    ? await Promise.all([loadTopComments(supabase, episode.id, sort, count), countVisibleComments(supabase, episode.id)])
    : [{ rows: [], hasMore: false }, 0];
  const commentViewer = { kind: viewerKind, userId: viewer.userId };

  return (
    <>
      <MobileTopBar type="back" title={title} titleAs="p" backHref={base} />
      <main className="page-x">
        <div className="mx-auto flex w-full max-w-read flex-col gap-(--space-md) pt-(--space-lg) pb-(--space-2xl) lg:pt-(--space-2xl) lg:pb-(--space-3xl)">
          <h1 className="nova-title sr-only text-ink lg:not-sr-only">{title}</h1>
          {!readable ? (
            <SignInPrompt kind={viewerKind === "incomplete" ? "incomplete" : "guest"} next={here} />
          ) : (
            <>
              {isMember && viewer.userId ? (
                <CommentWrite
                  episodeId={episode.id}
                  userId={viewer.userId}
                  label="댓글 쓰기"
                  placeholder="스포일러는 피해 주세요"
                />
              ) : (
                <SignInPrompt kind={viewerKind === "incomplete" ? "incomplete" : "guest"} next={here} />
              )}
              <div className="flex items-center justify-between">
                <p className="nova-meta text-ink-2">댓글 {total}</p>
                <CommentSortSelect value={sort} />
              </div>
              {rows.length === 0 ? (
                <p className="nova-body py-(--space-lg) text-center text-ink-2">아직 댓글이 없어요. 첫 댓글을 남겨 보세요.</p>
              ) : (
                <div className="flex flex-col gap-(--space-md)">
                  {rows.map((comment) => (
                    <CommentCard
                      key={comment.id}
                      comment={comment}
                      viewer={commentViewer}
                      next={here}
                      replyHref={`${base}/comments/${comment.id}`}
                    />
                  ))}
                  {hasMore && count >= COMMENT_COUNT_MAX && (
                    <p className="nova-meta py-(--space-sm) text-center text-ink-2">
                      한 번에 볼 수 있는 댓글 수에 닿았어요. 정렬을 바꾸면 다른 댓글을 볼 수 있어요.
                    </p>
                  )}
                  {hasMore && count < COMMENT_COUNT_MAX && (
                    <Link
                      href={`${base}/comments${commentListQuery(sort, count + COMMENT_PAGE_SIZE)}`}
                      scroll={false}
                      className={buttonClassName({ variant: "ghost", className: "w-full" })}
                    >
                      댓글 더 보기
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
