"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { createExpense, type ActionState } from "@/actions/expenses";
import { SubmitButton } from "@/components/forms/submit-button";

interface Member {
  id: string;
  name: string;
}

interface Props {
  groupId: string;
  members: Member[];
  today: string;
  currentUserId: string;
}

const initial: ActionState = {};

export function NewExpenseForm({ groupId, members, today, currentUserId }: Props) {
  const createExpenseForGroup = createExpense.bind(null, groupId);
  const [state, action] = useFormState(createExpenseForGroup, initial);
  const [splitType, setSplitType] = useState<"equal" | "custom">("equal");

  return (
    <form action={action} className="space-y-5">
      {state.formError && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
          {state.formError}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Descripción
        </label>
        <input
          id="description"
          name="description"
          type="text"
          required
          autoFocus
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Ej: Cena, taxi, hotel..."
        />
        {state.errors?.description && (
          <p className="text-xs text-red-500">{state.errors.description[0]}</p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
          Monto total (S/)
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="0.00"
        />
        {state.errors?.amount && (
          <p className="text-xs text-red-500">{state.errors.amount[0]}</p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="date" className="block text-sm font-medium text-gray-700">
          Fecha
        </label>
        <input
          id="date"
          name="date"
          type="date"
          defaultValue={today}
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="paid_by" className="block text-sm font-medium text-gray-700">
          ¿Quién pagó?
        </label>
        <select
          id="paid_by"
          name="paid_by"
          defaultValue={currentUserId}
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}{m.id === currentUserId ? " (tú)" : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Split type */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700">División</p>
        <div className="flex gap-3">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="split_type"
              value="equal"
              checked={splitType === "equal"}
              onChange={() => setSplitType("equal")}
              className="text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm text-gray-700">Partes iguales</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="split_type"
              value="custom"
              checked={splitType === "custom"}
              onChange={() => setSplitType("custom")}
              className="text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-sm text-gray-700">Personalizado</span>
          </label>
        </div>
      </div>

      {/* Custom split inputs */}
      {splitType === "custom" && (
        <div className="space-y-3 rounded-2xl bg-gray-50 p-4">
          <p className="text-xs font-medium text-gray-500">Monto por persona (S/)</p>
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-3">
              <span className="flex-1 truncate text-sm text-gray-700">{m.name}</span>
              <input
                name={`split_${m.id}`}
                type="number"
                min="0"
                step="0.01"
                defaultValue="0"
                className="w-24 rounded-xl border border-gray-300 px-3 py-2 text-right text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
            </div>
          ))}
        </div>
      )}

      <SubmitButton label="Guardar gasto" loadingLabel="Guardando..." />
    </form>
  );
}
