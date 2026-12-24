// @vitest-environment node
import { NextRequest } from "next/server";
import { expect, test } from "vitest";
import { proxy } from "@/proxy";

const pede = (metodo: string, cabecalhos: Record<string, string>) =>
  proxy(new NextRequest("http://localhost:3000/", { method: metodo, headers: cabecalhos })).status;

test.each([
  ["GET", { host: "localhost:3000" }],
  ["GET", { host: "127.0.0.1:3000" }],
  ["GET", { host: "[::1]:3000" }],
  ["POST", { host: "localhost:3000", origin: "http://localhost:3000" }],
  ["POST", { host: "127.0.0.1:13000", origin: "http://127.0.0.1:13000" }],
])("atende %s de %j", (metodo, cabecalhos) => {
  expect(pede(metodo, cabecalhos)).toBe(200);
});

test.each([
  ["POST", { host: "localhost:3000", origin: "http://outro.example" }],
  ["POST", { host: "localhost:3000", origin: "http://localhost:4000" }],
  ["POST", { host: "localhost:3000", origin: "http://localhost:3000.outro.example" }],
  ["POST", { host: "localhost:3000", origin: "null" }],
  ["POST", { host: "localhost:3000" }],
  ["DELETE", { host: "localhost:3000", origin: "http://outro.example" }],
  // Um site cujo nome passa a apontar para este computador: a origem e o endereço combinam, mas não são nossos.
  ["POST", { host: "outro.example:3000", origin: "http://outro.example:3000" }],
  ["GET", { host: "outro.example:3000" }],
  ["GET", { host: "localhost.outro.example" }],
])("recusa %s de %j", (metodo, cabecalhos) => {
  expect(pede(metodo, cabecalhos as Record<string, string>)).toBe(403);
});
