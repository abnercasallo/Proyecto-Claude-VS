"use client";

import { useFormState } from "react-dom";
import { logIn, type ActionState } from "@/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";

const initial: ActionState = {};

export function LoginForm() {
  const [state, action] = useFormState(logIn, initial);

  return (
    <form action={action} className="space-y-4">
      {state.formError && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
          {state.formError}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Correo electrónico
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="tu@correo.com"
        />
        {state.errors?.email && (
          <p className="text-xs text-red-500">{state.errors.email[0]}</p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          Contraseña
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="••••••••"
        />
        {state.errors?.password && (
          <p className="text-xs text-red-500">{state.errors.password[0]}</p>
        )}
      </div>

      <SubmitButton label="Iniciar sesión" loadingLabel="Iniciando..." />
    </form>
  );
}
