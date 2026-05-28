"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createServerClient } from "@/lib/supabase/server";
import { GroupSchema, InviteSchema } from "@/lib/validations/group";
import type { ActionState } from "@/types/actions";

export type { ActionState };

export async function createGroup(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = GroupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: group, error } = await supabase
    .from("groups")
    .insert({ name: parsed.data.name, created_by: user.id })
    .select()
    .single();

  if (error || !group) {
    return { formError: "Error al crear el grupo" };
  }

  await supabase
    .from("group_members")
    .insert({ group_id: group.id, user_id: user.id });

  redirect(`/groups/${group.id}`);
}

export async function inviteMember(
  groupId: string,
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = InviteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const supabase = createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", parsed.data.email)
    .single();

  if (!profile) {
    return { formError: "No se encontró un usuario con ese correo" };
  }

  const { error } = await supabase
    .from("group_members")
    .insert({ group_id: groupId, user_id: profile.id });

  if (error) {
    if (error.code === "23505") {
      return { formError: "Ese usuario ya es miembro del grupo" };
    }
    return { formError: "Error al invitar al usuario" };
  }

  revalidatePath(`/groups/${groupId}`);
  return {};
}
