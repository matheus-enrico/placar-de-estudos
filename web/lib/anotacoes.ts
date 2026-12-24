import { existe, mostraDia } from "./datas";
import { type Erros, inteiro } from "./resposta";

export type DadosDaAnotacao = { materiaId: number; minutos: number; dia: string };
export type Anotacao = DadosDaAnotacao & { id: number; materia: string };

const MINUTOS_MAXIMOS = 1440; // os minutos de um dia

function erroDoDia(dia: string, hoje: string): string | undefined {
  if (!existe(dia)) return "Escolha um dia que existe.";
  return dia > hoje ? `O dia não pode ser depois de hoje, ${mostraDia(hoje)}.` : undefined;
}

export function validaAnotacao(
  campos: { materia: string; minutos: string; dia: string },
  hoje: string,
): { anotacao: DadosDaAnotacao } | { erros: Erros } {
  const materiaId = inteiro(campos.materia, Number.MAX_SAFE_INTEGER);
  const minutos = inteiro(campos.minutos, MINUTOS_MAXIMOS);
  const erro = erroDoDia(campos.dia, hoje);
  if (materiaId !== undefined && minutos !== undefined && !erro) {
    return { anotacao: { materiaId, minutos, dia: campos.dia } };
  }

  const erros: Erros = {};
  if (materiaId === undefined) erros.materia = "Escolha a matéria.";
  if (minutos === undefined) erros.minutos = `Escreva os minutos com um número inteiro de 1 a ${MINUTOS_MAXIMOS}.`;
  if (erro) erros.dia = erro;
  return { erros };
}
