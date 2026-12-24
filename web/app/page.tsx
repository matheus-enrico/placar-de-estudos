import Link from "next/link";
import { FormularioDeAnotar, ListaDeAnotacoes } from "@/components/Anotacoes";
import { FalhaDosDados } from "@/components/Aviso";
import { NavegacaoDaSemana, PlacarDaSemana } from "@/components/Placar";
import { GuardaUltimoAviso, UltimoAviso } from "@/components/UltimoAviso";
import { hoje, semanaPedida, vizinhas } from "@/lib/datas";
import { quadroDaSemana } from "@/lib/servidor/anotacoes";
import { tenta } from "@/lib/servidor/banco";
import { apagarAnotacao, salvarAnotacao } from "./acoes";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ semana?: string | string[] }> };

export default async function Placar({ searchParams }: Props) {
  const dia = hoje();
  const semana = semanaPedida((await searchParams).semana, dia);
  const quadro = tenta(() => quadroDaSemana(semana));
  return (
    <main>
      <h1>Placar de estudos</h1>
      <GuardaUltimoAviso>
        {quadro ? <Conteudo dia={dia} semana={semana} quadro={quadro} /> : <FalhaDosDados />}
      </GuardaUltimoAviso>
    </main>
  );
}

function Conteudo({ dia, semana, quadro }: {
  dia: string; semana: ReturnType<typeof semanaPedida>; quadro: ReturnType<typeof quadroDaSemana>;
}) {
  const { placar, anotacoes } = quadro;
  if (placar.length === 0) {
    return (
      <section>
        <UltimoAviso />
        <p>Ainda não há nenhuma matéria. Cadastre a primeira, com a meta de minutos por semana, e comece a anotar.</p>
        <p><Link className="botao" href="/materias">Cadastrar a primeira matéria</Link></p>
      </section>
    );
  }
  return (
    <>
      <section>
        <NavegacaoDaSemana semana={semana} {...vizinhas(semana, dia)} />
        <PlacarDaSemana linhas={placar} />
      </section>
      <section>
        <h2>Anotar um estudo</h2>
        <FormularioDeAnotar materias={placar} hoje={dia} salvar={salvarAnotacao} />
      </section>
      <section>
        <h2>Anotações</h2>
        <ListaDeAnotacoes key={semana.inicio} anotacoes={anotacoes} materias={placar} hoje={dia} salvar={salvarAnotacao} apagar={apagarAnotacao} />
      </section>
    </>
  );
}
