import { screen } from "@testing-library/react";
import { DatabaseSync } from "node:sqlite";
import { expect, test, vi } from "vitest";
import { abrePlacar, anota, arquivoDeDados, cadastra, clica, lista, preparaCadaTeste } from "@/testes/tela";

vi.mock("next/cache", () => import("@/testes/cache"));
preparaCadaTeste();

/** Em outra aba, a pessoa apaga a anotação e depois a única matéria. */
function outraAbaApagaTudo() {
  const banco = new DatabaseSync(arquivoDeDados());
  banco.exec("DELETE FROM anotacoes; DELETE FROM materias");
  banco.close();
}

test("apagar anotação já apagada em outra aba avisa, mesmo sem nenhuma matéria restante", async () => {
  await cadastra("Matemática", "120");
  await abrePlacar();
  await anota("Matemática", "50");
  outraAbaApagaTudo();
  await clica(/^Apagar Matemática/);
  await clica("Sim, apagar");
  expect(screen.getByRole("main")).toHaveTextContent("Esta anotação não existe mais.");
});

test("corrigir anotação já apagada em outra aba avisa, mesmo sem nenhuma matéria restante", async () => {
  await cadastra("Matemática", "120");
  await abrePlacar();
  await anota("Matemática", "50");
  outraAbaApagaTudo();
  await clica(/^Corrigir Matemática/);
  await clica("Salvar");
  expect(screen.getByRole("main")).toHaveTextContent("Esta anotação não existe mais.");
});

test("anotar na única matéria, já apagada em outra aba, avisa e não cria nada", async () => {
  await cadastra("Matemática", "120");
  await abrePlacar();
  outraAbaApagaTudo();
  await anota("Matemática", "50");
  expect(screen.getByRole("alert")).toHaveTextContent("Essa matéria não existe mais.");
  expect(screen.getByRole("link", { name: "Cadastrar a primeira matéria" })).toBeVisible();

  // O aviso é daquele envio: não volta quando a pessoa cadastra e abre o placar de novo.
  await cadastra("Física", "60");
  await abrePlacar();
  expect(screen.queryByRole("alert")).toBeNull();
  expect(lista("Anotações da semana")).toEqual([]);
});
