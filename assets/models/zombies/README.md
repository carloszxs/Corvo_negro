# Zumbis animados — integração Corvo Negro

O jogo agora seleciona aleatoriamente uma das 16 variantes e carrega o GLB sob demanda. O carregamento só começa quando o infectado é criado, com cache por variante para evitar baixar repetidamente o mesmo arquivo.

## Instalação obrigatória dos binários
Extraia o ZIP de distribuição preservando a estrutura para que estes arquivos existam no repositório:
`assets/models/zombies/rigged/zombie_*.glb` (16 arquivos).

Os binários não são armazenados nesta alteração textual do GitHub. Até que a pasta `rigged/` seja enviada ao repositório, o jogo mantém o personagem procedural como fallback.

## Animações ligadas à IA
- `Zombie Idle`: infectado parado.
- `Zombie Shamble`: perseguição / caminhada.
- `Zombie Drag`: variante de locomoção quando desvia ou muda a passada.
- `Zombie Reach`: aproximação a curta distância.
- `Zombie Attack`: golpe durante a janela de ataque.

Cada inimigo recebe seu próprio clone de esqueleto e `AnimationMixer`. As animações são in-place; a IA existente continua controlando deslocamento, colisões, dano e multiplayer. O pacote não inclui clipe de morte, então a queda continua sendo aplicada pela lógica do jogo.

## Compatibilidade
Three.js r128, GLTFLoader e SkeletonUtils. O jogo carrega SkeletonUtils antes do GLTFLoader. Se o loader, a rede ou os arquivos locais falharem, o infectado procedural continua funcionando.

## Conteúdo e licença
16 GLBs com texturas PBR incorporadas, esqueleto humanoide de 52 ossos e cinco clipes por modelo. O pacote declara CC0 1.0; preserve `LICENSE.txt` junto dos arquivos.

## Testes pendentes
A sintaxe dos scripts HTML foi verificada. Ainda é necessário executar no navegador com WebGL, conferir carregamento dos arquivos locais e testar multiplayer com dois clientes.
