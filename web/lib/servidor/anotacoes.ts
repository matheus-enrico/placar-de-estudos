import type { Anotacao, DadosDaAnotacao } from "../anotacoes";
import type { Semana } from "../datas";
import type { LinhaDoPlacar, Quadro } from "../placar";
import { grava, le } from "./banco";

export function quadroDaSemana({ inicio, fim }: Semana): Quadro {
  return le((banco) => ({
    placar: banco
      .prepare(
        `SELECT m.id, m.nome, m.meta, coalesce(sum(a.minutos), 0) AS minutos
         FROM materias m LEFT JOIN anotacoes a ON a.materia_id = m.id AND a.dia BETWEEN ? AND ?
         GROUP BY m.id ORDER BY m.chave`,
      )
      .all(inicio, fim)
      .map((linha) => ({ ...linha }) as LinhaDoPlacar),
    anotacoes: banco
      .prepare(
        `SELECT a.id, a.materia_id AS materiaId, m.nome AS materia, a.minutos, a.dia
         FROM anotacoes a JOIN materias m ON m.id = a.materia_id
         WHERE a.dia BETWEEN ? AND ? ORDER BY a.dia DESC, a.id DESC`,
      )
      .all(inicio, fim)
      .map((linha) => ({ ...linha }) as Anotacao),
  }));
}

/** Sem id, cria. */
export function salvaAnotacao(id: number | undefined, { materiaId, minutos, dia }: DadosDaAnotacao): "salva" | "inexistente" | "sem materia" {
  return grava((banco) => {
    if (id !== undefined && !banco.prepare("SELECT 1 FROM anotacoes WHERE id = ?").get(id)) return "inexistente";
    if (!banco.prepare("SELECT 1 FROM materias WHERE id = ?").get(materiaId)) return "sem materia";
    if (id === undefined) {
      banco.prepare("INSERT INTO anotacoes (materia_id, minutos, dia) VALUES (?, ?, ?)").run(materiaId, minutos, dia);
    } else {
      banco.prepare("UPDATE anotacoes SET materia_id = ?, minutos = ?, dia = ? WHERE id = ?").run(materiaId, minutos, dia, id);
    }
    return "salva";
  });
}

export function apagaAnotacao(id: number): "apagada" | "inexistente" {
  return grava((banco) => (banco.prepare("DELETE FROM anotacoes WHERE id = ?").run(id).changes ? "apagada" : "inexistente"));
}
