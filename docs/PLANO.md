# Plano

## [x] 1. Placar de estudos completo
Critérios: 4.1, 4.2, 4.3 e 4.4 inteiros
Risco: sim
A pessoa cadastra matérias com meta, anota o que estudou, corrige, apaga e acompanha o placar de cada semana. Tudo se confere pelas telas `/` e `/materias`.

O que não é óbvio no SPEC:
- As tabelas nascem sozinhas quando a aplicação liga com um arquivo de dados vazio ou que ainda não existe, inclusive criando a pasta dele. Ligar de novo com um arquivo que já tem dados não apaga nada.
- `scripts/aplicacao.sh subir` começa sempre com um arquivo vazio, e `reiniciar` mantém os dados. Nenhum dos dois serve para o dia a dia do dono: para ele existe o `npm run ligar`, que fica no `package.json` da parte.
- O dono usa Mac, e a construção acontece em Linux. O `npm run ligar` tem de funcionar num projeto recém-baixado, sem nada instalado além do Node 24.
- As datas dos exemplos são passadas. Teste que depende de "hoje" fixa o relógio, para não quebrar amanhã.
- O risco é perder dado: a recusa de apagar matéria com anotações vale no servidor, e não só na tela.
