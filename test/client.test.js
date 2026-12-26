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

test('integra os 16 modelos e as cinco animações na IA', () => {
  for (const name of [
    'zombie_bathrobe','zombie_bloater','zombie_grocer','zombie_red_dress',
    'zombie_chef','zombie_rotten_suit','zombie_cop','zombie_overalls',
    'zombie_yellow_hoodie','zombie_butcher','zombie_runner','zombie_green_sweater',
    'zombie_office_clerk','zombie_brute','zombie_red_hoodie','zombie_ragged'
  ]) assert.ok(html.includes("'" + name + "'"), 'modelo ausente: ' + name);
  assert.ok(html.includes('assets/models/zombies/rigged/'));
  assert.ok(html.includes('SkeletonUtils.js'));
  assert.ok(html.includes('GLTFLoader.js'));
  assert.ok(html.includes('loadCharacterAssets();'), 'GLTFLoader precisa ser inicializado antes dos spawns');
  for (const clip of ['Zombie Idle','Zombie Shamble','Zombie Drag','Zombie Reach','Zombie Attack']) assert.ok(html.includes(clip));
  assert.ok(html.includes('new THREE.AnimationMixer(root)'));
  assert.ok(html.includes("setAssetMotion(e,e.wnd>0?'attack'"));
  assert.ok(html.includes('mantendo infectado procedural'));
});
