# Servidor das respostas na Oracle

O site e o jogo continuam no GitHub Pages. Esta máquina só recebe as respostas dos jogadores. O painel não fica na internet: você baixa as respostas e abre o painel no seu computador.

Os nomes dos botões abaixo são os da tela em inglês da Oracle e podem mudar.

## Antes de ligar

- Combine com o professor e a escola se a coleta precisa de autorização. O documento do PAC pede parecer jurídico antes de publicar a coleta.
- Crie a máquina perto do dia da aplicação. A Oracle pode recolher máquinas gratuitas que passam 7 dias quase sem uso.
- Depois de ligado, o jogo conta as respostas de qualquer pessoa que jogar, não só as da turma.

## 1. Criar a conta

Crie a conta em <https://www.oracle.com/cloud/free/>. Escolha com cuidado a região (*Home Region*): a máquina gratuita só pode ser criada nela.

## 2. Criar a máquina

No menu, abra **Compute → Instances → Create instance** e escolha:

| Campo | O que escolher |
|---|---|
| Image | Canonical Ubuntu 24.04 (não a versão *Minimal*) |
| Shape | VM.Standard.E2.1.Micro, com o selo *Always Free-eligible* |
| Networking | Rede nova com *public subnet* e *public IPv4 address* |
| Add SSH keys | *Generate a key pair for me* e depois **Save private key** |
| Advanced options → Initialization script | O arquivo `servidor/preparar-maquina.sh` |

Guarde o arquivo da chave em uma pasta só sua. Ele abre a máquina: não mande para ninguém e não coloque na pasta do projeto.

Se aparecer *Out of capacity*, tente outro *Availability domain* ou espere algumas horas.

## 3. Abrir as portas

Na página da máquina, abra a *subnet*, depois a *Security List* e **Add Ingress Rules**. Crie duas regras iguais, uma com a porta `80` e outra com a `443`:

| Campo | Valor |
|---|---|
| Source CIDR | `0.0.0.0/0` |
| IP Protocol | TCP |
| Destination Port Range | `80` na primeira e `443` na segunda |

## 4. Conferir

A instalação demora alguns minutos. O endereço usa o IP público da máquina com traços no lugar dos pontos. Para o IP `203.0.113.10`, abra:

<https://203-0-113-10.sslip.io>

Deve aparecer "Servidor das respostas de Guardiões de Quatro Patas".

Se não aparecer, entre na máquina e leia o registro da instalação:

```sh
ssh -i C:/caminho/da/chave.key ubuntu@203.0.113.10
sudo tail -n 50 /var/log/cloud-init-output.log
```

## 5. Ligar o jogo

No GitHub, abra o repositório em **Settings → Secrets and variables → Actions → Variables → New repository variable**:

| Name | Value |
|---|---|
| `ENDERECO_DOS_DADOS` | `https://203-0-113-10.sslip.io` |

Depois abra **Actions → Publicar o site no GitHub Pages → Run workflow**. Em cerca de dois minutos, a tela inicial do jogo passa a avisar sobre o envio e a deixar cada pessoa recusar.

Para desligar a coleta, apague a variável e publique de novo.

## 6. Baixar e ver os resultados

Na pasta do projeto:

```sh
npm --prefix apps/api run baixar -- 203.0.113.10 C:/caminho/da/chave.key
npm --prefix apps/api run resultados
```

O painel abre em <http://localhost:3333>. Cada download também guarda uma cópia com a data em `apps/api/dados/servidor/copias`, que não vai para o GitHub. Baixe logo depois de cada aplicação.

## Atualizar o servidor

```sh
ssh -i C:/caminho/da/chave.key ubuntu@203.0.113.10
sudo bash /opt/pac/servidor/preparar-maquina.sh
```
