"use client";

import { useEffect, useRef, useState } from "react";
import type { Acao, Resposta } from "@/lib/resposta";

const SEM_RESPOSTA: Resposta = {
  situacao: "falha",
  mensagem: "A aplicação não respondeu, e não sei se salvou. Veja se ela está ligada, recarregue a página e confira.",
};

/** Manda os dados ao servidor, um envio de cada vez: um segundo clique no meio do primeiro não faz nada. */
export function useEnvio(acao: Acao, aoReceber?: (resposta: Resposta) => void) {
  const [resposta, setResposta] = useState<Resposta>();
  const [enviando, setEnviando] = useState(false);
  const ocupado = useRef(false);

  // Só libera depois de a resposta aparecer: antes disso, um clique reenviaria o que ainda está nos campos.
  useEffect(() => {
    if (!enviando) ocupado.current = false;
  }, [enviando]);

  async function enviar(dados: FormData) {
    if (ocupado.current) return;
    ocupado.current = true;
    setEnviando(true);
    const nova = await acao(dados).catch(() => SEM_RESPOSTA);
    setResposta(nova);
    setEnviando(false);
    aoReceber?.(nova);
  }

  return { resposta, enviando, enviar };
}
