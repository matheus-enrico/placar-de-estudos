import { afterEach, expect, test, vi } from "vitest";
import { hoje, mostraDia, semanaDe, somaDias, vizinhas } from "./datas";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

test.each([
  ["America/Sao_Paulo", "2026-12-13"],
  ["UTC", "2026-12-14"],
  ["Asia/Tokyo", "2026-12-14"],
])("hoje é o dia no relógio do computador: em %s, %s", (fuso, dia) => {
  vi.stubEnv("TZ", fuso);
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-14T01:30:00Z") });

  expect(hoje()).toBe(dia);
});

test("a semana atravessa a virada do ano e o 29 de fevereiro", () => {
  expect(semanaDe("2027-01-01")).toEqual({ inicio: "2026-12-28", fim: "2027-01-03" });
  expect(semanaDe("2028-02-29")).toEqual({ inicio: "2028-02-28", fim: "2028-03-05" });
  expect(mostraDia("2028-02-29")).toBe("29/02/2028");
});

test("todo dia está em uma semana só, de sete dias, encostada na anterior e na próxima", () => {
  const semente = Date.now() % 100_000;
  for (let i = 0; i < 500; i++) {
    const dia = somaDias("1990-01-01", (semente * 31 + i * 7919) % 30_000);
    const semana = semanaDe(dia);
    const caso = `semente ${semente}, dia ${dia}`;

    expect(new Date(`${semana.inicio}T12:00:00Z`).getUTCDay(), caso).toBe(1);
    expect(semana.inicio <= dia && dia <= semana.fim, caso).toBe(true);
    const { anterior, proxima } = vizinhas(semana, "9999-01-01");
    expect(semanaDe(anterior as string).fim, caso).toBe(somaDias(semana.inicio, -1));
    expect(proxima, caso).toBe(somaDias(semana.fim, 1));
  }
});
