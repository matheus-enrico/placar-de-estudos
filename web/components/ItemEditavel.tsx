"use client";

import { type ReactNode, useState } from "react";
import type { Acao, Erros, Resposta } from "@/lib/resposta";
import { Formulario } from "./Formulario";
import { useEnvio } from "./useEnvio";

type Modo = "ver" | "mudar" | "apagar";
type Props = {
  id: number;
  /** Como o item é chamado nos botões, para quem usa leitor de tela. */
  descricao: string;
  /** O verbo do botão que abre os campos: "Mudar" ou "Corrigir". */
  mudar: string;
  salvar: Acao;
  apagar: Acao;
  campos: (erros: Erros) => ReactNode;
  /** Recebe o que a pessoa precisa saber depois que o item muda ou some. */
  avisar: (resposta?: Resposta) => void;
  children: ReactNode;
};

/** Um item da lista, que se muda e se apaga ali mesmo. */
export function ItemEditavel({ id, descricao, mudar, salvar, apagar, campos, avisar, children }: Props) {
  const [modo, setModo] = useState<Modo>("ver");
  const [veioDe, setVeioDe] = useState<Modo>("ver"); // devolve o foco ao botão que abriu o que se fechou

  function abre(novo: Modo) {
    avisar(undefined);
    setModo(novo);
  }
  function fecha() {
    setVeioDe(modo);
    setModo("ver");
  }
  function recebe(resposta: Resposta) {
    if (resposta.situacao === "invalido" || resposta.situacao === "falha") return;
    fecha();
    avisar(resposta);
  }

  if (modo === "mudar") {
    return <li><Formulario acao={salvar} id={id} botao="Salvar" aoReceber={recebe} aoCancelar={fecha}>{campos}</Formulario></li>;
  }
  return (
    <li>
      {children}
      {modo === "apagar" ? <Confirmacao id={id} descricao={descricao} apagar={apagar} aoReceber={(r) => { fecha(); avisar(r); }} aoCancelar={fecha} /> : (
        <div className="botoes">
          <button type="button" className="leve" autoFocus={veioDe === "mudar"} aria-label={`${mudar} ${descricao}`} onClick={() => abre("mudar")}>{mudar}</button>
          <button type="button" className="leve" autoFocus={veioDe === "apagar"} aria-label={`Apagar ${descricao}`} onClick={() => abre("apagar")}>Apagar</button>
        </div>
      )}
    </li>
  );
}

function Confirmacao({ id, descricao, apagar, aoReceber, aoCancelar }: {
  id: number; descricao: string; apagar: Acao; aoReceber: (resposta: Resposta) => void; aoCancelar: () => void;
}) {
  const { enviando, enviar } = useEnvio(apagar, aoReceber);
  const dados = new FormData();
  dados.set("id", String(id));
  return (
    <div role="group" aria-label={`Apagar ${descricao}?`} className="confirmacao">
      <p>Apagar {descricao}? Não dá para desfazer.</p>
      <div className="botoes">
        {/* Nasce em parte onde estava "Apagar": o segundo clique de um clique duplo (detail 2) não é resposta à pergunta. */}
        <button type="button" className="perigo" onClick={(e) => { if (e.detail <= 1) void enviar(dados); }}>
          {enviando ? "Apagando…" : "Sim, apagar"}
        </button>
        <button type="button" className="leve" autoFocus onClick={aoCancelar}>Cancelar</button>
      </div>
    </div>
  );
}
