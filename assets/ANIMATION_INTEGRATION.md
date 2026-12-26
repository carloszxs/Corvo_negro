# Plano de integração de modelos e animações

## Estado do código atual

O personagem principal, o companheiro e os inimigos ainda são montados proceduralmente em `index.html`. As animações atuais movimentam membros por rotação de grupos Three.js; isso não é uma animação esquelética de um GLB.

## Etapas obrigatórias antes de ativar modelos

1. Adicionar os GLBs licenciados em `assets/models/` e confirmar os clipes reais com um inspetor glTF.
2. Carregar `GLTFLoader` e `SkeletonUtils` da mesma versão do Three.js usada pelo jogo (r128).
3. Clonar personagens com `THREE.SkeletonUtils.clone` para preservar corretamente os esqueletos.
4. Criar um `THREE.AnimationMixer` por instância e liberar mixers/recursos quando inimigos forem removidos.
5. Mapear os clipes reais para estados: parado, caminhada, corrida, ataque, reação a dano e morte.
6. Fazer transições com fade para evitar cortes bruscos; não misturar animação procedural antiga com os mesmos ossos do rig.
7. Calibrar escala, eixo frontal, origem nos pés, cápsula de colisão e posição da arma.
8. Testar desktop e celular, inclusive FPS e memória com vários inimigos na cena.
9. No multiplayer, sincronizar estado/posição e estado lógico da animação, não transmitir cada osso pela rede.

## Critério para remover o fallback

Só remover os personagens procedurais depois que o modelo local carregar sem rede externa, todos os clipes necessários forem encontrados e uma sessão de jogo real for validada. Se faltar o GLB ou algum clipe, manter o fallback procedural.
