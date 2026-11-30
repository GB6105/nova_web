# nova_web (Next.js)

Next.js 16(App Router, Cache Components) + `@supabase/ssr`. Next.js API는 `node_modules/next/dist/docs/`의 설치 버전 문서를 기준으로 쓴다.

## 로컬 실행
1. `../nova_server`에서 `supabase start`
2. `.env.example`을 `.env.local`로 복사하고 `supabase status`의 `API_URL`·`PUBLISHABLE_KEY`를 넣는다
3. `npm install` → `npm run dev` → http://localhost:3000

## 검증
| 항목 | 명령 |
|---|---|
| 타입 | `npx tsc --noEmit` |
| 린트 | `npm run lint` |
| 빌드 | `npm run build` |

## 구조
| 경로 | 역할 |
|---|---|
| `src/proxy.ts`, `src/lib/supabase/proxy.ts` | 요청마다 Supabase 세션 갱신 |
| `src/lib/supabase/server.ts` · `client.ts` | 서버·브라우저용 Supabase 클라이언트 |
| `src/app/auth/callback` | 카카오 로그인 콜백(PKCE 코드 교환) → 가입 전이면 `/onboarding` |
| `src/app/onboarding` | 가입 직후 화면(`complete_onboarding`) |
| `src/app/works/[slug]/episodes/[number]` | 회차 열람, 회차 끝 3상태(다음화/피드백/게이트) |
| `src/lib/paths.ts` | 경로 생성, `next` 파라미터 검증(같은 사이트 경로만) |
