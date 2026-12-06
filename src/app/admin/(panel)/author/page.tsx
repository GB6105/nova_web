import { requireAdmin } from "@/lib/admin";
import { PageHeader } from "@/components/admin/page-header";
import { AdminForm } from "@/components/admin/form";
import { TextField } from "@/components/ui/text-field";
import { TextArea } from "@/components/ui/text-area";
import { Notice } from "@/components/ui/notice";
export default async function Page() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("author_profile").select("pen_name,bio").eq("id", true).single();
  if (error) throw new Error("작가 프로필을 불러오지 못했어요.");
  return <><PageHeader title="작가 프로필" description="독자에게 보이는 필명과 소개예요." /><div className="max-w-160"><Notice>여기에 적은 필명과 소개가 홈과 작품 상세에 보여요.</Notice></div><AdminForm kind="author"><TextField name="pen_name" label="필명" defaultValue={data.pen_name} required maxLength={20} help="최대 20자" /><div className="flex flex-col gap-(--space-xs)"><label htmlFor="author-bio" className="nova-label">한 줄 소개</label><TextArea id="author-bio" aria-label="한 줄 소개" name="bio" defaultValue={data.bio} maxLength={80} help="최대 80자" /></div></AdminForm></>;
}
