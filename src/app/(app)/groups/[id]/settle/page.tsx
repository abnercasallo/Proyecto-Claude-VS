import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { computeNetBalances, simplifyDebts } from "@/lib/balance";
import { formatCents } from "@/lib/format";
import { SettleForm } from "./settle-form";

export default async function SettlePage({ params }: { params: { id: string } }) {
  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: group } = await supabase
    .from("groups")
    .select("name")
    .eq("id", params.id)
    .single();

  if (!group) notFound();

  const [membersRes, expensesRes, settlementsRes] = await Promise.all([
    supabase.from("group_members").select("user_id, profiles(id, full_name)").eq("group_id", params.id),
    supabase.from("expenses").select("id, amount, paid_by").eq("group_id", params.id),
    supabase.from("settlements").select("paid_by, paid_to, amount").eq("group_id", params.id),
  ]);

  const expenses = expensesRes.data ?? [];
  const settlements = settlementsRes.data ?? [];
  const members = membersRes.data ?? [];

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
  const debts = simplifyDebts(balances);
  const myDebts = debts.filter((d) => d.from === user.id);

  const profileMap = Object.fromEntries(
    members.map((m) => [m.user_id, (m.profiles as { full_name: string } | null)?.full_name ?? "?"])
  );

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
          <h1 className="text-xl font-bold text-gray-900">Registrar pago</h1>
        </div>
      </header>

      <main className="space-y-4 p-4">
        {myDebts.length > 0 && (
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-3 text-sm font-semibold text-gray-500">Mis deudas pendientes</p>
            <ul className="space-y-2">
              {myDebts.map((d, i) => (
                <li key={i} className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    → <span className="font-medium">{profileMap[d.to]}</span>
                  </span>
                  <span className="font-semibold text-red-600">{formatCents(d.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <SettleForm
          groupId={params.id}
          members={members
            .filter((m) => m.user_id !== user.id)
            .map((m) => ({
              id: m.user_id,
              name: profileMap[m.user_id] ?? "?",
            }))}
          today={today}
          myDebts={myDebts.map((d) => ({
            toId: d.to,
            amount: d.amount,
          }))}
        />
      </main>
    </div>
  );
}
