// "npm run ligar": prepara o que faltar e deixa o placar em http://localhost:3000, só para este computador.
import { execFileSync, spawn } from "node:child_process";
import { join } from "node:path";
import { nodeServe, portaLivre, prepara } from "./lib/ligar.mjs";

const PORTA = 3000;
const pasta = import.meta.dirname;
const next = join(pasta, "node_modules", "next", "dist", "bin", "next");
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };

/** @param {string} texto */
const diz = (texto) => process.stdout.write(`${texto}\n`);
/** @param {string} texto @returns {never} */
function desiste(texto) {
  process.stderr.write(`\n${texto}\n`);
  process.exit(1);
}
/** @param {string[]} argumentos */
const roda = (argumentos) => execFileSync(process.execPath, argumentos, { cwd: pasta, env, stdio: "inherit" });

if (!nodeServe(process.versions.node)) desiste(`O placar precisa do Node 24 ou mais novo. Este é o ${process.versions.node}.`);
const npm = process.env.npm_execpath ?? desiste("Ligue com: npm run ligar");
if (!(await portaLivre(PORTA))) {
  desiste(`A porta ${PORTA} já está em uso. Talvez o placar já esteja ligado: veja em http://localhost:${PORTA}`);
}

try {
  prepara(pasta, {
    instala: () => {
      diz("Instalando o que falta. Só acontece na primeira vez ou quando o projeto muda, e precisa de internet.");
      roda([npm, "ci", "--include=dev", "--no-audit", "--no-fund", "--loglevel=error"]);
    },
    monta: () => {
      diz("Montando a aplicação.");
      roda([next, "build"]);
    },
  });
} catch {
  desiste("Não consegui preparar o placar. O motivo está logo acima. Se for falta de internet, conecte e tente de novo.");
}

diz(`\nPlacar em http://localhost:${PORTA}   (para desligar: Ctrl+C)\n`);
const servidor = spawn(process.execPath, [next, "start", "--hostname", "127.0.0.1", "--port", String(PORTA)], { cwd: pasta, env, stdio: "inherit" });
for (const sinal of /** @type {const} */ (["SIGINT", "SIGTERM", "SIGHUP"])) process.on(sinal, () => servidor.kill(sinal));
servidor.on("exit", (codigo) => process.exit(codigo ?? 0));
