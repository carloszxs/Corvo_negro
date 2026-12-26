# Integração de modelos e animações

## Implementado nesta branch

- O `GLTFLoader` da mesma versão do Three.js (r128) é carregado antes da inicialização do jogo, sem bloquear o fallback se a CDN falhar.
- O modelo Realistic Zombie Man é solicitado em GLB diretamente da Mint e aplicado aos infectados já existentes e aos que surgirem depois do carregamento.
- A escala é normalizada para aproximadamente 1,9 m; materiais e meshes recebem sombras.
- O carregador detecta clips de animação caso estejam presentes e mapeia nomes contendo idle, walk, run, attack e death para `THREE.AnimationMixer`.
- Se o download, CORS ou GLTFLoader falhar, o jogo permanece jogável com o personagem procedural anterior.

## Limitação importante do arquivo atualmente integrado

O URL usado aponta para a versão estática do Realistic Zombie Man (19.762 triângulos, 1,5 MB). Ela não contém esqueleto nem clipes. Portanto, no estado atual, o infectado tem malha/texturas realistas e movimento simples de corpo/raiz, mas **não** animação esquelética de braços e pernas. A página da Mint oferece um pacote separado do mesmo personagem com 17 ossos e 16 movimentos; esse pacote precisa ser obtido e validado antes de ativar a animação completa.

## Não substituído

O protagonista continua procedural para manter as armas ligadas às mãos e preservar mira, recarga, combate e sincronização multiplayer. Um GLB estático não pode substituir os braços sem um rig compatível.

## Testes necessários ainda

- Confirmar carregamento do GLB em navegador com CORS/WebGL.
- Verificar orientação, escala e alinhamento no cenário.
- Testar performance com vários infectados.
- Integrar o pacote rigado e validar clips reais de idle/walk/run/attack/death.
- Fazer teste multiplayer real em dois navegadores.
