import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname } from "node:path";
import { beforeEach, describe, expect, test, vi } from "vitest";
import * as acoes from "@/app/acoes";
import {
  abreMaterias, abrePlacar, anota, arquivoDeDados, cadastra, clica, escreve, lista, preparaCadaTeste,
} from "@/testes/tela";

vi.mock("next/cache", () => import("@/testes/cache"));
preparaCadaTeste();

const placar = () => lista("Placar da semana");
const anotacoes = () => lista("Anotações da semana");
const semana = () => screen.getByRole("heading", { level: 2, name: /^Semana de/ }).textContent;

beforeEach(async () => {
  await cadastra("Matemática", "120");
  await abrePlacar();
});

describe("anotar", () => {
  test("o dia vem com hoje, e a anotação entra na lista e soma no placar", async () => {
    expect(screen.getByLabelText("Dia")).toHaveValue("2026-12-16");
    expect(anotacoes()).toEqual([]);
    expect(screen.getByText("Nenhuma anotação nesta semana.")).toBeInTheDocument();

    await anota("Matemática", "50");

    expect(anotacoes()).toEqual([expect.stringMatching(/Matemática.*50 min.*16\/12\/2026/)]);
    expect(placar()).toEqual([expect.stringContaining("50 de 120 min (41%)")]);
    expect(screen.getByLabelText("Minutos")).toHaveValue("");
    expect(screen.getByLabelText("Dia")).toHaveValue("2026-12-16");
    expect(screen.getByText("Anotação salva na semana de 14/12/2026 a 20/12/2026.")).toBeVisible();
  });

  test("dois cliques rápidos criam uma anotação só", async () => {
    await userEvent.selectOptions(screen.getByLabelText("Matéria"), "Matemática");
    await escreve("Minutos", "50");
    const botao = screen.getByRole("button", { name: "Anotar" });

    fireEvent.click(botao);
    fireEvent.click(botao);
    await waitFor(() => expect(anotacoes()).toHaveLength(1));

    // O segundo clique de um clique duplo pode chegar depois de tudo salvo: não é um envio vazio.
    fireEvent.click(botao, { detail: 2 });
    expect(screen.getByLabelText("Minutos")).toHaveAccessibleDescription("");
    await abrePlacar();
    expect(anotacoes()).toHaveLength(1);
  });

  test("sem matéria escolhida, diz o que falta e mantém o resto", async () => {
    await escreve("Minutos", "50");
    await escreve("Dia", "2026-12-15");
    await clica("Anotar");

    expect(screen.getByLabelText("Matéria")).toHaveAccessibleDescription("Escolha a matéria.");
    expect(screen.getByLabelText("Minutos")).toHaveValue("50");
    expect(screen.getByLabelText("Dia")).toHaveValue("2026-12-15");
    expect(anotacoes()).toEqual([]);
  });

  test.each(["", "0", "1441", "12.5", "-1", "meia hora"])("recusa %j minutos", async (minutos) => {
    await anota("Matemática", minutos);

    expect(screen.getByLabelText("Minutos")).toHaveAccessibleDescription(
      "Escreva os minutos com um número inteiro de 1 a 1440.",
    );
    expect(screen.getByLabelText("Minutos")).toHaveValue(minutos);
    expect(screen.getByLabelText("Matéria")).toHaveDisplayValue("Matemática");
    expect(anotacoes()).toEqual([]);
  });

  test("aceita 1 e 1440 minutos, e soma mais de 1440 no mesmo dia", async () => {
    await anota("Matemática", "1");
    await anota("Matemática", "1440");

    expect(placar()[0]).toContain("1441 de 120 min (1200%)");
  });

  test.each([
    ["", "Escolha um dia que existe."],
    ["2026-12-17", "O dia não pode ser depois de hoje, 16/12/2026."],
  ])("recusa o dia %j", async (dia, motivo) => {
    await anota("Matemática", "50", dia);

    expect(screen.getByLabelText("Dia")).toHaveAccessibleDescription(motivo);
    expect(screen.getByLabelText("Minutos")).toHaveValue("50");
    expect(anotacoes()).toEqual([]);
  });

  test.each(["2026-02-30", "2025-02-29", "0000-01-01", "16/12/2026", "2026-12-16T10:00"])(
    "o servidor recusa o dia %j, que o campo do navegador não deixaria passar", async (dia) => {
      const dados = new FormData();
      dados.set("materia", "1");
      dados.set("minutos", "50");
      dados.set("dia", dia);

      expect(await acoes.salvarAnotacao(dados)).toEqual({
        situacao: "invalido", erros: { dia: "Escolha um dia que existe." },
      });
    });
});

describe("corrigir e apagar", () => {
  beforeEach(async () => {
    await cadastra("Física", "60");
    await abrePlacar();
    await anota("Matemática", "50");
  });

  test("corrigir a matéria e os minutos muda a lista e o placar", async () => {
    await clica(/^Corrigir Matemática/);
    const [, materia] = screen.getAllByLabelText("Matéria");
    const [, minutos] = screen.getAllByLabelText("Minutos");
    expect(materia).toHaveDisplayValue("Matemática");
    expect(minutos).toHaveValue("50");
    await userEvent.selectOptions(materia, "Física");
    await userEvent.clear(minutos);
    await userEvent.type(minutos, "30");
    await clica("Salvar");

    expect(anotacoes()).toEqual([expect.stringMatching(/Física.*30 min/)]);
    expect(placar()).toEqual([
      expect.stringContaining("30 de 60 min (50%)"),
      expect.stringContaining("0 de 120 min (0%)"),
    ]);
  });

  test("corrigir com erro não salva e mantém o que foi digitado", async () => {
    await clica(/^Corrigir Matemática/);
    const [, minutos] = screen.getAllByLabelText("Minutos");
    await userEvent.clear(minutos);
    await userEvent.type(minutos, "9999");
    await clica("Salvar");

    expect(minutos).toHaveAccessibleDescription(/de 1 a 1440/);
    expect(minutos).toHaveValue("9999");
    await clica("Cancelar");
    expect(anotacoes()).toEqual([expect.stringContaining("50 min")]);
  });

  test("com o dia noutra semana, sai desta e aparece naquela", async () => {
    await clica(/^Corrigir Matemática/);
    fireEvent.change(screen.getAllByLabelText("Dia")[1], { target: { value: "2026-12-13" } });
    await clica("Salvar");

    expect(anotacoes()).toEqual([]);
    expect(placar()[1]).toContain("0 de 120 min (0%)");
    expect(screen.getByText("Anotação salva na semana de 07/12/2026 a 13/12/2026.")).toBeInTheDocument();
    await abrePlacar("2026-12-07");
    expect(anotacoes()).toEqual([expect.stringContaining("13/12/2026")]);
    expect(placar()[1]).toContain("50 de 120 min (41%)");
  });

  test("apagar pede confirmação", async () => {
    await clica(/^Apagar Matemática/);
    await clica("Cancelar");
    expect(anotacoes()).toHaveLength(1);
    expect(placar()[1]).toContain("50 de 120 min");

    await clica(/^Apagar Matemática/);
    await clica("Sim, apagar");
    expect(anotacoes()).toHaveLength(0);
    expect(placar()[1]).toContain("0 de 120 min (0%)");
  });

  test("o que já foi apagado noutra aba não volta: diz que não existe mais", async () => {
    await clica(/^Corrigir Matemática/);
    const naOutraAba = new FormData();
    naOutraAba.set("id", "1");
    const { quandoRevalidar } = await import("@/testes/cache");
    quandoRevalidar(() => {});
    expect(await acoes.apagarAnotacao(naOutraAba)).toMatchObject({ situacao: "salvo" });

    await clica("Salvar");

    expect(screen.getByRole("alert")).toHaveTextContent("Esta anotação não existe mais.");
    expect(await acoes.apagarAnotacao(naOutraAba)).toMatchObject({ situacao: "inexistente" });
    await abrePlacar();
    expect(anotacoes()).toEqual([]);
    // O número de uma anotação apagada não é reaproveitado: a aba velha mudaria a nova.
    await anota("Matemática", "20");
    expect(await acoes.apagarAnotacao(naOutraAba)).toMatchObject({ situacao: "inexistente" });
  });

  test("matéria apagada noutra aba: não muda, não apaga de novo e não aceita anotação", async () => {
    const fisica = new FormData();
    fisica.set("id", "2");
    fisica.set("nome", "Física 2");
    fisica.set("meta", "60");
    expect(await acoes.apagarMateria(fisica)).toMatchObject({ situacao: "salvo" });

    expect(await acoes.apagarMateria(fisica)).toMatchObject({ situacao: "inexistente" });
    expect(await acoes.salvarMateria(fisica)).toEqual({
      situacao: "inexistente", mensagem: "Esta matéria não existe mais.",
    });
    const anotacao = new FormData();
    anotacao.set("materia", "2");
    anotacao.set("minutos", "50");
    anotacao.set("dia", "2026-12-16");
    expect(await acoes.salvarAnotacao(anotacao)).toEqual({
      situacao: "invalido", erros: { materia: "Essa matéria não existe mais. Escolha outra." },
    });
    await abreMaterias();
    expect(lista("Matérias cadastradas")).toHaveLength(1);
  });
});

describe("placar da semana", () => {
  test("compara com a meta e arredonda para baixo", async () => {
    expect(placar()[0]).toContain("0 de 120 min (0%)");
    await anota("Matemática", "50");
    await anota("Matemática", "40");
    expect(placar()[0]).toContain("90 de 120 min (75%)");
    await anota("Matemática", "60");
    expect(placar()[0]).toContain("150 de 120 min (125%)");
  });

  test("a semana vai de segunda a domingo", async () => {
    await anota("Matemática", "13", "2026-12-13");
    await anota("Matemática", "14", "2026-12-14");

    await abrePlacar("2026-12-13");
    expect(semana()).toBe("Semana de 07/12/2026 a 13/12/2026");
    expect(anotacoes()).toEqual([expect.stringContaining("13/12/2026")]);
    expect(placar()[0]).toContain("13 de 120 min");

    await abrePlacar("2026-12-14");
    expect(semana()).toBe("Semana de 14/12/2026 a 20/12/2026");
    expect(anotacoes()).toEqual([expect.stringContaining("14/12/2026")]);
    expect(placar()[0]).toContain("14 de 120 min");
  });

  test("vai à anterior e à próxima, e não passa da atual", async () => {
    expect(semana()).toBe("Semana de 14/12/2026 a 20/12/2026");
    expect(screen.queryByRole("link", { name: "Próxima semana" })).toBeNull();
    expect(screen.getByRole("link", { name: "Semana anterior" })).toHaveAttribute("href", "/?semana=2026-12-07");

    await abrePlacar("2026-12-07");
    expect(screen.getByRole("link", { name: "Semana anterior" })).toHaveAttribute("href", "/?semana=2026-11-30");
    expect(screen.getByRole("link", { name: "Próxima semana" })).toHaveAttribute("href", "/?semana=2026-12-14");
  });

  test.each(["2026-12-17", "2027-01-01", "2026-02-30", "ontem", ""])("com ?semana=%s, abre a atual", async (dia) => {
    await abrePlacar(dia);
    expect(semana()).toBe("Semana de 14/12/2026 a 20/12/2026");
  });

  test("na primeira semana do calendário não há anterior", async () => {
    await abrePlacar("0001-01-03");
    expect(semana()).toBe("Semana de 01/01/0001 a 07/01/0001");
    expect(screen.queryByRole("link", { name: "Semana anterior" })).toBeNull();
  });

  test("a anotação mais recente vem primeiro", async () => {
    await anota("Matemática", "1", "2026-12-15");
    await anota("Matemática", "2", "2026-12-16");
    await anota("Matemática", "3", "2026-12-15");

    expect(anotacoes().map((a) => /(\d+) min/.exec(a)?.[1])).toEqual(["2", "3", "1"]);
  });
});

describe("dados no computador", () => {
  const aviso = "Não consegui ler ou gravar os seus dados.";

  test("guarda tudo depois de desligar e ligar de novo", async () => {
    await anota("Matemática", "50");

    vi.resetModules();
    const { default: PlacarReligado } = await import("@/app/page");
    const { render } = await import("@testing-library/react");
    document.body.innerHTML = "";
    render(await PlacarReligado({ searchParams: Promise.resolve({}) }));

    expect(placar()).toEqual([expect.stringMatching(/Matemática.*50 de 120 min \(41%\)/)]);
    expect(anotacoes()).toEqual([expect.stringMatching(/Matemática.*50 min.*16\/12\/2026/)]);
  });

  test("com o arquivo estragado, as duas telas avisam sem detalhe técnico", async () => {
    writeFileSync(arquivoDeDados(), "isto não é um banco de dados".repeat(100));

    await abrePlacar();
    expect(screen.getByRole("alert")).toHaveTextContent(aviso);
    expect(document.body).not.toHaveTextContent(/sqlite|database|dados\.db/i);
    await abreMaterias();
    expect(screen.getByRole("alert")).toHaveTextContent(aviso);
  });

  test("com o arquivo preso por outro programa, avisa em até 5 segundos e nada aparece salvo", async () => {
    const outro = new DatabaseSync(arquivoDeDados());
    outro.exec("BEGIN EXCLUSIVE");
    const inicio = performance.now();
    await anota("Matemática", "50");
    expect(performance.now() - inicio).toBeLessThan(5000);

    expect(screen.getByRole("alert")).toHaveTextContent(aviso);
    expect(screen.getByLabelText("Minutos")).toHaveValue("50");
    expect(anotacoes()).toEqual([]);
    outro.close();
    await abrePlacar();
    expect(anotacoes()).toEqual([]);
  }, 10_000);

  test("sem poder criar a pasta dos dados, avisa", async () => {
    const pasta = `${dirname(arquivoDeDados())}/fechada`;
    mkdirSync(pasta);
    chmodSync(pasta, 0o500);
    vi.stubEnv("SQLITE_ARQUIVO", `${pasta}/outra/dados.db`);

    await abrePlacar();
    expect(screen.getByRole("alert")).toHaveTextContent(aviso);
  });

  test("com a aplicação desligada, o envio avisa e mantém o que foi digitado", async () => {
    const { Formulario } = await import("@/components/Formulario");
    const { render } = await import("@testing-library/react");
    render(
      <Formulario acao={() => Promise.reject(new TypeError("Failed to fetch"))} botao="Enviar">
        {() => <input aria-label="Texto" name="texto" />}
      </Formulario>,
    );
    await escreve("Texto", "abc");
    await clica("Enviar");

    expect(screen.getByRole("alert")).toHaveTextContent("A aplicação não respondeu, e não sei se salvou.");
    expect(screen.getByLabelText("Texto")).toHaveValue("abc");
  });

  test("nome com HTML aparece como texto", async () => {
    await cadastra("<b>x</b><script>1</script>", "60");
    await abrePlacar();

    expect(placar().join()).toContain("<b>x</b><script>1</script>");
    expect(document.querySelector("main b, main script")).toBeNull();
  });
});
