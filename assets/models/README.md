# Modelos 3D do Corvo Negro

## Integração atual

O jogo agora tenta carregar automaticamente o modelo **Realistic Zombie Man** em GLB diretamente da fonte Mint quando o navegador inicia. O arquivo tem aproximadamente 1,5 MB, 19.762 triângulos e texturas incorporadas. A licença publicada é CC0 1.0, permitindo uso comercial e redistribuição sem atribuição. Fonte e ficha técnica: https://mint.gg/free-3d-models/realistic-zombie-man

URL usada pelo carregador:
https://mint.gg/free-3d-models/download/realistic-zombie-man.glb

O modelo estático é usado apenas para os infectados. O carregador mantém o personagem procedural como fallback se o CDN, o CORS ou o download falhar. O carregador também reconhece clipes de animação caso a origem passe a entregar um GLB animado, mas o GLB estático atualmente referenciado não contém rig nem clipes.

## Próximo passo para animação esquelética completa

A página da Mint oferece separadamente um pacote gratuito do mesmo zumbi com esqueleto de 17 ossos e 16 movimentos. Esse pacote não é o mesmo arquivo GLB estático usado agora. Ele ainda precisa ser obtido e validado antes de substituir a URL atual. Não declarar animação esquelética pronta até verificar os clipes reais.

## Personagem do jogador

O protagonista continua com o modelo procedural original para preservar braços, armas, mira, recarga e controles. Substituí-lo por um GLB estático sem rig de mãos faria as armas deixarem de acompanhar corretamente os braços.

## Dependências

- Three.js r128
- GLTFLoader r128 carregado por CDN
- Acesso à internet no primeiro carregamento do modelo
- Se o modelo externo não carregar, o jogo continua com o personagem procedural
