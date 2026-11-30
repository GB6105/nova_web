import "server-only";
import { cache } from "react";
import { createClient } from "./supabase/server";

// 현재 사용자. 실명 정보 원칙: 카카오 프로필(user_metadata)은 읽지 않고 서비스 닉네임만 쓴다.
export type Viewer = {
  userId: string | null; // 로그인 여부
  nickname: string | null; // 가입 완료(profiles 행) 여부
};

// 로그인한 사용자 id만 빠르게 확인한다(프로필 조회 없음). 같은 요청 안에서는 한 번만 검사한다.
export const getUserId = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
});

// 한 요청 안에서 헤더·본문이 같은 결과를 쓰도록 React cache로 묶는다.
export const getViewer = cache(async (): Promise<Viewer> => {
  const userId = await getUserId();
  if (!userId) return { userId: null, nickname: null };
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;

  return { userId, nickname: profile?.nickname ?? null };
});
