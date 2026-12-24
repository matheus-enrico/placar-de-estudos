"use client";

import { Fragment, type ReactNode, type SyntheticEvent, useEffect, useRef, useState } from "react";
import type { Acao, Erros, Resposta } from "@/lib/resposta";
import { Aviso } from "./Aviso";
import { useEnvio } from "./useEnvio";

type Props = {
  acao: Acao;
  botao: string;
  /** O número do que está sendo mudado; sem ele, é um cadastro. */
  id?: number;
  children: (erros: Erros) => ReactNode;
  aoReceber?: (resposta: Resposta) => void;
  aoCancelar?: () => void;
};

export function Formulario({ acao, botao, id, children, aoReceber, aoCancelar }: Props) {
  const formulario = useRef<HTMLFormElement>(null);
  const [salvos, setSalvos] = useState(0);
  const { resposta, enviando, enviar } = useEnvio(acao, (nova) => {
    if (nova.situacao === "salvo") setSalvos((n) => n + 1);
    aoReceber?.(nova);
  });

  useEffect(() => {
    formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [resposta]);

  // Com onSubmit, e não com action: o React esvazia sozinho o formulário de action, até quando há erro.
  function aoEnviar(evento: SyntheticEvent<HTMLFormElement>) {
    evento.preventDefault();
    void enviar(new FormData(evento.currentTarget));
  }

  return (
    <form ref={formulario} onSubmit={aoEnviar} noValidate>
      {id === undefined ? null : <input type="hidden" name="id" value={id} />}
      {/* Chave nova depois de salvar: os campos voltam ao começo. */}
      <Fragment key={salvos}>{children(resposta?.situacao === "invalido" ? resposta.erros : {})}</Fragment>
      <div className="botoes">
        {/* O segundo clique de um clique duplo (detail 2) pode chegar com tudo já salvo e os campos vazios. */}
        <button type="submit" onClick={(e) => { if (e.detail > 1) e.preventDefault(); }}>
          {enviando ? "Salvando…" : botao}
        </button>
        {aoCancelar ? <button type="button" className="leve" onClick={aoCancelar}>Cancelar</button> : null}
      </div>
      <Aviso resposta={resposta} />
    </form>
  );
}
