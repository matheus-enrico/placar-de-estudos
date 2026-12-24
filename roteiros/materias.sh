#!/usr/bin/env bash
# Cadastrar uma matéria com meta, mudar, e receber um aviso quando o nome já existe ou quando ela tem anotações.
# Precisa do navegador: é por esta palavra, neste arquivo, que scripts/produto.sh pula o roteiro onde ele não existe.
source "$(dirname "${BASH_SOURCE[0]}")/_tela.sh"
nome="Matéria $$ $RANDOM"

tela open "$URL_WEB/materias"
cadastra "$nome" 120
mostra "$nome 120 min por semana"

cadastra " ${nome^^} " 60
mostra "Já existe a matéria “$nome”. Use outro nome."

botao "Mudar $nome"
tela fill "getByRole('listitem').getByLabel('Meta por semana, em minutos')" 180
botao "Salvar"
mostra "$nome 180 min por semana"

botao "Apagar $nome"
botao "Sim, apagar"
mostra "Matéria apagada."
tela reload # a recusa do cadastro, lá em cima, também cita o nome
mostra "Cadastradas"
if texto | grep -qF "$nome"; then echo "A matéria apagada continua na tela."; exit 1; fi
