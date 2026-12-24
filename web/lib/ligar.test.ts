// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, test } from "vitest";
import { nodeServe, portaLivre, prepara } from "./ligar.mjs";

let pasta: string;
let feito: string[];
let monta = 0;

const passos = {
  instala: () => { feito.push("instala"); mkdirSync(join(pasta, "node_modules"), { recursive: true }); },
  monta: () => {
    feito.push("monta");
    mkdirSync(join(pasta, ".next"), { recursive: true });
    writeFileSync(join(pasta, ".next/BUILD_ID"), `montagem ${++monta}`);
  },
};
function liga(maquina = "darwin-arm64") {
  feito = [];
  prepara(pasta, passos, maquina);
  return feito;
}

beforeEach(() => {
  pasta = mkdtempSync(join(tmpdir(), "ligar-"));
  mkdirSync(join(pasta, "app"));
  writeFileSync(join(pasta, "app/page.tsx"), "um");
  writeFileSync(join(pasta, "package-lock.json"), "{}");
  writeFileSync(join(pasta, "package.json"), "{}");
});
afterEach(() => rmSync(pasta, { recursive: true, force: true }));

test("num projeto recém-baixado, instala e monta; da segunda vez, só liga", () => {
  expect(liga()).toEqual(["instala", "monta"]);
  expect(liga()).toEqual([]);
});

test("instala de novo o que veio de outro tipo de computador", () => {
  liga("linux-arm64");
  expect(liga("darwin-arm64")).toEqual(["instala", "monta"]);
});

test("instala de novo quando as dependências mudam, e só monta quando muda o código", () => {
  liga();
  writeFileSync(join(pasta, "app/page.tsx"), "dois");
  expect(liga()).toEqual(["monta"]);
  writeFileSync(join(pasta, "app/nova.tsx"), "");
  expect(liga()).toEqual(["monta"]);
  writeFileSync(join(pasta, "package-lock.json"), '{"nova": 1}');
  expect(liga()).toEqual(["instala", "monta"]);
});

test("monta de novo se outro programa montou por cima, ou se a instalação sumiu", () => {
  liga();
  writeFileSync(join(pasta, ".next/BUILD_ID"), "de outro");
  expect(liga()).toEqual(["monta"]);
  rmSync(join(pasta, "node_modules"), { recursive: true });
  expect(liga()).toEqual(["instala", "monta"]);
});

test("instalação que falhou no meio não conta como pronta", () => {
  expect(() => prepara(pasta, { ...passos, instala: () => { mkdirSync(join(pasta, "node_modules")); throw new Error("sem internet"); } }, "x")).toThrow("sem internet");
  expect(liga("x")).toEqual(["instala", "monta"]);
});

test("percebe a porta ocupada", async () => {
  const outro = createServer();
  await new Promise<void>((pronto) => outro.listen(0, "127.0.0.1", pronto));
  const { port } = outro.address() as { port: number };
  expect(await portaLivre(port)).toBe(false);
  await new Promise((pronto) => outro.close(pronto));
  expect(await portaLivre(port)).toBe(true);
});

test("pede o Node 24 ou mais novo", () => {
  expect(nodeServe("22.20.0")).toBe(false);
  expect(nodeServe("24.0.0")).toBe(true);
  expect(nodeServe("26.1.0")).toBe(true);
});
