"use server";

import { revalidatePath } from "next/cache";
import { validaAnotacao } from "@/lib/anotacoes";
import { hoje, mostraSemana, semanaDe } from "@/lib/datas";
import { nomeRepetido, validaMateria } from "@/lib/materias";
import { AVISO_DE_FALHA, type Resposta } from "@/lib/resposta";
import { apagaAnotacao, salvaAnotacao } from "@/lib/servidor/anotacoes";
import { tenta } from "@/lib/servidor/banco";
import { apagaMateria, salvaMateria } from "@/lib/servidor/materias";

const SEM_MATERIA: Resposta = { situacao: "inexistente", mensagem: "Esta matéria não existe mais." };
const SEM_ANOTACAO: Resposta = { situacao: "inexistente", mensagem: "Esta anotação não existe mais." };

function campo(dados: FormData, nome: string): string {
  const valor = dados.get(nome);
  return typeof valor === "string" ? valor : "";
}

/** O número do que se quer mudar. Um que não seja número vira 0, que nunca existe. */
function numero(dados: FormData): number {
  const id = campo(dados, "id");
  return /^\d{1,15}$/.test(id) ? Number(id) : 0;
}
const numeroSeHouver = (dados: FormData) => (dados.has("id") ? numero(dados) : undefined);

/** Faz a mudança e pede a tela nova. Se o arquivo de dados falhar, avisa e deixa a tela como está. */
function responde(mudanca: () => Resposta): Resposta {
  const resposta = tenta(mudanca);
  if (!resposta) return { situacao: "falha", mensagem: AVISO_DE_FALHA };
  revalidatePath("/", "layout");
  return resposta;
}

export async function salvarMateria(dados: FormData): Promise<Resposta> {
  const validada = validaMateria({ nome: campo(dados, "nome"), meta: campo(dados, "meta") });
  if ("erros" in validada) return { situacao: "invalido", erros: validada.erros };
  return responde(() => {
    const resultado = salvaMateria(numeroSeHouver(dados), validada.materia);
    if (resultado === "inexistente") return SEM_MATERIA;
    if (resultado === "salva") return { situacao: "salvo", mensagem: "Matéria salva." };
    return { situacao: "invalido", erros: { nome: nomeRepetido(resultado.repetida) } };
  });
}

export async function apagarMateria(dados: FormData): Promise<Resposta> {
  return responde(() => {
    const resultado = apagaMateria(numero(dados));
    if (resultado === "inexistente") return SEM_MATERIA;
    if (resultado === "apagada") return { situacao: "salvo", mensagem: "Matéria apagada." };
    const quantas = resultado.anotacoes === 1 ? "1 anotação" : `${resultado.anotacoes} anotações`;
    return {
      situacao: "recusado",
      mensagem: `“${resultado.nome}” não foi apagada porque tem ${quantas}. Para apagar a matéria, apague antes o que foi anotado nela.`,
    };
  });
}

export async function salvarAnotacao(dados: FormData): Promise<Resposta> {
  const campos = { materia: campo(dados, "materia"), minutos: campo(dados, "minutos"), dia: campo(dados, "dia") };
  const validada = validaAnotacao(campos, hoje());
  if ("erros" in validada) return { situacao: "invalido", erros: validada.erros };
  return responde(() => {
    const resultado = salvaAnotacao(numeroSeHouver(dados), validada.anotacao);
    if (resultado === "inexistente") return SEM_ANOTACAO;
    if (resultado === "sem materia") {
      return { situacao: "invalido", erros: { materia: "Essa matéria não existe mais. Escolha outra." } };
    }
    return { situacao: "salvo", mensagem: `Anotação salva na semana de ${mostraSemana(semanaDe(validada.anotacao.dia))}.` };
  });
}

export async function apagarAnotacao(dados: FormData): Promise<Resposta> {
  return responde(() =>
    apagaAnotacao(numero(dados)) === "apagada" ? { situacao: "salvo", mensagem: "Anotação apagada." } : SEM_ANOTACAO,
  );
}
