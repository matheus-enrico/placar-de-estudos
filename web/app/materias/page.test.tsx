import { screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { abreMaterias, abrePlacar, anota, cadastra, campo, clica, escreve, lista, preparaCadaTeste } from "@/testes/tela";

vi.mock("next/cache", () => import("@/testes/cache"));
preparaCadaTeste();

const materias = () => lista("Matérias cadastradas");

test("sem matéria, o placar convida a cadastrar a primeira", async () => {
  await abrePlacar();

  expect(screen.getByRole("link", { name: "Cadastrar a primeira matéria" })).toHaveAttribute("href", "/materias");
  expect(screen.queryByRole("button", { name: "Anotar" })).toBeNull();
});

test("matéria cadastrada aparece na lista, no placar e na escolha ao anotar", async () => {
  await cadastra("Matemática", "120");

  expect(materias()).toEqual([expect.stringContaining("Matemática")]);
  expect(materias()[0]).toContain("120 min por semana");
  expect(campo("Nome")).toHaveValue("");

  await abrePlacar();
  expect(lista("Placar da semana")).toEqual([expect.stringContaining("Matemática")]);
  expect(within(screen.getByLabelText("Matéria")).getByRole("option", { name: "Matemática" })).toBeInTheDocument();
});

test.each([
  ["", "Escreva o nome da matéria."],
  ["   ", "Escreva o nome da matéria."],
  ["a".repeat(61), "Use até 60 letras no nome. Este tem 61."],
  [" matematica ", "Já existe a matéria “Matemática”. Use outro nome."],
  ["MATEMÁTICA", "Já existe a matéria “Matemática”. Use outro nome."],
])("recusa o nome %j e diz ao lado do campo o que corrigir", async (nome, motivo) => {
  await cadastra("Matemática", "120");
  await cadastra(nome, "60");

  expect(campo("Nome")).toHaveAccessibleDescription(motivo);
  expect(campo("Nome")).toHaveValue(nome);
  expect(screen.getByLabelText("Meta por semana, em minutos")).toHaveValue("60");
  expect(materias()).toHaveLength(1);
});

test.each(["", "0", "10081", "1.5", "1,5", "-3", "dez", "1e3"])("recusa a meta %j", async (meta) => {
  await cadastra("Física", meta);

  expect(screen.getByLabelText("Meta por semana, em minutos")).toHaveAccessibleDescription(
    "Escreva a meta com um número inteiro de 1 a 10080.",
  );
  expect(screen.getByLabelText("Meta por semana, em minutos")).toHaveFocus();
  expect(materias()).toHaveLength(0);
});

test("aceita os limites: nome de 60 letras e metas de 1 e 10080", async () => {
  await cadastra("á".repeat(60), "1");
  await cadastra("Física", "10080");

  expect(materias()).toHaveLength(2);
});

test("mudar o nome e a meta vale também para as semanas passadas", async () => {
  await cadastra("Matemática", "120");
  await abrePlacar("2026-12-09");
  await anota("Matemática", "90", "2026-12-09");

  await abreMaterias();
  await clica("Mudar Matemática");
  await escreve("Nome", "Cálculo");
  await escreve("Meta por semana, em minutos", "180");
  await clica("Salvar");

  expect(materias()[0]).toContain("Cálculo");
  await abrePlacar("2026-12-09");
  expect(lista("Placar da semana")).toEqual([expect.stringContaining("90 de 180 min (50%)")]);
  expect(lista("Anotações da semana")[0]).toContain("Cálculo");
});

test("ao mudar, recusa o nome de outra matéria, mas aceita o dela mesma", async () => {
  await cadastra("Matemática", "120");
  await cadastra("Física", "60");

  await clica("Mudar Física");
  await escreve("Nome", "matematica");
  await clica("Salvar");
  expect(campo("Nome")).toHaveAccessibleDescription(/Já existe a matéria “Matemática”/);

  await escreve("Nome", "FISICA");
  await clica("Salvar");
  expect(materias().join()).toContain("FISICA");
});

test("apagar matéria sem anotações pede confirmação", async () => {
  await cadastra("Matemática", "120");

  await clica("Apagar Matemática");
  await clica("Cancelar");
  expect(materias()).toHaveLength(1);
  expect(screen.getByRole("button", { name: "Apagar Matemática" })).toHaveFocus();

  await clica("Apagar Matemática");
  await clica("Sim, apagar");
  expect(materias()).toHaveLength(0);
  expect(screen.getByText("Matéria apagada.")).toBeVisible();
});

test("não apaga matéria que tem anotações", async () => {
  await cadastra("Matemática", "120");
  await abrePlacar();
  await anota("Matemática", "50");
  await anota("Matemática", "40");

  await abreMaterias();
  await clica("Apagar Matemática");
  await clica("Sim, apagar");

  expect(screen.getByRole("alert")).toHaveTextContent("“Matemática” não foi apagada porque tem 2 anotações.");
  await abrePlacar();
  expect(lista("Placar da semana")[0]).toContain("90 de 120 min (75%)");
  expect(lista("Anotações da semana")).toHaveLength(2);
});
