import type { Metadata } from "next";
import { PolicyPage, PolicySection } from "@/components/policy-page";
import { TERMS_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "이용약관" };

export default function TermsPage() {
  return <PolicyPage title="이용약관" version={TERMS_VERSION} noticeKind="약관">
    <PolicySection title="독자 피드백">
      <p>독자가 보낸 피드백은 작가가 참고하는 용도로만 쓰이며, 피드백 내용이 작품에 반영되더라도 별도의 보상이나 권리를 주장할 수 없습니다.</p>
    </PolicySection>
  </PolicyPage>;
}
