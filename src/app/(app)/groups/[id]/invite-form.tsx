"use client";

import { useFormState } from "react-dom";
import { inviteMember, type ActionState } from "@/actions/groups";
import { SubmitButton } from "@/components/forms/submit-button";

const initial: ActionState = {};

export function InviteForm({ groupId }: { groupId: string }) {
  const inviteWithId = inviteMember.bind(null, groupId);
  const [state, action] = useFormState(inviteWithId, initial);

  return (
    <form action={action} className="space-y-2">
      {state.formError && (
        <p className="text-xs text-red-500">{state.formError}</p>
      )}
      <div className="flex gap-2">
        <input
          name="email"
          type="email"
          required
          placeholder="correo@ejemplo.com"
          className="flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
        <SubmitButton
          label="Invitar"
          loadingLabel="..."
          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        />
      </div>
      {state.errors?.email && (
        <p className="text-xs text-red-500">{state.errors.email[0]}</p>
      )}
    </form>
  );
}
