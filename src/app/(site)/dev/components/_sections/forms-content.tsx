import { Checkbox } from "@/components/ui/checkbox";
import { ContinueCard } from "@/components/ui/continue-card";
import { EpisodeRow } from "@/components/ui/episode-row";
import { ReaderNavBar } from "@/components/ui/reader-nav-bar";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { ToggleRow } from "@/components/ui/toggle-row";
import { WorkCard } from "@/components/ui/work-card";
import { CatalogItem, CatalogSection } from "./catalog";

// 360px 모바일 폭 미리보기 틀
const W = "w-82"; // 328px

export function FormsContentSection() {
  return (
    <CatalogSection title="입력·콘텐츠">
      <CatalogItem name="TextField (default / focus / error / disabled)" node="37:63">
        <div className={W}><TextField label="라벨" defaultValue="입력 값" help="도움말" /></div>
        <div className={W}><TextField label="라벨 (포커스는 입력창을 눌러 확인)" defaultValue="입력 값" help="도움말" /></div>
        <div className={W}><TextField label="라벨" defaultValue="입력 값" help="오류 도움말" error /></div>
        <div className={W}><TextField label="라벨" defaultValue="입력 값" help="도움말" disabled /></div>
      </CatalogItem>
      <CatalogItem name="TextArea" node="37:64">
        <div className={W}><TextArea aria-label="내용" placeholder="내용을 입력하세요" /></div>
      </CatalogItem>
      <CatalogItem name="Checkbox (checked on / off, 필수, 보기)" node="37:78">
        <div className={W}><Checkbox label="항목" required viewHref="#" defaultChecked /></div>
        <div className={W}><Checkbox label="항목" required viewHref="#" /></div>
        <div className={W}><Checkbox label="선택 항목" /></div>
      </CatalogItem>
      <CatalogItem name="ToggleRow (on / off)" node="37:91">
        <div className={W}><ToggleRow label="설정 이름" description="설명" defaultChecked /></div>
        <div className={W}><ToggleRow label="설정 이름" description="설명" /></div>
      </CatalogItem>
      <CatalogItem name="EpisodeRow (free / member / paid / read)" node="39:43">
        <div className={W}><EpisodeRow access="free" title="1화 회차 제목" date="11월 7일" /></div>
        <div className={W}><EpisodeRow access="member" title="2화 회차 제목" date="11월 8일" /></div>
        <div className={W}><EpisodeRow access="paid" title="3화 회차 제목" date="11월 9일" /></div>
        <div className={W}><EpisodeRow access="read" title="4화 회차 제목" date="11월 10일" /></div>
      </CatalogItem>
      <CatalogItem name="WorkCard (feature / half, 표지 없음)" node="39:55">
        <div className={W}><WorkCard type="feature" title="작품 제목" logline="한 줄 소개" meta="신작, 87화 연재 중" /></div>
        <div className="w-40"><WorkCard type="half" title="작품 제목" meta="신작, 87화 연재 중" /></div>
      </CatalogItem>
      <CatalogItem name="ContinueCard" node="39:56">
        <div className={W}><ContinueCard title="작품 제목 12화" progress={62} /></div>
      </CatalogItem>
      <CatalogItem name="ReaderNavBar (Prev On·Off × Next On·Off, 미리보기는 position=static)" node="39:103">
        <div className="w-90"><ReaderNavBar position="static" commentCount={128} prevHref="#" nextHref="#" /></div>
        <div className="w-90"><ReaderNavBar position="static" commentCount={128} nextHref="#" /></div>
        <div className="w-90"><ReaderNavBar position="static" commentCount={128} prevHref="#" /></div>
        <div className="w-90"><ReaderNavBar position="static" commentCount={128} /></div>
      </CatalogItem>
    </CatalogSection>
  );
}
