# Decisões

O que quem construiu decidiu sem perguntar, porque o SPEC não respondia. As mais importantes primeiro.

### O arquivo de dados é aberto e fechado a cada uso (parte 1)
Dúvida: como perceber que o arquivo sumiu ou perdeu a permissão com a aplicação ligada. Escolha: abrir em cada leitura e em cada gravação, esperando até 1,5 segundo se outro programa o prender. Motivo: com ele sempre aberto, daria para "salvar" num arquivo já apagado. Alternativa: uma conexão só. Fácil de desfazer: sim, tudo passa por `web/lib/servidor/banco.ts`.

### Só atende pedidos feitos para `localhost`, `127.0.0.1` ou `[::1]` (parte 1)
Dúvida: o que conta como "página de outro site". Escolha: além de recusar mudança sem a origem da própria aplicação, recusar qualquer pedido com outro nome de endereço, e não deixar o placar aparecer dentro da página de outro site. Motivo: um site pode fazer o nome dele apontar para este computador e passar por nosso. Consequência: `curl` sem `Origin` não muda dados. Fácil de desfazer: sim, em `web/lib/origem.ts`.

### `npm run ligar` instala de novo quando muda o computador ou as dependências (parte 1)
Dúvida: a pasta pode vir com o que foi instalado no Linux, que não funciona no Mac. Escolha: guardar uma marca com o tipo da máquina, as dependências e o código; se algo mudou, instala ou monta de novo. Na primeira vez precisa de internet. Fácil de desfazer: sim.

### A tela não tem o estado "carregando" (parte 1)
Os dados estão no próprio computador e saem prontos na página. Durante um envio, o botão diz "Salvando…" ou "Apagando…".

### Limites conhecidos
- A página aberta de um dia para o outro continua com o dia de ontem no campo "Dia" até ser recarregada.
- O campo de dia usa o formato do idioma do navegador. No resto da tela, é sempre 13/12/2026.
- Se o arquivo de dados for apagado com a aplicação ligada, ela recomeça com um vazio.
- A mesma anotação corrigida em duas abas fica como a última que salvou.
- `npm run ligar` usa sempre a porta 3000. Se estiver ocupada, avisa e não liga.
