#!/usr/bin/env bash
# ferramentas/conferir.sh — greps de conformidade do protótipo BF&CO. Class (PLANO §6 E0; DS §11.4).
# Falha (exit 1) se encontrar:
#   1. literal de cor (#hex, rgb/rgba), raio ou sombra em css/*.css fora de design-system.css, marca-rede.css e
#      acessibilidade.css (os três arquivos autorizados: fundação, white label e acessibilidade pessoal, E11a)
#   2. innerHTML em js/ fora de js/core/dom.js (e em index.html)
#   3. http:// ou https:// em index.html, css/ ou js/ (nenhum recurso externo)
#   4. type="module" ou fetch( em index.html ou js/
#   extras: literal #hex de 6 dígitos em index.html e js/; handler inline on*=; @import; fontes ausentes
# Uso: bash ferramentas/conferir.sh   (Git Bash no Windows, bash/zsh no macOS e Linux)
set -u
cd "$(dirname "$0")/.." || exit 2

erros=0
falha() { erros=$((erros + 1)); printf 'ERRO  %s\n' "$1"; }
ok()    { printf 'OK    %s\n' "$1"; }

# checar <descrição> <padrão ERE> <arquivos...>: falha se o padrão aparecer em algum arquivo
checar() {
  local desc="$1" padrao="$2"; shift 2
  [ "$#" -eq 0 ] && { ok "$desc (nenhum arquivo a conferir)"; return; }
  local achados
  achados=$(grep -nE -- "$padrao" "$@" 2>/dev/null)
  if [ -n "$achados" ]; then
    falha "$desc"
    printf '%s\n' "$achados" | sed 's/^/        /'
  else
    ok "$desc"
  fi
}

# --- arquivos ---
css_telas=()
while IFS= read -r f; do css_telas+=("$f"); done < <(find css -name '*.css' ! -name 'design-system.css' ! -name 'marca-rede.css' ! -name 'acessibilidade.css' 2>/dev/null | sort)
js_todos=()
while IFS= read -r f; do js_todos+=("$f"); done < <(find js -name '*.js' 2>/dev/null | sort)
js_sem_dom=()
for f in "${js_todos[@]}"; do [ "$f" != "js/core/dom.js" ] && js_sem_dom+=("$f"); done
html_entrada=()
[ -f index.html ] && html_entrada+=(index.html)

echo "== 1. Literais fora da fundação (css/ exceto design-system.css, marca-rede.css e acessibilidade.css) =="
checar "sem cor hexadecimal literal"            '#[0-9a-fA-F]{3,8}\b'              "${css_telas[@]}"
checar "sem rgb()/rgba() literal"               'rgba?\('                           "${css_telas[@]}"
checar "sem border-radius numérico literal"     'border-radius:[[:space:]]*[0-9]'   "${css_telas[@]}"
checar "sem box-shadow com valor literal"       'box-shadow:[[:space:]]*[0-9i#r-]'  "${css_telas[@]}"
checar "sem cor hexadecimal em index.html"      '#[0-9a-fA-F]{6}\b'                 "${html_entrada[@]}"
checar "sem cor hexadecimal em js/"             '#[0-9a-fA-F]{6}\b'                 "${js_todos[@]}"

echo "== 2. Segurança de DOM =="
checar "innerHTML só em js/core/dom.js"         'innerHTML'                         "${js_sem_dom[@]}" "${html_entrada[@]}"
checar "sem handler inline on*= em index.html"  '<[^>]+[[:space:]]on[a-z]+='        "${html_entrada[@]}"
checar "sem document.write"                     'document\.write'                   "${js_todos[@]}" "${html_entrada[@]}"

echo "== 3. Sem recurso externo =="
# O namespace XML do SVG (www.w3.org/2000/svg) é um identificador exigido por createElementNS, não um recurso baixado: fica fora da regra.
achados_url=$(grep -nE -- "https?://" "${html_entrada[@]}" "${js_todos[@]}" $(find css -name "*.css" 2>/dev/null | sort) 2>/dev/null | grep -v "www\.w3\.org/2000/svg")
if [ -n "$achados_url" ]; then falha "sem http:// ou https:// em index.html, css/ e js/"; printf "%s\n" "$achados_url" | sed "s/^/        /"; else ok "sem http:// ou https:// em index.html, css/ e js/ (só o namespace XML do SVG)"; fi
checar "sem @import em css/"                    '@import'                           $(find css -name '*.css' 2>/dev/null | sort)

echo "== 4. Scripts clássicos, sem rede =="
checar "sem type=\"module\""                    'type="module"'                     "${html_entrada[@]}" "${js_todos[@]}"
checar "sem fetch("                             '\bfetch\('                         "${html_entrada[@]}" "${js_todos[@]}"
checar "sem XMLHttpRequest / import()"          'XMLHttpRequest|\bimport\('         "${html_entrada[@]}" "${js_todos[@]}"

echo "== 5. Fontes e marca empacotadas =="
for f in assets/fonts/Tinos-Regular.woff2 assets/fonts/Tinos-Bold.woff2 assets/fonts/Tinos-Italic.woff2 \
         assets/fonts/IBMPlexSans-Variable.woff2 assets/fonts/IBMPlexSans-Italic.woff2 \
         assets/fonts/IBMPlexMono-Regular.woff2 assets/fonts/IBMPlexMono-Medium.woff2 \
         assets/fonts/MaterialSymbolsOutlined-Variable.woff2 \
         assets/fonts/LICENSE-IBM-Plex-OFL.txt assets/fonts/LICENSE-Tinos-OFL.txt assets/fonts/LICENSE-Material-Symbols-Apache-2.0.txt \
         assets/brand/bfco-monograma.svg assets/brand/favicon.svg assets/brand/bfco-logo-navy.png assets/brand/bfco-logo-branco.png assets/brand/bfco-logo-preto.png \
         assets/brand/rede-exemplo-simbolo.svg css/marca-rede.css css/acessibilidade.css; do
  if [ -s "$f" ]; then ok "presente: $f"; else falha "ausente ou vazio: $f"; fi
done
for f in assets/fonts/*.woff2; do
  if [ "$(head -c 4 "$f")" = "wOF2" ]; then :; else falha "não é woff2: $f"; fi
done

echo
if [ "$erros" -gt 0 ]; then
  printf 'FALHOU: %d problema(s).\n' "$erros"; exit 1
fi
echo "TUDO CERTO."
