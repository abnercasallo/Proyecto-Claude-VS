import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { computeNetBalances, simplifyDebts } from "@/lib/balance";
import { formatCents } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";
import { InviteForm } from "./invite-form";

export default async function GroupDetailPage({ params }: { params: { id: string } }) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [groupRes, membersRes, expensesRes, splitsRes, settlementsRes] = await Promise.all([
    supabase.from("groups").select("*").eq("id", params.id).single(),
    supabase
      .from("group_members")
      .select("user_id, profiles(id, full_name, email)")
      .eq("group_id", params.id),
    supabase
      .from("expenses")
      .select("id, description, amount, date, paid_by, profiles(full_name)")
      .eq("group_id", params.id)
      .order("date", { ascending: false }),
    supabase
      .from("expense_splits")
      .select("expense_id, user_id, amount")
      .in(
        "expense_id",
        // Will be filtered after we know expense IDs
        ["00000000-0000-0000-0000-000000000000"]
      ),
    supabase
      .from("settlements")
      .select("*")
      .eq("group_id", params.id)
      .order("date", { ascending: false }),
  ]);

  if (!groupRes.data) notFound();

  const group = groupRes.data;
  const members = membersRes.data ?? [];
  const expenses = expensesRes.data ?? [];
  const settlements = settlementsRes.data ?? [];

  // Re-fetch splits with actual expense IDs
  const expenseIds = expenses.map((e) => e.id);
  let splits: { expense_id: string; user_id: string; amount: number }[] = [];
  if (expenseIds.length > 0) {
    const { data } = await supabase
      .from("expense_splits")
      .select("expense_id, user_id, amount")
      .in("expense_id", expenseIds);
    splits = data ?? [];
  }

  const profileMap = Object.fromEntries(
    members.map((m) => [m.user_id, m.profiles as { id: string; full_name: string; email: string } | null])
  );

  const balances = computeNetBalances(expenses, splits, settlements);
  const debts = simplifyDebts(balances);
  const myBalance = balances.get(user.id) ?? 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white px-4 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Link href="/groups" className="text-gray-400 hover:text-gray-600">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
            </svg>
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="truncate text-xl font-bold text-gray-900">{group.name}</h1>
          </div>
          <Link
            href={`/groups/${params.id}/expenses/new`}
            className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            + Gasto
          </Link>
        </div>
      </header>

      <main className="space-y-4 p-4">
        {/* Mi balance */}
        <div className={`rounded-2xl p-5 text-center ${myBalance >= 0 ? "bg-emerald-50" : "bg-red-50"}`}>
          <p className="text-sm text-gray-500">
            {myBalance >= 0 ? "Te deben en total" : "Debes en total"}
          </p>
          <p className={`mt-1 text-3xl font-bold ${myBalance >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            {formatCents(Math.abs(myBalance))}
          </p>
        </div>

        {/* Deudas simplificadas */}
        {debts.length > 0 && (
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
              Liquidaciones sugeridas
            </h2>
            <ul className="space-y-2">
              {debts.map((d, i) => {
                const fromName = profileMap[d.from]?.full_name ?? "Alguien";
                const toName = profileMap[d.to]?.full_name ?? "Alguien";
                const isMe = d.from === user.id;
                return (
                  <li key={i} className="flex items-center justify-between gap-2">
                    <p className="text-sm text-gray-700">
                      <span className={isMe ? "font-semibold text-red-600" : "font-medium"}>{fromName}</span>
                      {" "}→{" "}
                      <span className={d.to === user.id ? "font-semibold text-emerald-600" : "font-medium"}>{toName}</span>
                    </p>
                    <span className={`text-sm font-semibold ${isMe ? "text-red-600" : "text-gray-700"}`}>
                      {formatCents(d.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
            {debts.some((d) => d.from === user.id) && (
              <Link
                href={`/groups/${params.id}/settle`}
                className="mt-4 block w-full rounded-xl bg-emerald-600 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Registrar pago
              </Link>
            )}
          </section>
        )}

        {/* Miembros */}
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            Miembros ({members.length})
          </h2>
          <ul className="space-y-3">
            {members.map((m) => {
              const profile = profileMap[m.user_id];
              const bal = balances.get(m.user_id) ?? 0;
              return (
                <li key={m.user_id} className="flex items-center gap-3">
                  <Avatar name={profile?.full_name ?? "?"} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {profile?.full_name ?? "Sin nombre"}
                      {m.user_id === user.id && (
                        <span className="ml-1 text-xs text-gray-400">(tú)</span>
                      )}
                    </p>
                  </div>
                  <span className={`text-sm font-semibold ${bal >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                    {bal === 0 ? (
                      <span className="text-gray-400">Sin deuda</span>
                    ) : (
                      `${bal > 0 ? "+" : ""}${formatCents(bal)}`
                    )}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Invitar */}
          <div className="mt-4 border-t border-gray-100 pt-4">
            <p className="mb-2 text-xs font-medium text-gray-500">Invitar por correo</p>
            <InviteForm groupId={params.id} />
          </div>
        </section>

        {/* Gastos */}
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
            Gastos ({expenses.length})
          </h2>
          {expenses.length === 0 ? (
            <p className="py-4 text-center text-sm text-gray-400">
              No hay gastos todavía.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {expenses.map((expense) => {
                const paidBy = (expense.profiles as { full_name: string } | null)?.full_name ?? "Alguien";
                const myShare = splits.find(
                  (s) => s.expense_id === expense.id && s.user_id === user.id
                )?.amount ?? 0;

                return (
                  <li key={expense.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {expense.description}
                      </p>
                      <p className="text-xs text-gray-400">
                        Pagó {paidBy} · {expense.date}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">
                        {formatCents(expense.amount)}
                      </p>
                      {myShare > 0 && (
                        <p className="text-xs text-gray-400">
                          tu parte: {formatCents(myShare)}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Liquidaciones */}
        {settlements.length > 0 && (
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
              Pagos registrados
            </h2>
            <ul className="divide-y divide-gray-100">
              {settlements.map((s) => {
                const fromName = profileMap[s.paid_by]?.full_name ?? "Alguien";
                const toName = profileMap[s.paid_to]?.full_name ?? "Alguien";
                return (
                  <li key={s.id} className="flex items-center justify-between gap-2 py-3">
                    <div>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">{fromName}</span> pagó a{" "}
                        <span className="font-medium">{toName}</span>
                      </p>
                      <p className="text-xs text-gray-400">{s.date}</p>
                    </div>
                    <span className="text-sm font-semibold text-emerald-600">
                      {formatCents(s.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
