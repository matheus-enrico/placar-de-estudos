import Link from "next/link";
import { mostraSemana, type Semana } from "@/lib/datas";
import { type LinhaDoPlacar, textoDoPlacar } from "@/lib/placar";

export function PlacarDaSemana({ linhas }: { linhas: LinhaDoPlacar[] }) {
  return (
    <ul aria-label="Placar da semana">
      {linhas.map((linha) => (
        <li key={linha.id}>
          <p><strong>{linha.nome}</strong> <span>{textoDoPlacar(linha)}</span></p>
          <progress aria-label={`Quanto da meta de ${linha.nome}`} max={linha.meta} value={Math.min(linha.minutos, linha.meta)} />
        </li>
      ))}
    </ul>
  );
}

export function NavegacaoDaSemana({ semana, anterior, proxima }: { semana: Semana; anterior?: string; proxima?: string }) {
  return (
    <div className="semana">
      <h2>{`Semana de ${mostraSemana(semana)}`}</h2>
      <nav aria-label="Semanas">
        {anterior ? <Link href={`/?semana=${anterior}`}>Semana anterior</Link> : null}
        {proxima ? <Link href={`/?semana=${proxima}`}>Próxima semana</Link> : null}
      </nav>
    </div>
  );
}
