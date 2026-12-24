import type { Metadata } from "next";
import { FalhaDosDados } from "@/components/Aviso";
import { CadastroDeMateria, ListaDeMaterias } from "@/components/Materias";
import { tenta } from "@/lib/servidor/banco";
import { listaMaterias } from "@/lib/servidor/materias";
import { apagarMateria, salvarMateria } from "../acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Matérias" };

export default function PaginaDeMaterias() {
  const materias = tenta(listaMaterias);
  return (
    <main>
      <h1>Matérias</h1>
      {materias ? (
        <>
          <section>
            <h2>Cadastrar</h2>
            <CadastroDeMateria salvar={salvarMateria} />
          </section>
          <section>
            <h2>Cadastradas</h2>
            <ListaDeMaterias materias={materias} salvar={salvarMateria} apagar={apagarMateria} />
          </section>
        </>
      ) : <FalhaDosDados />}
    </main>
  );
}
