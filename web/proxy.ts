import { type NextRequest, NextResponse } from "next/server";
import { podeAtender } from "@/lib/origem";

export function proxy(pedido: NextRequest) {
  if (podeAtender(pedido.method, pedido.headers.get("host"), pedido.headers.get("origin"))) return NextResponse.next();
  return new NextResponse("Pedido recusado: só as páginas do placar, neste computador, podem usá-lo.\n", {
    status: 403,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
