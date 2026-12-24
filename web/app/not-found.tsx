import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <main>
      <h1>Página não encontrada</h1>
      <p>Este endereço não existe.</p>
      <p><Link className="botao" href="/">Ir para o placar</Link></p>
    </main>
  );
}
