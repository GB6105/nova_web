import "server-only";
import { createClient } from "./supabase/server";
import { getViewer } from "./viewer";

// 마이페이지가 읽는 내 정보. 실명 정보 원칙: 서비스 닉네임·가입일만 쓰고 카카오 프로필(user_metadata)은 읽지 않는다.
export type MypageViewer =
  | { kind: "guest" }
  | { kind: "incomplete" }
  | { kind: "member"; userId: string; nickname: string; joinedAt: string; nicknameChangedAt: string | null; marketing: boolean };

export async function loadMypageViewer(): Promise<MypageViewer> {
  const viewer = await getViewer();
  if (!viewer.userId) return { kind: "guest" };
  if (viewer.nickname === null) return { kind: "incomplete" };

  const supabase = await createClient();
  const [profileRes, consentRes] = await Promise.all([
    supabase.from("profiles").select("nickname, created_at, nickname_changed_at").eq("id", viewer.userId).maybeSingle(),
    // 현재 동의 상태: 가장 최근 marketing_email 행(없으면 동의 안 함)
    supabase.from("marketing_consent_current").select("agreed").eq("user_id", viewer.userId).maybeSingle(),
  ]);
  if (profileRes.error) throw profileRes.error;
  if (consentRes.error) throw consentRes.error;
  const profile = profileRes.data;
  if (!profile) return { kind: "incomplete" };
  return {
    kind: "member",
    userId: viewer.userId,
    nickname: profile.nickname,
    joinedAt: profile.created_at,
    nicknameChangedAt: profile.nickname_changed_at,
    marketing: consentRes.data?.agreed === true,
  };
}
