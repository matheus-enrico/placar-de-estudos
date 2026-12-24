export type Erros = Partial<Record<string, string>>;

/** O que a tela recebe de volta de cada envio. */
export type Resposta =
  | { situacao: "salvo" | "inexistente" | "recusado" | "falha"; mensagem: string }
  | { situacao: "invalido"; erros: Erros };

export type Acao = (dados: FormData) => Promise<Resposta>;

export const AVISO_DE_FALHA =
  "Não consegui ler ou gravar os seus dados. Nada foi salvo agora. " +
  "Veja se o disco tem espaço e se nenhum outro programa está usando o arquivo de dados, e tente de novo.";

/** O número inteiro escrito no campo, ou nada se não for um que caiba no limite. */
export function inteiro(texto: string, maximo: number): number | undefined {
  if (!/^\d+$/.test(texto.trim())) return undefined;
  const numero = Number(texto);
  return numero >= 1 && numero <= maximo ? numero : undefined;
}
