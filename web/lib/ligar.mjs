import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";

// O que não muda a montagem, ou que a própria montagem escreve.
const FORA = /^(\..*|node_modules|coverage|cache|testes|next-env\.d\.ts|tsconfig.*)$/;

/** @param {string} pasta @returns {string[]} */
function arquivos(pasta) {
  return readdirSync(pasta, { withFileTypes: true })
    .filter(({ name }) => !FORA.test(name))
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((item) => (item.isDirectory() ? arquivos(join(pasta, item.name)) : [join(pasta, item.name)]));
}

/** @param {string[]} caminhos @param {string} maquina */
function resumo(caminhos, maquina) {
  const conta = createHash("sha256").update(maquina);
  for (const caminho of caminhos) conta.update(`\0${caminho}\0`).update(readFileSync(caminho));
  return conta.digest("hex");
}

/** @param {string} caminho */
function leSeHouver(caminho) {
  try {
    return readFileSync(caminho, "utf8");
  } catch {
    return "";
  }
}

/**
 * Faz só o que faltar. A pasta pode ter vindo pronta de outro tipo de computador, e o que foi instalado lá não
 * funciona aqui: por isso a máquina entra na marca que diz que está tudo pronto.
 * @param {string} pasta
 * @param {{ instala: () => void, monta: () => void }} passos
 * @param {string} maquina
 */
export function prepara(pasta, passos, maquina = `${process.platform}-${process.arch}-${process.versions.modules}`) {
  const instalado = join(pasta, "node_modules", ".placar");
  const dependencias = resumo([join(pasta, "package-lock.json")], maquina);
  const instalar = leSeHouver(instalado) !== dependencias;
  if (instalar) {
    passos.instala();
    writeFileSync(instalado, dependencias);
  }

  const montado = join(pasta, ".next", "placar");
  // O BUILD_ID muda a cada montagem: se outro programa montou por cima, a marca deixa de valer.
  const montagem = () => resumo(arquivos(pasta), maquina) + leSeHouver(join(pasta, ".next", "BUILD_ID"));
  if (instalar || leSeHouver(montado) !== montagem()) {
    passos.monta();
    mkdirSync(dirname(montado), { recursive: true });
    writeFileSync(montado, montagem());
  }
}

/** @param {number} porta @returns {Promise<boolean>} */
export function portaLivre(porta) {
  return new Promise((resolve) => {
    const teste = createServer();
    teste.once("error", () => resolve(false));
    teste.listen(porta, "127.0.0.1", () => teste.close(() => resolve(true)));
  });
}

/** @param {string} versao */
export const nodeServe = (versao) => Number(versao.split(".")[0]) >= 24;
