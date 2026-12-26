# Pacote de infectados animados — Corvo Negro

O ZIP enviado contém 16 modelos GLB rigados, com texturas PBR incorporadas e cinco clipes por modelo: `Zombie Idle`, `Zombie Shamble`, `Zombie Drag`, `Zombie Reach` e `Zombie Attack`.

## Estrutura esperada
Extraia o diretório `rigged/` do ZIP para:

```
assets/models/zombies/rigged/
  zombie_bathrobe.glb
  zombie_bloater.glb
  ... (16 arquivos)
```

O adaptador `zombie-pack-loader.js` carrega cada GLB por demanda, mantém cache, cria AnimationMixer por instância e expõe os movimentos. Carregue-o depois de Three.js r128 e GLTFLoader.

## Integração com a IA
- `idle`: sem alvo / aguardando.
- `shamble`: perseguição lenta.
- `drag`: variante de locomoção.
- `reach`: aproximação com braços estendidos.
- `attack`: golpe quando dentro do alcance.
- O jogo continua responsável por mover a entidade no mundo: as animações são in-place.

## Compatibilidade e desempenho
Os GLBs têm entre 7.310 e 19.839 triângulos, um mesh/material PBR e skeleton humanoide de 52 ossos. Não instancie os 16 modelos simultaneamente por padrão. Use carregamento sob demanda, limite de inimigos visíveis e descarte mixers/recursos quando os inimigos forem removidos.

## Licença
O arquivo `LICENSE.txt` do pacote declara CC0 1.0 para modelos, texturas, esqueletos, pesos e animações. O arquivo original de licença deve acompanhar os assets redistribuídos.
