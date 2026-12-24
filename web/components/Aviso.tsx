import { AVISO_DE_FALHA, type Resposta } from "@/lib/resposta";

/** O que aconteceu com o último envio. O erro de um campo aparece ao lado dele, e não aqui. */
export function Aviso({ resposta }: { resposta?: Resposta }) {
  const mensagem = resposta && "mensagem" in resposta ? resposta.mensagem : undefined;
  const deuCerto = resposta?.situacao === "salvo";
  return (
    <>
      <p role="status" className="aviso certo">{deuCerto ? mensagem : null}</p>
      {mensagem && !deuCerto ? <p role="alert" className="aviso errado">{mensagem}</p> : null}
    </>
  );
}

export function FalhaDosDados() {
  return <p role="alert" className="aviso errado">{AVISO_DE_FALHA}</p>;
}
