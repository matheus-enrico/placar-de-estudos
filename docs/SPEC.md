# SPEC: placar-de-estudos

Situação: aprovado em 2026-12-24

## 1. Objetivo
Uma pessoa só anota, no próprio computador, quanto estudou de cada matéria, e vê quanto já fez na semana comparado com a meta que ela mesma definiu.

Pronto quando (o que dá para ver de fora, com a aplicação rodando, sem olhar código nem teste):
- [ ] A pessoa consegue cadastrar uma matéria com meta, anotar um estudo e ver o placar da semana mudar
- [ ] A pessoa consegue voltar a uma semana passada, corrigir uma anotação errada e apagar outra
- [ ] A pessoa consegue desligar a aplicação, ligar de novo e encontrar tudo o que tinha salvo

## 2. Fora do escopo
Login, mais de uma pessoa, aplicativo ou uso pelo celular, cronômetro, gráficos, lembretes, exportar, sincronizar entre computadores e guardar o histórico das metas antigas.

## 3. Stack
Uma parte só, `web`, em Next.js: faz a tela e o servidor juntos. Os dados ficam em SQLite, um arquivo só no computador da pessoa, sem programa de banco para instalar. Use o SQLite que já vem no Node 24 (`node:sqlite`), sem dependência nova.

## 4. Funcionalidades

### 4.1 Matérias
Cadastrar, mudar e apagar as matérias, cada uma com a sua meta.

Critérios de aceite:
- [ ] Sem nenhuma matéria, o placar convida a cadastrar a primeira. Cadastrar "Matemática" com meta 120 faz ela aparecer na lista de matérias, no placar e na lista de escolha ao anotar
- [ ] Ao cadastrar ou mudar, não salva e diz ao lado do campo o que corrigir: nome vazio ou com mais de 60 letras; nome que já existe, sem diferenciar maiúscula, acento nem espaço sobrando (" matematica " é igual a "Matemática"); meta que não seja um número inteiro de 1 a 10080
- [ ] Mudar o nome ou a meta vale para todas as semanas, inclusive as passadas: com 90 minutos anotados, trocar a meta de 120 para 180 mostra "90 de 180 min (50%)"
- [ ] Apagar matéria sem anotações pede confirmação e ela some. Com anotações, ela continua lá, e a mensagem diz o motivo e quantas são

### 4.2 Anotações
Anotar um estudo (matéria, minutos e dia), corrigir e apagar.

Critérios de aceite:
- [ ] O dia já vem preenchido com hoje. Anotar "Matemática", 50 minutos, põe a anotação na lista da semana daquele dia e soma 50 no placar. Dois cliques rápidos no botão criam uma anotação só
- [ ] Ao anotar ou corrigir, não salva, diz ao lado do campo o que corrigir e mantém o que foi digitado: sem matéria; minutos que não sejam um número inteiro de 1 a 1440; dia vazio, que não existe ou depois de hoje
- [ ] Corrigir a matéria, os minutos ou o dia muda a lista e o placar. Se o dia novo é de outra semana, a anotação sai desta e aparece naquela
- [ ] Apagar pede confirmação. Cancelar não muda nada; confirmar tira a anotação da lista e desconta do placar

### 4.3 Placar da semana
Quanto foi estudado de cada matéria na semana, comparado com a meta, e a lista das anotações daquela semana.

Critérios de aceite:
- [ ] Anotações de 50 e 40 minutos com meta 120 mostram "90 de 120 min (75%)". Sem anotação, a matéria aparece com "0 de 120 min (0%)". 150 minutos mostram "150 de 120 min (125%)". A porcentagem é arredondada para baixo
- [ ] A semana vai de segunda a domingo e a tela mostra o primeiro e o último dia dela: uma anotação de 13/12/2026 aparece só na semana de 07/12/2026 a 13/12/2026, e uma de 14/12/2026, só na de 14/12/2026 a 20/12/2026. Abre na semana atual, dá para ir à anterior e à próxima, e não passa da atual

### 4.4 Dados no computador
Ligar com um comando e não perder nada.

Critérios de aceite:
- [ ] `npm run ligar`, dentro de `web`, prepara o que faltar e deixa a aplicação em `http://localhost:3000`. Depois de desligar e ligar de novo, matérias, metas e anotações continuam iguais
- [ ] Se o arquivo de dados não puder ser lido ou gravado, a pessoa vê em até 5 segundos uma mensagem dizendo isso, sem detalhe técnico, e nada aparece como salvo

## 5. Integrações
Nenhuma. Depois de instalada, a aplicação não precisa de internet.

## 6. Dados e endpoints
- **Matéria**: nome e meta, em minutos por semana.
- **Anotação**: matéria, minutos e dia (só a data, sem hora). A mesma matéria pode ter várias no mesmo dia, e elas se somam. O limite de 1440 é de cada anotação, não da soma do dia.
- **Onde ficam**: no arquivo que vier em `SQLITE_ARQUIVO`. Sem essa variável, em `placar-de-estudos/dados.db`, na pasta pessoal de quem ligou: fora do projeto, para não ir parar no git nem sumir junto com ele. Não há limite de quantidade além do disco.
- **Hoje** é o dia no relógio do computador onde a aplicação roda.

Telas:
- `/`: placar, formulário de anotar e lista da semana, com a anotação mais recente primeiro. `/?semana=2026-12-14` abre a semana que contém esse dia. Data inválida ou depois de hoje abre a semana atual.
- `/materias`: lista, cadastro e mudança das matérias.
- Endereço que não existe: página em português, com resposta 404 e um link para o placar.

Não há API para outros programas: tudo se confere pela tela.
Corrigir ou apagar algo que já foi apagado em outra aba mostra que aquilo não existe mais, sem criar nada.

## 7. Segurança
Sem login. Por isso, `npm run ligar` só atende o próprio computador (`127.0.0.1`), nunca a rede, e a aplicação recusa mudança pedida por página de outro site. Nome de matéria aparece sempre como texto, mesmo que contenha HTML.

## 8. Qualidade
Cobertura mínima de 80% das linhas. Cada critério da seção 4 tem pelo menos um teste.
Uma pessoa e poucas anotações por dia: não há limite de desempenho a medir.

## 9. Perguntas em aberto
Nenhuma.
