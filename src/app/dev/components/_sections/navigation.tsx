import { Footer } from "@/components/ui/footer";
import { ICON_NAMES, Icon, type IconName } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { ListRow } from "@/components/ui/list-row";
import { ReaderTopBar } from "@/components/ui/reader-top-bar";
import { SectionHeader } from "@/components/ui/section-header";
import { SiteHeader } from "@/components/ui/site-header";
import { Tag } from "@/components/ui/tag";
import { TopBar } from "@/components/ui/top-bar";
import { CatalogItem, CatalogSection } from "./catalog";

// Figma Icon/* 노드 ID (36:3~36:78)
const ICON_NODES: Record<IconName, string> = {
  search: "36:3", menu: "36:7", back: "36:10", close: "36:13", share: "36:16", lock: "36:19",
  star: "36:23", heart: "36:26", chat: "36:29", sliders: "36:32", "chevron-down": "36:37",
  "chevron-right": "36:40", check: "36:43", plus: "36:46", upload: "36:49", bell: "36:52",
  user: "36:56", book: "36:60", edit: "36:64", more: "36:67", kakao: "36:72",
  "star-fill": "36:75", "heart-fill": "36:78",
};

export function NavigationSection() {
  return (
    <CatalogSection title="내비게이션·아이콘">
      <CatalogItem name="Icon (23종, 24px)" node="36:3~36:78">
        <ul className="grid w-full grid-cols-2 gap-(--space-sm) sm:grid-cols-4">
          {ICON_NAMES.map((name) => (
            <li key={name} className="flex items-center gap-(--space-xs) text-ink">
              <Icon name={name} />
              <span className="nova-meta text-ink-2">
                {name} {ICON_NODES[name]}
              </span>
            </li>
          ))}
        </ul>
      </CatalogItem>

      <CatalogItem name="Tag (neutral / outline)" node="36:120">
        <Tag>태그</Tag>
        <Tag style="outline">태그</Tag>
      </CatalogItem>

      <CatalogItem name="SectionHeader (링크 있음 / 없음)" node="36:121">
        <div className="w-82 max-w-full">
          <SectionHeader title="섹션 제목" link={{ label: "전체 보기", href: "/works" }} />
        </div>
        <div className="w-82 max-w-full">
          <SectionHeader title="섹션 제목" />
        </div>
      </CatalogItem>

      <CatalogItem name="TopBar (home / back / back + 더보기)" node="37:24">
        <div className="w-90 max-w-full">
          <TopBar searchHref="/works" menu={<IconButton icon="menu" label="메뉴" />} />
        </div>
        <div className="w-90 max-w-full">
          <TopBar type="back" title="화면 제목" backHref="/" />
        </div>
        <div className="w-90 max-w-full">
          <TopBar type="back" title="화면 제목" backHref="/" action={<IconButton icon="more" label="더보기" />} />
        </div>
      </CatalogItem>

      <CatalogItem name="ReaderTopBar" node="37:25">
        <div className="w-90 max-w-full">
          <ReaderTopBar work="작품 제목" episode="회차 제목" backHref="/" settings={<IconButton icon="sliders" label="읽기 설정" />} />
        </div>
      </CatalogItem>

      <CatalogItem name="SiteHeader (guest / member, 1024px 이상용)" node="58:90">
        <div className="w-full overflow-x-auto">
          <div className="min-w-5xl">
            <SiteHeader searchHref="/works" />
          </div>
        </div>
        <div className="w-full overflow-x-auto">
          <div className="min-w-5xl">
            <SiteHeader type="member" nickname="느긋한고래42" accountHref="/" searchHref="/works" />
          </div>
        </div>
      </CatalogItem>

      <CatalogItem name="ListRow (값+chevron / chevron만 / 값만 / 라벨만)" node="37:37">
        <div className="w-82 max-w-full">
          <ListRow label="메뉴 이름" value="값" href="/" />
          <ListRow label="메뉴 이름" href="/" />
          <ListRow label="메뉴 이름" value="값" chevron={false} />
          <ListRow label="메뉴 이름" chevron={false} />
        </div>
      </CatalogItem>

      <CatalogItem name="Footer" node="39:205">
        <div className="w-90 max-w-full">
          <Footer />
        </div>
      </CatalogItem>
    </CatalogSection>
  );
}
