import { chaveDoNome, type DadosDaMateria, type Materia } from "../materias";
import { grava, le } from "./banco";

export function listaMaterias(): Materia[] {
  return le((banco) =>
    banco.prepare("SELECT id, nome, meta FROM materias ORDER BY chave").all().map((m) => ({ ...m }) as Materia),
  );
}

/** Sem id, cadastra. Quando o nome já é de outra matéria, não salva e devolve o nome dela. */
export function salvaMateria(id: number | undefined, { nome, meta }: DadosDaMateria): "salva" | "inexistente" | { repetida: string } {
  const chave = chaveDoNome(nome);
  return grava((banco) => {
    if (id !== undefined && !banco.prepare("SELECT 1 FROM materias WHERE id = ?").get(id)) return "inexistente";
    const outra = banco.prepare("SELECT nome FROM materias WHERE chave = ? AND id <> ?").get(chave, id ?? 0);
    if (outra) return { repetida: String(outra.nome) };
    if (id === undefined) banco.prepare("INSERT INTO materias (nome, chave, meta) VALUES (?, ?, ?)").run(nome, chave, meta);
    else banco.prepare("UPDATE materias SET nome = ?, chave = ?, meta = ? WHERE id = ?").run(nome, chave, meta, id);
    return "salva";
  });
}

/** Matéria com anotações não é apagada: devolve o nome dela e quantas são. */
export function apagaMateria(id: number): "apagada" | "inexistente" | { nome: string; anotacoes: number } {
  return grava((banco) => {
    const materia = banco
      .prepare("SELECT nome, (SELECT count(*) FROM anotacoes WHERE materia_id = materias.id) AS anotacoes FROM materias WHERE id = ?")
      .get(id);
    if (!materia) return "inexistente";
    if (materia.anotacoes !== 0) return { nome: String(materia.nome), anotacoes: Number(materia.anotacoes) };
    banco.prepare("DELETE FROM materias WHERE id = ?").run(id);
    return "apagada";
  });
}
