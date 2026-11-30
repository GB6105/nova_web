import { Button } from "@/components/ui/button";
import { CatalogItem, CatalogSection } from "./catalog";

export function FoundationSection() {
  return (
    <CatalogSection title="기본">
      <CatalogItem name="Button" node="36:114">
        <Button>버튼</Button>
        <Button disabled>버튼</Button>
        <Button variant="secondary">버튼</Button>
        <Button variant="secondary" disabled>버튼</Button>
        <Button variant="kakao" icon="kakao">버튼</Button>
        <Button variant="kakao" disabled>버튼</Button>
        <Button variant="ghost">버튼</Button>
        <Button variant="ghost" disabled>버튼</Button>
      </CatalogItem>
    </CatalogSection>
  );
}
