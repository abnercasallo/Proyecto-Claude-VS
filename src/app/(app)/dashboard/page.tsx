import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { computeNetBalances } from "@/lib/balance";
import { formatCents } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";

export default async function DashboardPage() {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  // Get all groups
  const { data: memberships } = await supabase
    .from("group_members")
    .select("group_id, groups(id, name)")
    .eq("user_id", user.id);

  const groups = memberships?.map((m) => m.groups).filter(Boolean) ?? [];
  const groupIds = groups.map((g) => g!.id);

  // Compute global net balance
  let totalBalance = 0;

  if (groupIds.length > 0) {
    const [expensesRes, settlementsRes] = await Promise.all([
      supabase.from("expenses").select("id, paid_by, amount").in("group_id", groupIds),
      supabase.from("settlements").select("paid_by, paid_to, amount").in("group_id", groupIds),
    ]);

    const expenses = expensesRes.data ?? [];
    const settlements = settlementsRes.data ?? [];

    const expenseIds = expenses.map((e) => e.id);
    let splits: { expense_id: string; user_id: string; amount: number }[] = [];
    if (expenseIds.length > 0) {
      const { data } = await supabase
        .from("expense_splits")
        .select("expense_id, user_id, amount")
        .in("expense_id", expenseIds);
      splits = data ?? [];
    }

    const balances = computeNetBalances(expenses, splits, settlements);
    totalBalance = balances.get(user.id) ?? 0;
  }

  // Recent activity: last 8 expenses across all groups
  const recentExpenses =
    groupIds.length > 0
      ? (
          await supabase
            .from("expenses")
            .select("id, description, amount, date, group_id, paid_by, profiles(full_name), groups(name)")
            .in("group_id", groupIds)
            .order("created_at", { ascending: false })
            .limit(8)
        ).data ?? []
      : [];

  const name = profile?.full_name ?? "Hola";
  const firstName = name.split(" ")[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white px-4 pb-4 pt-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400">Bienvenido,</p>
            <h1 className="text-2xl font-bold text-gray-900">{firstName} 👋</h1>
          </div>
          <Avatar name={name} size="md" />
        </div>
      </header>

      <main className="space-y-4 p-4">
        {/* Balance total */}
        <div className={`rounded-2xl p-5 text-center ${totalBalance >= 0 ? "bg-emerald-50" : "bg-red-50"}`}>
          <p className="text-sm text-gray-500">
            {totalBalance === 0
              ? "Estás al día con todos"
              : totalBalance > 0
              ? "En total te deben"
              : "En total debes"}
          </p>
          {totalBalance !== 0 && (
            <p className={`mt-1 text-3xl font-bold ${totalBalance >= 0 ? "text-emerald-600" : "text-red-600"}`}>
              {formatCents(Math.abs(totalBalance))}
            </p>
          )}
        </div>

        {/* Grupos */}
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">
              Mis grupos
            </h2>
            <Link href="/groups" className="text-sm text-emerald-600 hover:underline">
              Ver todos
            </Link>
          </div>

          {groups.length === 0 ? (
            <Link
              href="/groups/new"
              className="block rounded-2xl bg-white p-4 text-center text-sm text-gray-400 shadow-sm hover:bg-gray-50"
            >
              + Crear primer grupo
            </Link>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {groups.slice(0, 6).map((g) => (
                <Link
                  key={g!.id}
                  href={`/groups/${g!.id}`}
                  className="flex flex-shrink-0 flex-col items-center gap-2 rounded-2xl bg-white p-4 shadow-sm active:bg-gray-50"
                >
                  <Avatar name={g!.name} size="sm" />
                  <span className="max-w-[72px] truncate text-xs font-medium text-gray-700">
                    {g!.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Actividad reciente */}
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            Actividad reciente
          </h2>
          {recentExpenses.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-400">Sin actividad todavía</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentExpenses.map((e) => {
                const paidBy = (e.profiles as { full_name: string } | null)?.full_name ?? "Alguien";
                const groupName = (e.groups as { name: string } | null)?.name ?? "";
                return (
                  <li key={e.id} className="flex items-center justify-between gap-3 py-3">
                    <Link href={`/groups/${e.group_id}`} className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">{e.description}</p>
                      <p className="truncate text-xs text-gray-400">
                        {groupName} · {paidBy} · {e.date}
                      </p>
                    </Link>
                    <span className="text-sm font-bold text-gray-900">
                      {formatCents(e.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
