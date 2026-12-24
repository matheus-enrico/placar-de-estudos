#!/usr/bin/env bash
# Uma cópia descartável do commit atual, para REVIEW e SEC rodarem o que quiserem sem tocar no projeto.
# Uso: scripts/copia.sh <nome>      mostra a pasta. Sem "origin": nada do que se faz lá chega ao projeto ou ao GitHub.
# A cópia se basta: não depende da pasta do projeto. BASE_REF diz desde que commit olhar; sem ele, desde a main.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/partes.sh"
[[ ${1:-} =~ ^[A-Z]+$ ]] || { echo "Uso: scripts/copia.sh <NOME>" >&2; exit 1; }
cd "$(git rev-parse --show-toplevel)"
# Rodar daqui de dentro apagaria a cópia em uso: no primeiro ensaio com ela, um revisor fez isso e ficou sem nada.
case $PWD in "$HOME"/revisao/*) echo "$PWD já é a cópia. Trabalhe aqui." >&2; echo "$PWD"; exit 0 ;; esac
[ -z "$(git status --porcelain)" ] || { echo "Há mudança sem commit: a cópia só leva o que está no commit." >&2; exit 1; }
pasta=$HOME/revisao/$1 base=$(git merge-base "${BASE_REF:-$(base_da_mudanca)}" HEAD) commit=$(git rev-parse HEAD)
rm -rf "${pasta:?}"
mkdir -p "$HOME/revisao"
git clone -q --shared --no-checkout . "$pasta"
git -C "$pasta" remote remove origin
git -C "$pasta" update-ref refs/esteira/base "$base"
git -C "$pasta" -c advice.detachedHead=false checkout -q --detach "$commit"
git -C "$pasta" repack -a -d -q
rm -f "$pasta/.git/objects/info/alternates"
echo "$pasta"
