// Dia é sempre texto, no formato 2026-12-16: sem hora e sem fuso, a ordem do texto é a do calendário.
export type Semana = { inicio: string; fim: string };

/** O dia no relógio do computador onde a aplicação roda. */
export function hoje(): string {
  const agora = new Date();
  return [
    String(agora.getFullYear()).padStart(4, "0"),
    String(agora.getMonth() + 1).padStart(2, "0"),
    String(agora.getDate()).padStart(2, "0"),
  ].join("-");
}

const emData = (dia: string) => new Date(`${dia}T00:00:00Z`);
const emDia = (data: Date) => data.toISOString().slice(0, 10);

export function existe(dia: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || dia.startsWith("0000")) return false;
  const data = emData(dia);
  // 30 de fevereiro viraria 2 de março.
  return !Number.isNaN(data.getTime()) && emDia(data) === dia;
}

export function somaDias(dia: string, dias: number): string {
  const data = emData(dia);
  data.setUTCDate(data.getUTCDate() + dias);
  return emDia(data);
}

export function semanaDe(dia: string): Semana {
  const desdeSegunda = (emData(dia).getUTCDay() + 6) % 7;
  const inicio = somaDias(dia, -desdeSegunda);
  return { inicio, fim: somaDias(inicio, 6) };
}

/** A semana pedida no endereço; sem um dia válido até hoje, a atual. */
export function semanaPedida(dia: unknown, hoje: string): Semana {
  return semanaDe(typeof dia === "string" && existe(dia) && dia <= hoje ? dia : hoje);
}

/** Os dias que abrem a semana anterior e a próxima, quando dá para ir até elas. */
export function vizinhas(semana: Semana, hoje: string): { anterior?: string; proxima?: string } {
  const anterior = somaDias(semana.inicio, -7);
  const proxima = somaDias(semana.inicio, 7);
  return {
    anterior: existe(anterior) ? anterior : undefined,
    proxima: proxima <= hoje ? proxima : undefined,
  };
}

export const mostraDia = (dia: string) => dia.split("-").reverse().join("/");

export const mostraSemana = (semana: Semana) => `${mostraDia(semana.inicio)} a ${mostraDia(semana.fim)}`;
