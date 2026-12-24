const DESTE_COMPUTADOR = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * Sem login, o que protege os dados é só atender as páginas da própria aplicação.
 * O endereço também é conferido: um site pode fazer o nome dele apontar para este computador.
 */
export function podeAtender(metodo: string, endereco: string | null, origem: string | null): boolean {
  if (!endereco || !DESTE_COMPUTADOR.has(endereco.replace(/:\d+$/, ""))) return false;
  return metodo === "GET" || metodo === "HEAD" || origem === `http://${endereco}`;
}
