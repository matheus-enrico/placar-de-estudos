"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import type { Resposta } from "@/lib/resposta";
import { Aviso } from "./Aviso";

const Guardar = createContext<(resposta?: Resposta) => void>(() => {});
const Guardada = createContext<Resposta | undefined>(undefined);

/**
 * Guarda a última resposta acima do placar. Se a única matéria foi apagada em outra aba, o envio troca o placar
 * pelo convite, e o formulário e a lista somem com o aviso que mostrariam.
 */
export function GuardaUltimoAviso({ children }: { children: ReactNode }) {
  const [resposta, setResposta] = useState<Resposta>();
  return (
    <Guardar.Provider value={setResposta}>
      <Guardada.Provider value={resposta}>{children}</Guardada.Provider>
    </Guardar.Provider>
  );
}

export const useGuardaAviso = () => useContext(Guardar);

/** Para a tela sem campos: o que não deu certo no último envio, até o erro que apareceria ao lado de um campo. */
export function UltimoAviso() {
  const resposta = useContext(Guardada);
  if (!resposta || resposta.situacao === "salvo") return null;
  if (resposta.situacao !== "invalido") return <Aviso resposta={resposta} />;
  return <Aviso resposta={{ situacao: "recusado", mensagem: Object.values(resposta.erros).join(" ") }} />;
}
