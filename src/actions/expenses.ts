"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { ExpenseSchema } from "@/lib/validations/expense";
import { parseToCents } from "@/lib/format";
import type { ActionState } from "@/types/actions";

export type { ActionState };

export async function createExpense(
  groupId: string,
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = Object.fromEntries(formData);
  const parsed = ExpenseSchema.safeParse(raw);

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const totalCents = parseToCents(parsed.data.amount);

  // Get group members
  const { data: members } = await supabase
    .from("group_members")
    .select("user_id")
    .eq("group_id", groupId);

  if (!members || members.length === 0) {
    return { formError: "No se encontraron miembros en el grupo" };
  }

  // Insert expense
  const { data: expense, error: expenseError } = await supabase
    .from("expenses")
    .insert({
      group_id: groupId,
      paid_by: parsed.data.paid_by,
      description: parsed.data.description,
      amount: totalCents,
      date: parsed.data.date,
    })
    .select()
    .single();

  if (expenseError || !expense) {
    return { formError: "Error al guardar el gasto" };
  }

  // Compute splits
  let splits: { expense_id: string; user_id: string; amount: number }[];

  if (parsed.data.split_type === "equal") {
    const n = members.length;
    const base = Math.floor(totalCents / n);
    const remainder = totalCents % n;

    splits = members.map((m, i) => ({
      expense_id: expense.id,
      user_id: m.user_id,
      amount: i === 0 ? base + remainder : base,
    }));
  } else {
    // Custom split: read individual amounts from formData
    splits = members.map((m) => {
      const raw = formData.get(`split_${m.user_id}`) as string;
      return {
        expense_id: expense.id,
        user_id: m.user_id,
        amount: parseToCents(raw || "0"),
      };
    });

    const splitTotal = splits.reduce((sum, s) => sum + s.amount, 0);
    if (splitTotal !== totalCents) {
      // Rollback expense and return error
      await supabase.from("expenses").delete().eq("id", expense.id);
      return { formError: `La suma de los montos (${(splitTotal / 100).toFixed(2)}) no coincide con el total (${parsed.data.amount})` };
    }
  }

  const { error: splitsError } = await supabase
    .from("expense_splits")
    .insert(splits);

  if (splitsError) {
    await supabase.from("expenses").delete().eq("id", expense.id);
    return { formError: "Error al guardar la división del gasto" };
  }

  revalidatePath(`/groups/${groupId}`);
  redirect(`/groups/${groupId}`);
}
