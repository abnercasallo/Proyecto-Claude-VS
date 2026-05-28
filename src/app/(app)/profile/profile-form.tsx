"use client";

import { useFormState } from "react-dom";
import { updateProfile, type ActionState } from "@/actions/profile";
import { SubmitButton } from "@/components/forms/submit-button";

const initial: ActionState = {};

export function ProfileForm({ currentName }: { currentName: string }) {
  const [state, action] = useFormState(updateProfile, initial);

  return (
    <form action={action} className="space-y-3">
      {state.formError && (
        <p className="text-xs text-red-500">{state.formError}</p>
      )}
      {!state.formError && !state.errors && state !== initial && (
        <p className="text-xs text-emerald-600">Nombre actualizado.</p>
      )}
      <div className="flex gap-2">
        <input
          name="full_name"
          type="text"
          defaultValue={currentName}
          required
          className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Tu nombre completo"
        />
        <SubmitButton
          label="Guardar"
          loadingLabel="..."
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        />
      </div>
      {state.errors?.full_name && (
        <p className="text-xs text-red-500">{state.errors.full_name[0]}</p>
      )}
    </form>
  );
}
