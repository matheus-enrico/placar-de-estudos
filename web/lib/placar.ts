import type { Anotacao } from "./anotacoes";
import type { Materia } from "./materias";

export type LinhaDoPlacar = Materia & { minutos: number };
export type Quadro = { placar: LinhaDoPlacar[]; anotacoes: Anotacao[] };

export const textoDoPlacar = ({ minutos, meta }: LinhaDoPlacar) =>
  `${minutos} de ${meta} min (${Math.floor((minutos * 100) / meta)}%)`;
