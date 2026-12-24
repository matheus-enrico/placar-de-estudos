"use client";

import { useState } from "react";
import type { Materia } from "@/lib/materias";
import type { Acao, Erros, Resposta } from "@/lib/resposta";
import { Aviso } from "./Aviso";
import { Campo } from "./Campo";
import { Formulario } from "./Formulario";
import { ItemEditavel } from "./ItemEditavel";

function CamposDaMateria({ erros, materia }: { erros: Erros; materia?: Materia }) {
  return (
    <>
      <Campo rotulo="Nome" name="nome" defaultValue={materia?.nome} erro={erros.nome} />
      <Campo rotulo="Meta por semana, em minutos" name="meta" inputMode="numeric" defaultValue={materia?.meta} erro={erros.meta} />
    </>
  );
}

export function CadastroDeMateria({ salvar }: { salvar: Acao }) {
  return <Formulario acao={salvar} botao="Cadastrar matéria">{(erros) => <CamposDaMateria erros={erros} />}</Formulario>;
}

export function ListaDeMaterias({ materias, salvar, apagar }: { materias: Materia[]; salvar: Acao; apagar: Acao }) {
  const [aviso, setAviso] = useState<Resposta>();
  return (
    <>
      <Aviso resposta={aviso} />
      {materias.length === 0 ? <p>Nenhuma matéria cadastrada.</p> : (
        <ul aria-label="Matérias cadastradas">
          {materias.map((materia) => (
            <ItemEditavel key={materia.id} id={materia.id} descricao={materia.nome} mudar="Mudar" salvar={salvar} apagar={apagar}
              campos={(erros) => <CamposDaMateria erros={erros} materia={materia} />} avisar={setAviso}>
              <p><strong>{materia.nome}</strong> <span>{`${materia.meta} min por semana`}</span></p>
            </ItemEditavel>
          ))}
        </ul>
      )}
    </>
  );
}
