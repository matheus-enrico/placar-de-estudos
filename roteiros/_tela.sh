#!/usr/bin/env bash
# Peças dos outros roteiros: abrir a tela, mexer nela e conferir o que aparece.
sessao="roteiro$$"
trap 'navegador close -s="$sessao" > /dev/null 2>&1 || true; rm -rf "$pasta"' EXIT
pasta=$(mktemp -d)
cd "$pasta" # o navegador deixa arquivos onde é chamado

# O navegador responde "### Error" sem sair com erro.
tela() {
  local saida
  saida=$(navegador "$@" -s="$sessao" 2>&1) || { echo "$saida"; return 1; }
  if grep -q '^### Error' <<< "$saida"; then echo "$saida"; return 1; fi
}
texto() { navegador eval "() => document.querySelector('main').innerText.replace(/\s+/g, ' ')" -s="$sessao"; }
mostra() { # mostra <texto>: espera até 5 segundos por ele
  for _ in {1..20}; do
    if texto | grep -qF -- "$1"; then return 0; fi
    sleep 0.2
  done
  echo "Não apareceu: $1"; texto; return 1
}
botao() { tela click "getByRole('button', { name: '$1', exact: true })"; }
cadastra() { # cadastra <nome> <meta>
  tela goto "$URL_WEB/materias"
  tela fill "getByLabel('Nome')" "$1"
  tela fill "getByLabel('Meta por semana, em minutos')" "$2"
  botao "Cadastrar matéria"
}
