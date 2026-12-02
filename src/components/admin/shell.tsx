"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavItem } from "./nav-item";
export function AdminNav() {
  const pathname = usePathname();
  const items = [["works", "작품"], ["episodes", "회차"], ["feedback", "독자 피드백"], ["comments", "댓글"], ["members", "회원"], ["mail", "메일 이력"], ["accounts", "관리자"], ["author", "작가 프로필"]];
  return <aside className="border-b border-rule bg-paper-2 px-3 py-5 lg:min-h-screen lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0">
    <Link href="/admin/works" className="nova-item flex min-h-11 items-center px-3 text-ink">Nova 관리</Link>
    <nav aria-label="관리자 메뉴" className="mt-5 grid grid-cols-2 gap-1 lg:grid-cols-1">{items.map(([slug, label]) => <NavItem key={slug} href={`/admin/${slug}`} active={pathname.startsWith(`/admin/${slug}`)}>{label}</NavItem>)}</nav>
    <Link href="/" className="nova-label mt-6 flex min-h-11 items-center px-3 text-ink-2">독자 화면으로</Link>
  </aside>;
}
