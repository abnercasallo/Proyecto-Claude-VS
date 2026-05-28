import { z } from "zod";

export const ExpenseSchema = z.object({
  description: z
    .string()
    .min(1, "La descripción es requerida")
    .max(100, "Máximo 100 caracteres"),
  amount: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, "Monto inválido (ej: 25.50)"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha inválida"),
  paid_by: z.string().uuid("Selecciona quién pagó"),
  split_type: z.enum(["equal", "custom"]),
});

export type ExpenseInput = z.infer<typeof ExpenseSchema>;
