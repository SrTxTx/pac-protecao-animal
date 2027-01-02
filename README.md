# Guardiões de Quatro Patas

Projeto do PAC III da Católica de Santa Catarina. Reúne o site Adote em Jaraguá, que divulga os cães e gatos para adoção da FUJAMA, e o jogo de navegador Guardiões de Quatro Patas, que ensina a ajudar um animal sem se arriscar.

Este não é o site oficial da FUJAMA nem da Prefeitura de Jaraguá do Sul.

- Site: https://srtxtx.github.io/pac-protecao-animal/
- Jogo: https://srtxtx.github.io/pac-protecao-animal/jogo/

## O que há em cada pasta

| Pasta | O que é |
|---|---|
| `apps/site` | Site de adoção e a Área da equipe (`cadastro.html`) |
| `apps/game` | Jogo 2D, feito com Phaser e TypeScript |
| `apps/api` | Servidor que guarda as estatísticas anônimas das partidas |
| `apps/panel` | Painel que mostra essas estatísticas |
| `packages/shared` | Tipos usados pelo jogo, pelo servidor e pelo painel |
| `servidor` | Instalação do servidor em uma máquina na internet |

O jogo publicado só envia estatísticas quando a variável `ENDERECO_DOS_DADOS` do repositório tem o endereço de um servidor, e cada pessoa pode recusar na tela inicial. O passo a passo está em [servidor/COMO-PREPARAR.md](servidor/COMO-PREPARAR.md). O painel só funciona no computador de quem o abre.

## Como rodar

É preciso ter o Node.js 24 ou mais novo. Cada app instala as próprias dependências:

```sh
npm --prefix apps/game ci
npm --prefix apps/site ci
npm --prefix apps/api ci
npm --prefix apps/panel ci
```

| Para abrir | Comando | Endereço |
|---|---|---|
| Jogo | `npm --prefix apps/game run dev` | http://localhost:5173 |
| Site | `npm --prefix apps/site run dev` | http://localhost:5174 |
| Painel com dados de exemplo | `npm --prefix apps/api run exemplo` | http://localhost:3333 |
| Painel com as partidas deste computador | `npm --prefix apps/api start` | http://localhost:3333 |
| Painel com as respostas baixadas do servidor | `npm --prefix apps/api run resultados` | http://localhost:3333 |

O site e o painel precisam das dependências do jogo instaladas, porque usam dados e desenhos dele.

## Testes

```sh
npm --prefix apps/game test
npm --prefix apps/site test
npm --prefix apps/api test
npm --prefix apps/panel test
```

## Publicação

Cada envio para a `main` confere os tipos e roda os testes dos quatro apps. Se tudo passar, o site e o jogo são compilados e publicados no GitHub Pages.

## Lista de animais

Cada animal tem uma página própria em `animal/<id>.html`, criada na compilação do site, para o link compartilhado mostrar a foto e o nome dele.

Os animais, as fotos e as informações vêm da [página de adoção da FUJAMA](https://www.jaraguadosul.sc.gov.br/fujama/adote-um-amigo). A equipe acrescenta, edita e retira animais pela Área da equipe, e cada mudança publica o site de novo. O jogo lê a mesma lista e conta quando um animal já foi adotado. Os casos vividos no jogo foram criados para ele.
