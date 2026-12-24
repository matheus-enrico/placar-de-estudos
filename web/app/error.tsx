"use client";

export default function Erro({ retry }: { retry: () => void }) {
  return (
    <main>
      <h1>Algo deu errado</h1>
      <p role="alert">Não consegui mostrar esta página. O que já estava salvo continua salvo.</p>
      <button type="button" onClick={retry}>Tentar de novo</button>
    </main>
  );
}
