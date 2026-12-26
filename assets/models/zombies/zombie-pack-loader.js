/* Corvo Negro — animated zombie pack adapter.
 * Load after Three.js r128 and GLTFLoader, before starting the game.
 * The game owns world movement; clips are in-place.
 */
(function (root) {
  'use strict';
  const FILES = [
    'zombie_bathrobe','zombie_bloater','zombie_grocer','zombie_red_dress',
    'zombie_chef','zombie_rotten_suit','zombie_cop','zombie_overalls',
    'zombie_yellow_hoodie','zombie_butcher','zombie_runner','zombie_green_sweater',
    'zombie_office_clerk','zombie_brute','zombie_red_hoodie','zombie_ragged'
  ];
  const CLIPS = {
    idle: ['zombie idle','idle'],
    shamble: ['zombie shamble','shamble'],
    drag: ['zombie drag','drag'],
    reach: ['zombie reach','reach'],
    attack: ['zombie attack','attack']
  };
  function create(THREE, loader, scene, options) {
    options = options || {};
    const base = options.basePath || 'assets/models/zombies/rigged/';
    const cache = new Map();
    const pending = new Map();
    function load(name) {
      if (!FILES.includes(name)) return Promise.reject(new Error('Unknown zombie: ' + name));
      if (cache.has(name)) return Promise.resolve(cache.get(name));
      if (pending.has(name)) return pending.get(name);
      const task = new Promise((resolve, reject) => {
        loader.load(base + name + '.glb', gltf => {
          const model = gltf.scene;
          model.traverse(o => {
            if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
          });
          const clips = {};
          Object.keys(CLIPS).forEach(key => {
            const aliases = CLIPS[key];
            clips[key] = (gltf.animations || []).find(c =>
              aliases.some(a => c.name.toLowerCase().includes(a))
            ) || null;
          });
          const item = { scene: model, animations: clips, sourceClips: gltf.animations || [] };
          cache.set(name, item); pending.delete(name); resolve(item);
        }, undefined, err => { pending.delete(name); reject(err); });
      });
      pending.set(name, task);
      return task;
    }
    async function spawn(name, parent, height) {
      const asset = await load(name);
      const model = THREE.SkeletonUtils && THREE.SkeletonUtils.clone
        ? THREE.SkeletonUtils.clone(asset.scene) : asset.scene.clone(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = (height || size.y || 1.75) / (size.y || 1);
      model.scale.setScalar(scale);
      model.position.y = -box.min.y * scale;
      parent.add(model);
      const mixer = new THREE.AnimationMixer(model);
      const actions = {};
      Object.keys(asset.animations).forEach(key => {
        const clip = asset.animations[key];
        if (clip) actions[key] = mixer.clipAction(clip);
      });
      const actor = {
        model, mixer, actions, current: null,
        play(key, fade) {
          const next = actions[key] || actions.idle || actions.shamble;
          if (!next || actor.current === next) return;
          next.reset().fadeIn(fade == null ? .18 : fade).play();
          if (actor.current) actor.current.fadeOut(fade == null ? .18 : fade);
          actor.current = next;
        },
        update(dt) { mixer.update(Math.min(.05, Math.max(0, dt || 0))); },
        dispose() {
          parent.remove(model);
          mixer.stopAllAction();
          model.traverse(o => {
            if (o.isMesh) { o.geometry.dispose(); }
          });
        }
      };
      actor.play('idle', 0);
      return actor;
    }
    return { files: FILES.slice(), load, spawn };
  }
  root.CorvoZombiePack = { files: FILES.slice(), create };
})(window);
