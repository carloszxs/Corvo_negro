# Modelos 3D do Corvo Negro

Esta pasta reserva os modelos locais do jogo. Os arquivos binários GLB ainda precisam ser baixados da fonte e incluídos no repositório; não foram copiados automaticamente porque o ambiente de edição não conseguiu baixar os arquivos de origem. Não use links externos como dependência obrigatória em produção.

## Modelo de zumbi escolhido

- Arquivo esperado: `zombie-male.glb`
- Fonte: https://models.codelove.in/models/q-animated-characters-zombie-male/
- Formato: glTF 2.0 binário (GLB)
- Tamanho informado pelo autor do catálogo: 188 KB
- Rig: humanoide
- Animações anunciadas: Idle, Look around, Talk, Thoughtful, Wave, Cheer, Clap, Dance, Walk e Run
- Licença informada: CC0 1.0; uso comercial permitido, sem atribuição obrigatória.

## Pacote de zumbis com animações de horror

Alternativa recomendada para substituir o visual genérico por infectados variados:
https://polyyai.itch.io/3d-zombies-pack

O pacote anuncia 16 zumbis rigados, 52 ossos humanoides e cinco clipes por personagem: Idle, Shamble, Drag, Reach e Attack. Licença anunciada: CC0. Baixe o pacote e coloque os GLBs nesta pasta, preservando os nomes originais e atualizando `manifest.json`.

## Regras para inclusão

1. Incluir o arquivo de licença ou uma cópia do texto CC0 junto ao pacote baixado.
2. Não renomear arquivos sem atualizar `manifest.json`.
3. Confirmar que o GLB contém malha, armature e clipes de animação antes de integrar.
4. Otimizar texturas e polígonos para WebGL/mobile.
5. Manter o modelo procedural como fallback até validar carregamento, escala, orientação, colisão e animações no jogo.

**Estado atual:** documentação e manifesto adicionados; GLBs binários não incluídos ainda.
