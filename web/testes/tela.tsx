import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, vi } from "vitest";
import Placar from "@/app/page";
import PaginaDeMaterias from "@/app/materias/page";
import { quandoRevalidar, quemRevalida } from "./cache";

let pasta: string;

/** Cada teste ganha um arquivo de dados que ainda não existe, e o relógio parado em 16/12/2026, uma quarta-feira. */
export function preparaCadaTeste() {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 11, 16, 10) });
    pasta = mkdtempSync(join(tmpdir(), "placar-"));
    vi.stubEnv("SQLITE_ARQUIVO", join(pasta, "nova", "dados.db"));
  });
  afterEach(() => {
    quandoRevalidar(() => {});
    vi.useRealTimers();
    vi.unstubAllEnvs();
    rmSync(pasta, { recursive: true, force: true });
  });
}

export const arquivoDeDados = () => process.env.SQLITE_ARQUIVO as string;

async function abre(pagina: () => Promise<React.ReactNode>) {
  quandoRevalidar(() => {});
  cleanup();
  const { rerender } = render(await pagina());
  const destaTela = async () => {
    const nova = await pagina();
    if (quemRevalida() === destaTela) act(() => rerender(nova));
  };
  quandoRevalidar(destaTela);
}

export const abrePlacar = (semana?: string | string[]) =>
  abre(() => Placar({ searchParams: Promise.resolve({ semana }) }));

export const abreMaterias = () => abre(async () => PaginaDeMaterias());

/** Espera o envio terminar: enquanto isso, o botão diz "Salvando…" ou "Apagando…". */
const terminou = () => waitFor(() => expect(screen.queryByRole("button", { name: /ando…$/ })).toBeNull());

export async function clica(nome: string | RegExp) {
  await userEvent.click(screen.getByRole("button", { name: nome }));
  await terminou();
}

/** O campo com este nome. Com um item aberto para mudar, é o dele, que vem depois do de cadastrar. */
export const campo = (nome: string) => screen.getAllByLabelText(nome).at(-1) as HTMLElement;

export async function escreve(nome: string, texto: string) {
  const alvo = campo(nome);
  await userEvent.clear(alvo);
  if (texto) await userEvent.type(alvo, texto);
}

export async function cadastra(nome: string, meta: string) {
  await abreMaterias();
  await escreve("Nome", nome);
  await escreve("Meta por semana, em minutos", meta);
  await clica("Cadastrar matéria");
}

export async function anota(materia: string, minutos: string, dia?: string) {
  await userEvent.selectOptions(screen.getByLabelText("Matéria"), materia);
  await escreve("Minutos", minutos);
  if (dia !== undefined) await escreve("Dia", dia);
  await clica("Anotar");
}

export const lista = (nome: string | RegExp) =>
  screen.queryAllByRole("list", { name: nome }).flatMap((l) => Array.from(l.children, (item) => item.textContent ?? ""));
