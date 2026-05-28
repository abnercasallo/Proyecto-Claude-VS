import { z } from "zod";

export const GroupSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(80, "Máximo 80 caracteres"),
});

export const InviteSchema = z.object({
  email: z.string().email("Correo inválido"),
});

export type GroupInput = z.infer<typeof GroupSchema>;
export type InviteInput = z.infer<typeof InviteSchema>;
