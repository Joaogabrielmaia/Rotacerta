import { z } from "zod";
import { STATUS_PEDIDO } from "../domain/status.js";
import { ValidationError } from "../errors.js";

export const clienteSchema = z.object({
  nome: z.string().trim().min(2, "nome deve ter ao menos 2 caracteres"),
  email: z.string().trim().email("e-mail inválido"),
  cidade: z.string().trim().min(2, "cidade obrigatória"),
});

export const entregadorSchema = z.object({
  nome: z.string().trim().min(2, "nome deve ter ao menos 2 caracteres"),
  veiculo: z.enum(["MOTO", "CARRO", "VAN"]),
  capacidadeKg: z.number().positive().max(2000).optional(),
});

export const pedidoSchema = z.object({
  clienteId: z.string().min(1, "clienteId obrigatório"),
  descricao: z.string().trim().min(3, "descrição muito curta").max(200),
  pesoKg: z.number().positive("peso deve ser positivo").max(2000),
  distanciaKm: z.number().positive("distância deve ser positiva").max(1000),
  prioridade: z.enum(["NORMAL", "EXPRESSA"]).optional(),
});

export const atribuicaoSchema = z.object({ entregadorId: z.string().min(1) });

export const cancelamentoSchema = z.object({ motivo: z.string().trim().min(3, "informe o motivo") });

export const ativoSchema = z.object({ ativo: z.boolean() });

export const filtroPedidoSchema = z.object({
  status: z.enum(STATUS_PEDIDO).optional(),
  clienteId: z.string().optional(),
  entregadorId: z.string().optional(),
});

export function validar<T>(schema: z.ZodType<T>, dados: unknown): T {
  const resultado = schema.safeParse(dados);
  if (!resultado.success) {
    const detalhes = resultado.error.issues.map((i) => `${i.path.join(".") || "corpo"}: ${i.message}`);
    throw new ValidationError("dados inválidos", detalhes);
  }
  return resultado.data;
}
