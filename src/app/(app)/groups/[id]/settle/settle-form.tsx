"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { createSettlement, type ActionState } from "@/actions/settlements";
import { SubmitButton } from "@/components/forms/submit-button";

interface Member { id: string; name: string }
interface MyDebt { toId: string; amount: number }

interface Props {
  groupId: string;
  members: Member[];
  today: string;
  myDebts: MyDebt[];
}

const initial: ActionState = {};

export function SettleForm({ groupId, members, today, myDebts }: Props) {
  const createSettlementForGroup = createSettlement.bind(null, groupId);
  const [state, action] = useFormState(createSettlementForGroup, initial);
  const [selectedTo, setSelectedTo] = useState(members[0]?.id ?? "");

  const suggestedAmount = myDebts.find((d) => d.toId === selectedTo)?.amount;

  return (
    <form action={action} className="space-y-5 rounded-2xl bg-white p-4 shadow-sm">
      {state.formError && (
        <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
          {state.formError}
        </p>
      )}

      <div className="space-y-1">
        <label htmlFor="paid_to" className="block text-sm font-medium text-gray-700">
          Pagar a
        </label>
        <select
          id="paid_to"
          name="paid_to"
          value={selectedTo}
          onChange={(e) => setSelectedTo(e.target.value)}
          required
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        {state.errors?.paid_to && (
          <p className="text-xs text-red-500">{state.errors.paid_to[0]}</p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
          Monto (S/)
        </label>
        <input
          id="amount"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          required
          defaultValue={suggestedAmount ? (suggestedAmount / 100).toFixed(2) : ""}
          key={selectedTo}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="0.00"
        />
        {suggestedAmount && (
          <p className="text-xs text-gray-400">
            Deuda sugerida: S/ {(suggestedAmount / 100).toFixed(2)}
          </p>
        )}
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
        <label htmlFor="note" className="block text-sm font-medium text-gray-700">
          Nota (opcional)
        </label>
        <input
          id="note"
          name="note"
          type="text"
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          placeholder="Ej: Transferencia BCP"
        />
      </div>

      <SubmitButton label="Registrar pago" loadingLabel="Guardando..." />
    </form>
  );
}
