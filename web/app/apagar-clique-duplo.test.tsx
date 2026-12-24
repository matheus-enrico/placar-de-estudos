import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { abrePlacar, anota, cadastra, clica, lista, preparaCadaTeste } from "@/testes/tela";

vi.mock("next/cache", () => import("@/testes/cache"));
preparaCadaTeste();

// No navegador, "Sim, apagar" nasce em parte debaixo de onde estava "Apagar": o segundo clique de um clique duplo
// (detail 2) cai nele, e o item some sem a pessoa ter visto a pergunta.
async function segundoCliqueCaiNaConfirmacao() {
  fireEvent.click(screen.getByRole("button", { name: "Sim, apagar" }), { detail: 2 });
  await new Promise((pronto) => setTimeout(pronto, 300));
}

test("o segundo clique de um clique duplo em Apagar não confirma", async () => {
  await cadastra("Matemática", "120");
  await abrePlacar();
  await anota("Matemática", "50");

  await clica(/^Apagar Matemática/);
  await segundoCliqueCaiNaConfirmacao();

  expect(lista("Anotações da semana")).toHaveLength(1);
});

test("o segundo clique de um clique duplo em Apagar também não apaga a matéria", async () => {
  await cadastra("Matemática", "120");

  await clica(/^Apagar Matemática/);
  await segundoCliqueCaiNaConfirmacao();

  expect(screen.getByRole("group", { name: /^Apagar Matemática/ })).toBeVisible();
  expect(screen.queryByText("Matéria apagada.")).toBeNull();
});

test("clique duplo em Sim, apagar continua apagando", async () => {
  await cadastra("Matemática", "120");

  await clica(/^Apagar Matemática/);
  await userEvent.dblClick(screen.getByRole("button", { name: "Sim, apagar" }));

  expect(await screen.findByText("Matéria apagada.")).toBeVisible();
});
