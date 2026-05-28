import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { NewExpenseForm } from "./new-expense-form";

export default async function NewExpensePage({ params }: { params: { id: string } }) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: members } = await supabase
    .from("group_members")
    .select("user_id, profiles(id, full_name)")
    .eq("group_id", params.id);

  const { data: group } = await supabase
    .from("groups")
    .select("name")
    .eq("id", params.id)
    .single();

  if (!group) notFound();

  const memberList = (members ?? []).map((m) => ({
    id: m.user_id,
    name: (m.profiles as { full_name: string } | null)?.full_name ?? "Sin nombre",
  }));

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href={`/groups/${params.id}`} className="text-gray-400 hover:text-gray-600">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Agregar gasto</h1>
            <p className="text-xs text-gray-400">{group.name}</p>
          </div>
        </div>
      </header>
      <main className="p-4">
        <NewExpenseForm groupId={params.id} members={memberList} today={today} currentUserId={user.id} />
      </main>
    </div>
  );
}
