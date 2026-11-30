"use client";

import { useState } from "react";
import { NavItem } from "@/components/admin/nav-item";
import { PageHeader } from "@/components/admin/page-header";
import { TableRow } from "@/components/admin/table-row";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { CommentItem } from "@/components/ui/comment-item";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { RatingInput } from "@/components/ui/rating-input";
import { CatalogItem, CatalogSection } from "./catalog";

export function FeedbackAdminSection() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <>
      <CatalogSection title="피드백">
        <CatalogItem name="CommentItem default / best / author / author+best / deleted / hidden" node="39:144">
          <div className="flex w-full max-w-82 flex-col gap-(--space-sm)">
            <CommentItem nickname="닉네임" date="11월 30일" dateTime="2026-11-30T09:00:00+09:00" body="댓글 내용" likeCount={0} />
            <CommentItem best nickname="닉네임" date="11월 30일" dateTime="2026-11-30T09:00:00+09:00" body="댓글 내용" likeCount={12} liked />
            <CommentItem author nickname="닉네임" date="11월 30일" dateTime="2026-11-30T09:00:00+09:00" body="댓글 내용" likeCount={0} />
            <CommentItem author best nickname="닉네임" date="11월 30일" dateTime="2026-11-30T09:00:00+09:00" body="작가 원댓글이 베스트" likeCount={15} />
            <CommentItem state="deleted" />
            <CommentItem state="hidden" />
          </div>
        </CatalogItem>
        <CatalogItem name="CommentItem mine + 수정됨" node="39:144 (mine)">
          <div className="w-full max-w-82">
            <CommentItem nickname="닉네임" date="11월 30일" dateTime="2026-11-30T09:00:00+09:00" body="댓글 내용" mine edited />
          </div>
        </CatalogItem>
        <CatalogItem name="RatingInput value 0 / 4" node="39:177">
          <RatingInput />
          <RatingInput defaultValue={4} />
        </CatalogItem>
        <CatalogItem name="Notice" node="39:178">
          <div className="w-full max-w-82">
            <Notice>안내 문구</Notice>
          </div>
        </CatalogItem>
        <CatalogItem name="EmptyState (action 있음 / 없음)" node="39:180">
          <div className="w-full max-w-82">
            <EmptyState
              title="아직 아무것도 없어요"
              description="여기에 무엇이 들어오는지 한 문장"
              action={<Button variant="secondary">행동</Button>}
            />
          </div>
          <div className="w-full max-w-82">
            <EmptyState title="아직 아무것도 없어요" description="여기에 무엇이 들어오는지 한 문장" />
          </div>
        </CatalogItem>
        <CatalogItem name="Dialog" node="39:190">
          <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            Dialog 열기
          </Button>
          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            onConfirm={() => setDialogOpen(false)}
            title="정말 진행할까요?"
            body="되돌릴 수 없는 행동이라면 그 결과를 한 문장으로."
          />
        </CatalogItem>
        <CatalogItem name="BottomSheet (Sheet/Grabber)" node="39:203">
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>
            BottomSheet 열기
          </Button>
          <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} label="예시 시트">
            <p className="nova-body py-(--space-md)">시트 내용</p>
            <div className="pb-(--space-md)">
              <Button variant="primary" onClick={() => setSheetOpen(false)} className="w-full">
                닫기
              </Button>
            </div>
          </BottomSheet>
        </CatalogItem>
      </CatalogSection>

      <CatalogSection title="관리자">
        <CatalogItem name="NavItem active / inactive" node="40:57">
          <div className="flex w-54 flex-col gap-(--space-2xs)">
            <NavItem href="#" active>
              메뉴
            </NavItem>
            <NavItem href="#">메뉴</NavItem>
          </div>
        </CatalogItem>
        <CatalogItem name="PageHeader" node="40:58">
          <div className="w-full max-w-240">
            <PageHeader title="화면 제목" description="이 화면에서 하는 일 한 줄" action={<Button>새로 만들기</Button>} />
          </div>
        </CatalogItem>
        <CatalogItem name="TableRow header / row" node="40:79">
          <div role="table" className="w-full max-w-240">
            <TableRow type="header" cells={["값 1", "값 2", "값 3", "값 4"]} />
            <TableRow cells={["값 1", "값 2", "값 3", "값 4"]} action="관리" />
          </div>
        </CatalogItem>
      </CatalogSection>
    </>
  );
}
