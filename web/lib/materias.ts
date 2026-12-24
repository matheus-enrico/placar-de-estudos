import { type Erros, inteiro } from "./resposta";

export type Materia = { id: number; nome: string; meta: number };
export type DadosDaMateria = Omit<Materia, "id">;

const LETRAS = 60;
const META_MAXIMA = 10080; // os minutos de uma semana

const semSobras = (nome: string) => nome.normalize("NFC").replace(/[\s\p{Cc}]+/gu, " ").trim();

/** Dois nomes com a mesma chave são o mesmo nome: não conta maiúscula, acento nem espaço sobrando. */
export const chaveDoNome = (nome: string) => semSobras(nome).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function erroDoNome(nome: string): string | undefined {
  if (!/[\p{L}\p{N}\p{P}\p{S}]/u.test(nome)) return "Escreva o nome da matéria.";
  const letras = [...nome].length;
  return letras > LETRAS ? `Use até ${LETRAS} letras no nome. Este tem ${letras}.` : undefined;
}

export const nomeRepetido = (nome: string) => `Já existe a matéria “${nome}”. Use outro nome.`;

export function validaMateria(campos: { nome: string; meta: string }): { materia: DadosDaMateria } | { erros: Erros } {
  const nome = semSobras(campos.nome);
  const erro = erroDoNome(nome);
  const meta = inteiro(campos.meta, META_MAXIMA);
  if (meta !== undefined && !erro) return { materia: { nome, meta } };

  const erros: Erros = {};
  if (erro) erros.nome = erro;
  if (meta === undefined) erros.meta = `Escreva a meta com um número inteiro de 1 a ${META_MAXIMA}.`;
  return { erros };
}
