import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";

/** O arquivo de dados não pôde ser lido ou gravado. */
export class ErroDeDados extends Error {}

const ESPERA_MS = 1500; // se outro programa estiver com o arquivo preso; o SPEC dá 5 segundos até o aviso

// AUTOINCREMENT: o número de algo apagado nunca volta, e uma aba velha não muda por engano o que veio depois.
const TABELAS = `
  CREATE TABLE materias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    chave TEXT NOT NULL UNIQUE,
    meta INTEGER NOT NULL CHECK (meta BETWEEN 1 AND 10080)
  ) STRICT;
  CREATE TABLE anotacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    materia_id INTEGER NOT NULL REFERENCES materias (id) ON DELETE RESTRICT,
    minutos INTEGER NOT NULL CHECK (minutos BETWEEN 1 AND 1440),
    dia TEXT NOT NULL
  ) STRICT;
  CREATE INDEX anotacoes_por_dia ON anotacoes (dia);
  CREATE INDEX anotacoes_por_materia ON anotacoes (materia_id);
  PRAGMA user_version = 1;
`;

const semTabelas = (banco: DatabaseSync) => banco.prepare("PRAGMA user_version").get()?.user_version === 0;

function emTransacao<T>(banco: DatabaseSync, trabalho: () => T): T {
  // Se algo falhar no meio, fechar o banco desfaz tudo.
  banco.exec("BEGIN IMMEDIATE");
  const resultado = trabalho();
  banco.exec("COMMIT");
  return resultado;
}

function abre(): DatabaseSync {
  const arquivo = process.env.SQLITE_ARQUIVO || join(homedir(), "placar-de-estudos", "dados.db");
  mkdirSync(dirname(arquivo), { recursive: true, mode: 0o700 });
  return new DatabaseSync(arquivo, { timeout: ESPERA_MS });
}

function criaTabelas(banco: DatabaseSync) {
  if (!semTabelas(banco)) return;
  emTransacao(banco, () => {
    // Outro pedido pode ter criado enquanto este esperava a vez.
    if (semTabelas(banco)) banco.exec(TABELAS);
  });
}

/**
 * Abre e fecha o arquivo a cada uso: se ele for trocado, apagado ou perder a permissão com a aplicação ligada,
 * a pessoa fica sabendo na hora, em vez de gravar num arquivo que já não existe.
 */
function comBanco<T>(trabalho: (banco: DatabaseSync) => T): T {
  let banco: DatabaseSync | undefined;
  try {
    banco = abre();
    criaTabelas(banco);
    return trabalho(banco);
  } catch (erro) {
    // Erro do disco ou do SQLite traz um código. O que não traz é defeito nosso, e segue como está.
    if (!(erro instanceof Error && "code" in erro)) throw erro;
    process.stderr.write(`Arquivo de dados: ${erro.message}\n`);
    throw new ErroDeDados("arquivo de dados", { cause: erro });
  } finally {
    banco?.close();
  }
}

export const le = comBanco;

export const grava = <T>(trabalho: (banco: DatabaseSync) => T): T =>
  comBanco((banco) => emTransacao(banco, () => trabalho(banco)));

/** O que o trabalho devolveu, ou nada se o arquivo de dados falhou: quem chama mostra o aviso. */
export function tenta<T>(trabalho: () => T): T | undefined {
  try {
    return trabalho();
  } catch (erro) {
    if (erro instanceof ErroDeDados) return undefined;
    throw erro;
  }
}
