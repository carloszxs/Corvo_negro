const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync(require.resolve('../index.html'), 'utf8');
const inlineScripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)]
  .map(match => match[1])
  .filter(source => source.trim());

test('HTML contém scripts inline e todos compilam sem erro de sintaxe', () => {
  assert.ok(inlineScripts.length >= 2, 'scripts inline do jogo não encontrados');
  inlineScripts.forEach((source, index) => {
    assert.doesNotThrow(
      () => new vm.Script(source, { filename: 'index.inline-' + (index + 1) + '.js' }),
      'script inline ' + (index + 1) + ' contém erro de sintaxe'
    );
  });
});

test('personagens usam geometria arredondada e preservam grupos animáveis', () => {
  assert.match(html, /const HUM_GEO=new THREE\.SphereGeometry/);
  assert.match(html, /function human\(sh,pa,sk,hr,face\)/);
  assert.match(html, /const l=\[limb\(/);
  assert.match(html, /const a=\[limb\(/);
  assert.match(html, /const o=\{g,m,ph:0,l,a\}/);
  assert.match(html, /facePlate\.position\.set\(0,1\.86,\.16\)/);
});

test('infectados recebem detalhes visuais e animação corporal', () => {
  assert.match(html, /const stains=\[/);
  assert.match(html, /function mkEnemy0\(/);
  assert.match(html, /e\.m\.rotation\.z=Math\.sin\(e\.ph\*2\)/);
});

test('o HTML mantém a inicialização do motor 3D e o laço de renderização', () => {
  assert.match(html, /THREE\.WebGLRenderer/);
  assert.match(html, /requestAnimationFrame\(loop\)/);
  assert.match(html, /R\.render\(S,cam\)/);
});

test('integra pacote local de 16 zumbis e as cinco animações na IA', () => {
  assert.match(html, /three@0\\.128\\.0\\/examples\\/js\\/loaders\\/GLTFLoader\\.js/);
  assert.match(html, /three@0\\.128\\.0\\/examples\\/js\\/utils\\/SkeletonUtils\\.js/);
  assert.match(html, /assets\\/models\\/zombies\\/rigged\\/\\+name\\+['"]\\.glb/);
  assert.match(html, /const ZOMBIE_MODELS=\\[/);
  for (const clip of ['Zombie Idle','Zombie Shamble','Zombie Drag','Zombie Reach','Zombie Attack']) assert.ok(html.includes(clip));
  assert.match(html, /new THREE\\.AnimationMixer\\(root\\)/);
  assert.match(html, /setAssetMotion\\(actor,motion\\)/);
  assert.match(html, /mantendo infectado procedural/);
});;
