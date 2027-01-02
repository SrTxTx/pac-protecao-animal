#!/bin/bash
set -euo pipefail

REPOSITORIO="https://github.com/SrTxTx/pac-protecao-animal.git"
PASTA_DO_PROJETO="/opt/pac"
PASTA_DO_NODE="/opt/node"
ENDERECO="${ENDERECO:-}"

instalar_programas() {
  export DEBIAN_FRONTEND=noninteractive HOME="${HOME:-/root}"
  apt-get update
  apt-get install --yes ca-certificates curl git gnupg xz-utils
  curl -1fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt -o /etc/apt/sources.list.d/caddy-stable.list
  chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
  apt-get update
  apt-get install --yes caddy
}

instalar_node() {
  local origem="https://nodejs.org/dist/latest-v24.x"
  local processador pasta_temporaria pacote
  case "$(uname -m)" in
    x86_64) processador="x64" ;;
    aarch64) processador="arm64" ;;
    *) echo "Processador não previsto: $(uname -m)" >&2; return 1 ;;
  esac
  pasta_temporaria="$(mktemp -d)"
  curl -fsSL "$origem/SHASUMS256.txt" | grep "linux-$processador.tar.xz$" > "$pasta_temporaria/conferencia.txt"
  pacote="$(awk '{print $2}' "$pasta_temporaria/conferencia.txt")"
  curl -fsSL "$origem/$pacote" -o "$pasta_temporaria/$pacote"
  (cd "$pasta_temporaria" && sha256sum --check conferencia.txt)
  rm -rf "$PASTA_DO_NODE"
  mkdir -p "$PASTA_DO_NODE"
  tar -xJf "$pasta_temporaria/$pacote" -C "$PASTA_DO_NODE" --strip-components=1
  rm -rf "$pasta_temporaria"
}

baixar_projeto() {
  if [ -d "$PASTA_DO_PROJETO/.git" ]; then
    git -C "$PASTA_DO_PROJETO" pull --ff-only
  else
    git clone --depth 1 --filter=blob:none --sparse "$REPOSITORIO" "$PASTA_DO_PROJETO"
    git -C "$PASTA_DO_PROJETO" sparse-checkout set apps/api packages/shared servidor
  fi
  PATH="$PASTA_DO_NODE/bin:$PATH" npm --prefix "$PASTA_DO_PROJETO/apps/api" ci --omit=dev
}

ligar_servidor() {
  id pac >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin pac
  install -m 755 "$PASTA_DO_PROJETO/servidor/pac-copiar" /usr/local/bin/pac-copiar
  install -m 644 "$PASTA_DO_PROJETO/servidor/pac-respostas.service" /etc/systemd/system/pac-respostas.service
  systemctl daemon-reload
  systemctl enable pac-respostas
  systemctl restart pac-respostas
}

descobrir_endereco() {
  local ip
  if [ -z "$ENDERECO" ]; then
    ip="$(curl -4fsS --retry 10 --retry-all-errors https://checkip.amazonaws.com)"
    ENDERECO="${ip//./-}.sslip.io"
  fi
}

abrir_para_a_internet() {
  sed "s/ENDERECO_DO_SERVIDOR/$ENDERECO/" "$PASTA_DO_PROJETO/servidor/Caddyfile" > /etc/caddy/Caddyfile
  systemctl restart caddy
  if ! iptables -C INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT 2>/dev/null; then
    iptables -I INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT
  fi
  if [ -d /etc/iptables ]; then
    iptables-save > /etc/iptables/rules.v4
  fi
}

preparar() {
  instalar_programas
  instalar_node
  baixar_projeto
  ligar_servidor
  descobrir_endereco
  abrir_para_a_internet
  echo "Servidor pronto em https://$ENDERECO"
}

preparar
exit
