# Corvo Negro Online

Survival horror 3D no navegador, com multiplayer real para **2 jogadores** (Node.js + Socket.IO).
Para mudar o limite, defina a variável de ambiente `MAX_PLAYERS` (padrão 2).

## Rodar no seu computador
```
npm install
npm start
```
Abra `http://localhost:3000`. Para amigos na mesma rede Wi-Fi, use `http://IP-DO-SEU-COMPUTADOR:3000`.

## Publicar com um clique (Render)
Suba esta pasta para um repositório do GitHub e, no Render, escolha **New > Blueprint** apontando para ele. O arquivo `render.yaml` já configura tudo. O endereço que o Render gerar é o link do jogo.

## Jogar em redes diferentes (internet)
O servidor precisa estar num endereço público. Duas opções:
1. **Hospedar** (Render, Railway, Fly.io, etc.): crie um serviço web Node, comando de build `npm install`, comando de início `npm start`. A porta vem da variável `PORT`. Todos abrem o endereço público (https). WebSocket já funciona nesses serviços.
2. **Túnel temporário**: com o servidor rodando, execute `npx cloudflared tunnel --url http://localhost:3000` (ou `ngrok http 3000`) e compartilhe o endereço gerado.

Se abrir o `index.html` de outro lugar (outro site ou arquivo local), preencha o campo "Servidor (opcional)" do menu com o endereço do servidor.

## Como funciona
- **CRIAR MUNDO** gera um código de 6 caracteres. Quem cria é o anfitrião e inicia a partida.
- **ENTRAR EM UM MUNDO** valida o código na hora; se não existir, mostra "CÓDIGO INVÁLIDO".
- O anfitrião roda os inimigos, as missões, o dia e a noite e os itens, e envia o estado do mundo 10 vezes por segundo. Cada jogador envia sua posição e animação cerca de 15 vezes por segundo.
- O anfitrião pode expulsar jogadores. Se ele sair, o próximo jogador da sala vira anfitrião e o mundo continua.
- Jogar sozinho continua funcionando sem servidor.
