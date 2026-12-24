import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import Erro from "./error";
import NaoEncontrada from "./not-found";

test("endereço que não existe leva ao placar", () => {
  render(<NaoEncontrada />);

  expect(screen.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Ir para o placar" })).toHaveAttribute("href", "/");
});

test("no erro inesperado, dá para tentar de novo", async () => {
  const tentar = vi.fn();
  render(<Erro retry={tentar} />);

  await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
  expect(tentar).toHaveBeenCalledOnce();
});
