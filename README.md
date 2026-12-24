# Placar de estudos

Anote, no seu próprio computador, quantos minutos estudou de cada matéria.
O placar mostra quanto você já fez na semana, comparado com a meta que você definiu.
É para uma pessoa só, sem login, e os dados não saem do seu computador.

## Como ligar

Você precisa do [Node](https://nodejs.org) 24 ou mais novo. Na pasta do projeto:

```bash
cd web
npm run ligar
```

Abra <http://localhost:3000>. Para desligar, aperte Ctrl+C no terminal.

Na primeira vez, e quando as dependências do projeto mudam, ele instala o que falta e precisa de internet. Depois, funciona sem ela.

## Como usar

1. Em **Matérias** (`/materias`), cadastre "Matemática" com meta de 120 minutos por semana.
2. No placar (`/`), anote 50 minutos de Matemática. O dia já vem com hoje.
3. Anote mais 40. O placar mostra:

   ```
   Matemática 90 de 120 min (75%)
   ```

Cada anotação da lista pode ser corrigida ou apagada. A semana vai de segunda a domingo, e "Semana anterior" abre as passadas. Para ir direto a uma, ponha um dia dela no endereço: <http://localhost:3000/?semana=2026-12-13> abre a semana de 07/12/2026 a 13/12/2026.

Uma matéria que tem anotações não pode ser apagada: apague ou corrija as anotações antes.

## Onde ficam os dados

No arquivo `placar-de-estudos/dados.db`, na sua pasta pessoal, fora do projeto. Para fazer uma cópia de segurança, desligue o placar e copie esse arquivo.

Para usar outro arquivo: `SQLITE_ARQUIVO=/caminho/outro.db npm run ligar`.

## Limites conhecidos

- Só abre no computador em que foi ligado, e não pelo celular nem por outro computador da rede.
- Usa sempre a porta 3000. Se ela estiver ocupada, avisa e não liga.
- A página aberta de um dia para o outro continua com o dia de ontem no campo "Dia" até ser recarregada.
- O campo "Dia" segue o formato do idioma do navegador. No resto da tela, a data é sempre como 13/12/2026.
- Se o arquivo de dados for apagado com o placar ligado, ele recomeça vazio.
- A mesma anotação corrigida em duas abas fica como a última que salvou.
- Colar um texto gigante (centenas de milhares de letras) no nome da matéria pode travar o placar por alguns segundos ou mais. Nada se perde.
- Foi testado em Linux. No Mac, ainda não. Lá, ele pode não perceber que outro programa já usa a porta 3000, e o endereço abriria esse outro programa.
- Com o placar aberto em duas abas, em casos raros o aviso do que não deu certo some, ou aparece um aviso antigo. Nada é gravado errado.

## Para mexer no código

O que ele faz está em `docs/SPEC.md`, e as escolhas feitas, em `docs/DECISOES.md`. Para testar tudo: `scripts/verificar.sh`.
