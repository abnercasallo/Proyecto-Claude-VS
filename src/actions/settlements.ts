"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { SettlementSchema } from "@/lib/validations/settlement";
import { parseToCents } from "@/lib/format";
import type { ActionState } from "@/types/actions";

export type { ActionState };

export async function createSettlement(
  groupId: string,
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const raw = Object.fromEntries(formData);
  const parsed = SettlementSchema.safeParse(raw);

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("settlements").insert({
    group_id: groupId,
    paid_by: user.id,
    paid_to: parsed.data.paid_to,
    amount: parseToCents(parsed.data.amount),
    note: parsed.data.note ?? null,
    date: parsed.data.date,
  });

  if (error) {
    return { formError: "Error al registrar el pago" };
  }

  revalidatePath(`/groups/${groupId}`);
  redirect(`/groups/${groupId}`);
}
