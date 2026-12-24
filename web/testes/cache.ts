// No lugar do next/cache: quando a aplicação pede tela nova, monta de novo a que o teste abriu.
let aoRevalidar: () => void | Promise<void> = () => {};

export function quandoRevalidar(funcao: () => void | Promise<void>) {
  aoRevalidar = funcao;
}

export const quemRevalida = () => aoRevalidar;

export function revalidatePath() {
  return aoRevalidar();
}
