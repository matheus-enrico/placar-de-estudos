# Placar de estudos completo (parte 1)

- Telas `/` e `/materias`, com quatro ações em `web/app/acoes.ts`. As regras estão em `web/lib/`, e o SQLite, só em `web/lib/servidor/`.
- As tabelas nascem na primeira vez que o arquivo é aberto (`banco.ts`, `PRAGMA user_version`). Mudar uma tabela pede um passo novo ali, da versão 1 para a 2.
- Formulário usa `onSubmit`, e não `action`: com `action`, o React esvazia os campos até quando há erro, e o SPEC manda manter.
- Clique duplo tem duas travas: um envio por vez (`useEnvio.ts`) e o segundo clique ignorado (`detail > 1`), porque o primeiro termina em milissegundos e o segundo chegaria com os campos vazios.
- A trava do `detail > 1` vale também em "Sim, apagar" (`ItemEditavel.tsx`): ele nasce em parte onde estava "Apagar", e o segundo clique confirmava sozinho. Botão que não tem volta e aparece no lugar de outro precisa dela.
- Teste de tela: `web/testes/tela.tsx` monta a página de verdade, com arquivo próprio e relógio parado. O arquivo de teste precisa do `vi.mock("next/cache", ...)`.
- `web/ligar.mjs` é `.mjs` porque roda antes de haver qualquer coisa instalada.
- Roteiro com tela começa por `roteiros/_tela.sh`. No `navegador`, o `-s=` vai depois do comando. O próprio roteiro precisa ter a palavra `navegador`: `scripts/produto.sh` só olha nele, e não em `_tela.sh`, para pular onde não há navegador. Sem ela, o porteiro do GitHub reprova.
- Todo envio traz a tela nova junto, e o componente que mostraria o aviso pode sumir nela. No placar, `UltimoAviso.tsx` guarda a resposta acima da escolha entre o convite e o placar. Tela que troca de forma depois de um envio precisa disso.
