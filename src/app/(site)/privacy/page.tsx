import type { Metadata } from "next";
import { PolicyPage, PolicySection } from "@/components/policy-page";
import { PRIVACY_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "개인정보처리방침" };

export default function PrivacyPage() {
  return <PolicyPage title="개인정보처리방침" version={PRIVACY_VERSION} noticeKind="처리방침">
    <PolicySection title="운영 원칙">
      <ul className="list-disc space-y-(--space-xs) pl-(--space-lg)">
        <li>이름·카카오 닉네임·프로필 사진 같은 실명 정보는 저장하거나 표시하지 않습니다. 카카오 로그인 시 전달되는 프로필 값은 저장 즉시 삭제합니다.</li>
        <li>서비스 안의 모든 공개 영역에는 회원이 정한 서비스 닉네임만 표시합니다.</li>
        <li>광고성 정보 이메일 수신은 선택 사항이며, 동의하지 않아도 모든 회차를 읽을 수 있습니다.</li>
        <li>탈퇴하면 개인정보를 지체 없이 파기합니다.</li>
      </ul>
    </PolicySection>
  </PolicyPage>;
}
