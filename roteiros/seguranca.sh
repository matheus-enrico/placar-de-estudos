#!/usr/bin/env bash
# Só as páginas do próprio placar mudam os dados, e endereço que não existe leva de volta ao placar.
codigo() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
[ "$(codigo "$URL_WEB/")" = 200 ]
[ "$(codigo -X POST -H 'Origin: http://outro.example' "$URL_WEB/")" = 403 ]
[ "$(codigo -H 'Host: outro.example' "$URL_WEB/")" = 403 ]
[ "$(codigo "$URL_WEB/nada")" = 404 ]
curl -s "$URL_WEB/nada" | grep -q 'Página não encontrada'
