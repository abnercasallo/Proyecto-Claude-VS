import { z } from "zod";

export const SettlementSchema = z.object({
  paid_to: z.string().uuid("Selecciona a quién le pagas"),
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Monto inválido (ej: 25.50)"),
  note: z.string().max(200).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
});

export type SettlementInput = z.infer<typeof SettlementSchema>;
