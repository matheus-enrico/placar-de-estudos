#!/usr/bin/env bash
# Anotar um estudo, ver o placar da semana mudar, corrigir e apagar; e não perder a matéria que tem anotações.
# Precisa do navegador: é por esta palavra, neste arquivo, que scripts/produto.sh pula o roteiro onde ele não existe.
source "$(dirname "${BASH_SOURCE[0]}")/_tela.sh"
nome="Estudo $$ $RANDOM"

tela open "$URL_WEB/materias"
cadastra "$nome" 120
mostra "$nome 120 min por semana"

tela goto "$URL_WEB/?semana=2026-12-09"
mostra "Semana de 07/12/2026 a 13/12/2026"
mostra "$nome 0 de 120 min (0%)"
tela select "getByLabel('Matéria')" "$nome"
tela fill "getByLabel('Minutos')" 0
tela fill "getByLabel('Dia')" 2026-12-13
botao "Anotar"
mostra "Escreva os minutos com um número inteiro de 1 a 1440."
tela fill "getByLabel('Minutos')" 90
botao "Anotar"
mostra "$nome 90 de 120 min (75%)"

botao "Corrigir $nome, 90 min em 13/12/2026"
tela fill "getByRole('listitem').getByLabel('Minutos')" 150
botao "Salvar"
mostra "$nome 150 de 120 min (125%)"

tela goto "$URL_WEB/materias"
botao "Apagar $nome"
botao "Sim, apagar"
mostra "“$nome” não foi apagada porque tem 1 anotação."

tela goto "$URL_WEB/?semana=2026-12-09"
botao "Apagar $nome, 150 min em 13/12/2026"
botao "Sim, apagar"
mostra "$nome 0 de 120 min (0%)"
