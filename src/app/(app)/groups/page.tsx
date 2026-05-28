import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/avatar";

export default async function GroupsPage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: memberships } = await supabase
    .from("group_members")
    .select("group_id, groups(id, name, created_at)")
    .eq("user_id", user.id)
    .order("joined_at", { ascending: false });

  const groups = memberships?.map((m) => m.groups).filter(Boolean) ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Grupos</h1>
          <Link
            href="/groups/new"
            className="flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <span className="text-lg leading-none">+</span> Nuevo
          </Link>
        </div>
      </header>

      <main className="p-4">
        {groups.length === 0 ? (
          <div className="mt-16 text-center">
            <p className="text-gray-400">No perteneces a ningún grupo todavía.</p>
            <Link
              href="/groups/new"
              className="mt-4 inline-block rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Crear primer grupo
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {groups.map((group) => (
              <li key={group!.id}>
                <Link
                  href={`/groups/${group!.id}`}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm active:bg-gray-50"
                >
                  <Avatar name={group!.name} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-semibold text-gray-900">{group!.name}</p>
                  </div>
                  <svg className="h-5 w-5 flex-shrink-0 text-gray-300" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
