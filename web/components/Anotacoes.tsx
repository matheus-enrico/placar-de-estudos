"use client";

import { useState } from "react";
import type { Anotacao } from "@/lib/anotacoes";
import { mostraDia } from "@/lib/datas";
import type { Materia } from "@/lib/materias";
import type { Acao, Erros, Resposta } from "@/lib/resposta";
import { Aviso } from "./Aviso";
import { Campo } from "./Campo";
import { Formulario } from "./Formulario";
import { ItemEditavel } from "./ItemEditavel";
import { useGuardaAviso } from "./UltimoAviso";

type DadosDosCampos = { materias: Pick<Materia, "id" | "nome">[]; hoje: string };

function CamposDaAnotacao({ erros, anotacao, materias, hoje }: DadosDosCampos & { erros: Erros; anotacao?: Anotacao }) {
  return (
    <>
      <Campo rotulo="Matéria" name="materia" defaultValue={anotacao?.materiaId} erro={erros.materia}
        opcoes={materias.map(({ id, nome }) => ({ valor: id, texto: nome }))} />
      <Campo rotulo="Minutos" name="minutos" inputMode="numeric" defaultValue={anotacao?.minutos} erro={erros.minutos} />
      <Campo rotulo="Dia" name="dia" type="date" max={hoje} defaultValue={anotacao?.dia ?? hoje} erro={erros.dia} />
    </>
  );
}

export function FormularioDeAnotar({ salvar, ...dados }: DadosDosCampos & { salvar: Acao }) {
  return (
    <Formulario acao={salvar} botao="Anotar" aoReceber={useGuardaAviso()}>
      {(erros) => <CamposDaAnotacao erros={erros} {...dados} />}
    </Formulario>
  );
}

export function ListaDeAnotacoes({ anotacoes, salvar, apagar, ...dados }: DadosDosCampos & { anotacoes: Anotacao[]; salvar: Acao; apagar: Acao }) {
  const [aviso, setAviso] = useState<Resposta>();
  const guarda = useGuardaAviso();
  function avisa(resposta?: Resposta) {
    setAviso(resposta);
    guarda(resposta);
  }
  return (
    <>
      <Aviso resposta={aviso} />
      {anotacoes.length === 0 ? <p>Nenhuma anotação nesta semana.</p> : (
        <ul aria-label="Anotações da semana">
          {anotacoes.map((anotacao) => {
            const resumo = `${anotacao.minutos} min em ${mostraDia(anotacao.dia)}`;
            return (
              <ItemEditavel key={anotacao.id} id={anotacao.id} descricao={`${anotacao.materia}, ${resumo}`} mudar="Corrigir"
                salvar={salvar} apagar={apagar} avisar={avisa}
                campos={(erros) => <CamposDaAnotacao erros={erros} anotacao={anotacao} {...dados} />}>
                <p><strong>{anotacao.materia}</strong> <span>{resumo}</span></p>
              </ItemEditavel>
            );
          })}
        </ul>
      )}
    </>
  );
}
