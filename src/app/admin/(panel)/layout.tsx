import { AdminNav } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/admin";
export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="min-h-screen lg:flex"><AdminNav /><main id="main" className="flex min-w-0 flex-1 flex-col gap-6 p-5 lg:p-8">{children}</main></div>;
}
