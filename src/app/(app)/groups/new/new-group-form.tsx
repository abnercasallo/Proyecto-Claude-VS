"use client";

import { useFormState } from "react-dom";
import { createGroup, type ActionState } from "@/actions/groups";
import { SubmitButton } from "@/components/forms/submit-button";

// useFormState needs a function that matches (state, formData) => state
// createGroup already has that signature
const initial: ActionState = {};

export function NewGroupForm() {
  const [state, action] = useFormState(createGroup, initial);

  return (
    <form action={action} className="space-y-4">
      {state.formError && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
          {state.formError}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          Nombre del grupo
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          autoFocus
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Ej: Viaje a Cusco"
        />
        {state.errors?.name && (
          <p className="text-xs text-red-500">{state.errors.name[0]}</p>
        )}
      </div>

      <SubmitButton label="Crear grupo" loadingLabel="Creando..." />
    </form>
  );
}
