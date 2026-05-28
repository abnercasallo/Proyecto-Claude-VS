"use client";

import { useFormState } from "react-dom";
import { signUp, type ActionState } from "@/actions/auth";
import { SubmitButton } from "@/components/forms/submit-button";

const initial: ActionState = {};

export function SignupForm() {
  const [state, action] = useFormState(signUp, initial);

  return (
    <form action={action} className="space-y-4">
      {state.formError && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
          {state.formError}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
          Nombre completo
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Abner Casallo"
        />
        {state.errors?.fullName && (
          <p className="text-xs text-red-500">{state.errors.fullName[0]}</p>
        )}
      </div>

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
          autoComplete="new-password"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Mínimo 8 caracteres"
        />
        {state.errors?.password && (
          <p className="text-xs text-red-500">{state.errors.password[0]}</p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
          Confirmar contraseña
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="••••••••"
        />
        {state.errors?.confirmPassword && (
          <p className="text-xs text-red-500">{state.errors.confirmPassword[0]}</p>
        )}
      </div>

      <SubmitButton label="Crear cuenta" loadingLabel="Creando cuenta..." />
    </form>
  );
}
