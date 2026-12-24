# Skill: plano

Divide o SPEC em partes, em `docs/PLANO.md`. Cada parte é construída por um agente que começa do zero, só com o que está escrito.

    # Plano

    ## [ ] 1. Cadastrar e listar gastos
    Critérios: 4.1 inteiro, 4.2 menos o filtro
    Risco: não
    O que a pessoa consegue fazer quando esta parte fica pronta, e por onde se confere de fora. O que não é óbvio no SPEC.

- **O menor número de partes.** Cada uma custa a partida de um agente novo. Pedido simples, até uns 15 critérios: uma parte só. Projeto grande: partes de 10 a 20 critérios.
- Cada parte atravessa tudo de que precisa (tela, regra, dados, teste) e, pronta, dá para usar. Nunca "só o banco" ou "só as telas".
- A primeira é o caminho principal, de ponta a ponta, na menor forma que já serve. Depois, o que tem mais chance de dar errado.
- `Risco: sim` quando a parte mexe com login, permissão, dinheiro, dado pessoal ou apagar dado. Ela ganha uma revisão de segurança assim que fica pronta, porque consertar isso no fim sai caro. Nas outras, `não`.
- Todo critério de aceite do SPEC cai em alguma parte. Confira um por um.
- Sem caminho de arquivo nem código: envelhecem rápido.
- Projeto com mais de uma pasta, ou difícil: escreva antes `docs/ARQUITETURA.md`, em até 80 linhas: os dados e quem é dono de cada um, quem fala com quem, o que acontece quando cada peça falha e os caminhos recusados.
