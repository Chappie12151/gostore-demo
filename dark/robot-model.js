/* Original procedural GoStore mascot. Three.js is vendored locally (MIT).
   All visible parts are meshes; reference PNG is only a WebGL fallback. */
import * as THREE from './vendor/three.module.js';

const clamp = THREE.MathUtils.clamp;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function roundedShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y); return s;
}

function panel(w, h, r, depth, material) {
  const g = new THREE.ExtrudeGeometry(roundedShape(w, h, r), {
    depth, steps: 1, bevelEnabled: true, bevelThickness: .025,
    bevelSize: .025, bevelSegments: 3, curveSegments: 20
  });
  return new THREE.Mesh(g, material);
}

function studioEnvironment(renderer) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#b9c7df'); bg.addColorStop(.5, '#343d52'); bg.addColorStop(1, '#111621');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 512);
  // Broad softboxes give the rounded shell real, view-dependent reflections.
  ctx.filter = 'blur(16px)';
  ctx.fillStyle = '#ffffff'; ctx.fillRect(130, 60, 145, 210);
  ctx.fillStyle = '#d5e5ff'; ctx.fillRect(680, 100, 90, 260);
  ctx.fillStyle = '#fff1d9'; ctx.fillRect(410, 10, 260, 45);
  const tex = new THREE.CanvasTexture(c); tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex);
  tex.dispose(); pmrem.dispose(); return env;
}

function makeBadge() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#081d55'; ctx.fillRect(0, 0, 512, 192);
  ctx.font = '700 105px Segoe UI, Arial, sans-serif'; ctx.textBaseline = 'middle';
  const a = ctx.measureText('Go').width, b = ctx.measureText('store').width;
  const x = (512 - a - b) / 2;
  ctx.fillStyle = '#f26c26'; ctx.fillText('Go', x, 98);
  ctx.fillStyle = '#ffffff'; ctx.fillText('store', x + a, 98);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Front surfaces follow the same shell equation. Flat plates used in the first
// prototype intersected the shell and changed the reference mascot's face.
function shellDepth(x, y) {
  const yn = clamp(y / 1.1, -1, 1);
  const radius = Math.sqrt(Math.max(0, 1 - yn * yn)) * (1.055 - .055 * yn);
  return Math.sqrt(Math.max(0, radius * radius - x * x)) * .83;
}

function faceContour(angle, scale = 1) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [Math.sign(c) * Math.pow(Math.abs(c), .84) * .775 * scale,
    .17 + Math.sign(s) * Math.pow(Math.abs(s), .9) * (s > 0 ? .485 : .405) * scale];
}

function curvedFace(material, scale, offset) {
  const vertices = [], uv = [], indices = [], rings = 18, segments = 96;
  for (let r = 0; r <= rings; r++) {
    for (let i = 0; i <= segments; i++) {
      const [cx, cy] = faceContour(i / segments * Math.PI * 2, scale);
      const x = cx * r / rings, y = .17 + (cy - .17) * r / rings;
      vertices.push(x, y, shellDepth(x, y) + offset);
      uv.push(x / 1.6 + .5, (y - .17) / 1.1 + .5);
      if (r < rings && i < segments) {
        const a = r * (segments + 1) + i, b = a + segments + 1;
        indices.push(a, b, b + 1, a, b + 1, a + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, material);
}

function surfaceLine(points, material, thickness = .006) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 72, thickness, 6, false), material);
}

export function buildRobot() {
  const root = new THREE.Group(); root.name = 'GoStore articulated mascot';
  const pearl = new THREE.MeshPhysicalMaterial({ color: '#eee3d7', metalness: .08, roughness: .29, clearcoat: .85, clearcoatRoughness: .19, envMapIntensity: .85 });
  const silver = new THREE.MeshStandardMaterial({ color: '#929ba7', metalness: .88, roughness: .22 });
  const dark = new THREE.MeshPhysicalMaterial({ color: '#010204', metalness: .05, roughness: .14, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .65 });
  const jointMat = new THREE.MeshStandardMaterial({ color: '#151a23', metalness: .65, roughness: .28 });
  const orange = new THREE.MeshStandardMaterial({ color: '#f26c26', emissive: '#e85a14', emissiveIntensity: 2.4, roughness: .25 });
  const white = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const sphere = new THREE.SphereGeometry(1, 64, 48);
  function ellipsoid(parent, material, scale, position) {
    const m = new THREE.Mesh(sphere, material); m.scale.set(...scale); m.position.set(...position); parent.add(m); return m;
  }
  // Egg silhouette: narrower crown, fuller lower shell, not a rectangular bot.
  const points = [];
  // End the shell at the engine collar: a complete sphere hid the hover ring.
  const bottomAngle = Math.acos(.96 / 1.1);
  for (let i = 0; i <= 64; i++) {
    const a = bottomAngle + (Math.PI - bottomAngle) * i / 64, y = -Math.cos(a);
    points.push(new THREE.Vector2(Math.sin(a) * (1.055 - .055 * y), y * 1.1));
  }
  const shell = new THREE.Mesh(new THREE.LatheGeometry(points, 80), pearl);
  shell.scale.z = .83; root.add(shell);

  // Small champagne crown seam, rather than a metal ring around the head.
  const seamMat = new THREE.MeshStandardMaterial({ color: '#b6a48e', metalness: .5, roughness: .4 });
  const crown = [];
  for (let i = 0; i <= 40; i++) {
    const x = -.43 + .86 * i / 40, y = .86 + .135 * Math.pow(Math.abs(x / .43), 5);
    crown.push(new THREE.Vector3(x, y, shellDepth(x, y) + .004));
  }
  root.add(surfaceLine(crown, seamMat, .004));
  const face = new THREE.Group(); root.add(face);
  face.add(curvedFace(silver, 1.025, .018));
  face.add(curvedFace(jointMat, .987, .030));
  face.add(curvedFace(dark, .967, .041));
  // Eyes have geometry, so rotation, blink and expression share the 3D face.
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(side * .31, .20, shellDepth(side * .31, .20) + .06);
    eye.rotation.y = side * .28; face.add(eye);
    // A single deforming LED shape blends oval -> happy crescent continuously.
    const eyeGeometry = new THREE.BufferGeometry();
    eyeGeometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(50 * 3), 3));
    const eyeIndices = [];
    for (let i = 0; i < 24; i++) eyeIndices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    eyeGeometry.setIndex(eyeIndices);
    const led = new THREE.Mesh(eyeGeometry, white); eye.add(led);
    eyes.push({ pivot: eye, geometry: eyeGeometry, side });
  }

  const badgeZ = shellDepth(0, -.59);
  const badgeBorder = panel(.65, .225, .05, .012, silver);
  badgeBorder.position.set(0, -.59, badgeZ + .012); root.add(badgeBorder);
  const badge = panel(.615, .197, .045, .012, new THREE.MeshStandardMaterial({ color: '#071b4e', roughness: .3, metalness: .2 }));
  badge.position.set(0, -.59, badgeZ + .045); root.add(badge);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(.58, .178), new THREE.MeshBasicMaterial({ map: makeBadge(), toneMapped: false }));
  label.position.set(0, -.59, badgeZ + .084); root.add(label);

  const arms = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group(); shoulder.position.set(side * 1.00, -.16, .0); root.add(shoulder);
    const joint = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .15, 32), jointMat);
    joint.rotation.z = Math.PI / 2; shoulder.add(joint);
    const pivot = new THREE.Group(); pivot.position.x = side * .08; shoulder.add(pivot);
    // Tapered flippers, with the reference's upper inset and lower thruster port.
    const arm = ellipsoid(pivot, pearl, [.185, .47, .19], [side * .045, -.27, .04]);
    arm.rotation.z = side * .07;
    const inset = ellipsoid(pivot, pearl.clone(), [.135, .20, .025], [side * .045, -.055, .211]);
    inset.material.color.set('#e5d7c8');
    const port = ellipsoid(pivot, seamMat, [.036, .079, .012], [side * .045, -.57, .199]);
    ellipsoid(pivot, orange, [.023, .058, .014], [side * .045, -.57, .21]);
    const ear = ellipsoid(root, pearl, [.025, .09, .065], [side * 1.003, .18, .15]);
    arms.push({ pivot, side });
  }

  const base = new THREE.Mesh(new THREE.CylinderGeometry(.61, .48, .09, 64), new THREE.MeshStandardMaterial({ color: '#f26c26', roughness: .25, metalness: .55 }));
  base.position.y = -.97; root.add(base);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.47, .035, 12, 80), orange);
  ring.rotation.x = Math.PI / 2; ring.position.y = -1.035; root.add(ring);
  const engine = new THREE.Mesh(new THREE.CylinderGeometry(.46, .43, .024, 64), new THREE.MeshBasicMaterial({ color: '#fff0b1', toneMapped: false }));
  engine.position.y = -1.046; root.add(engine);
  return { root, arms, eyes, orange };
}

export function mountRobot(host, { small = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0, 0); renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.className = 'robot-canvas';
  const scene = new THREE.Scene(), env = studioEnvironment(renderer); scene.environment = env.texture;
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 30);
  camera.position.set(0, .16, 6.0); camera.lookAt(0, -.04, 0);
  scene.add(new THREE.HemisphereLight('#f4f5ff', '#6b4631', 1.2));
  const key = new THREE.DirectionalLight('#fff4e5', 2.8); key.position.set(-3, 5, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#bfd6ff', 1.6); rim.position.set(3, 2, -3); scene.add(rim);
  const fill = new THREE.DirectionalLight('#ffffff', .55); fill.position.set(2, 0, 4); scene.add(fill);
  const robot = buildRobot(); scene.add(robot.root);
  const glow = new THREE.PointLight('#f26c26', 1.5, 3); glow.position.set(0, -1.1, .25); robot.root.add(glow);

  const shadowCanvas = document.createElement('canvas'); shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext('2d'), gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(5,12,25,.32)'); gradient.addColorStop(1, 'rgba(5,12,25,0)');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .45), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false }));
  shadow.position.set(0, -1.38, -.1); scene.add(shadow);
  host.appendChild(renderer.domElement);
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize); observer.observe(host); resize();
  let lookingX = 0, lookingY = 0, sleepBlend = 0, expression = 0, lost = false;
  renderer.domElement.addEventListener('webglcontextlost', e => {
    e.preventDefault(); lost = true; host.classList.remove('robot-live');
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => { lost = false; host.classList.add('robot-live'); });
  return {
    render(t, dt, state) {
      if (lost) return;
      const blend = 1 - Math.exp(-5 * dt);
      lookingX += ((state.reduced ? 0 : state.lookX) - lookingX) * blend;
      lookingY += ((state.reduced ? 0 : state.lookY) - lookingY) * blend;
      sleepBlend += ((state.sleeping ? 1 : 0) - sleepBlend) * (1 - Math.exp(-2 * dt));
      const time = state.reduced ? 0 : t;
      const cycle = (time + (small ? .25 : 0)) % 14;
      const welcome = smooth(.8, 2.0, cycle) * (1 - smooth(4.5, 6.0, cycle));
      const wave = welcome * (1 - sleepBlend);
      robot.root.position.y = state.reduced ? 0 : Math.sin(time * 1.7) * .045;
      robot.root.rotation.set(lookingY * .045 + sleepBlend * .08, .035 + lookingX * .14, Math.sin(time * 1.1) * .009 + wave * .025);
      robot.arms.forEach(({ pivot, side }) => {
        pivot.rotation.z = side * .09 + (side === -1 ? -wave * (1.65 + Math.sin(time * 5.5) * .13) : wave * .07);
        pivot.rotation.x = Math.sin(time * 1.7 + side) * .018 - wave * .06;
      });
      const blinkPhase = time % 4.9;
      const blink = smooth(4.42, 4.51, blinkPhase) * (1 - smooth(4.54, 4.67, blinkPhase));
      expression += ((state.reduced ? 0 : welcome) - expression) * (1 - Math.exp(-4 * dt));
      robot.eyes.forEach(({ pivot, geometry, side }) => {
        pivot.scale.y = Math.max(.055, 1 - blink * .95 - sleepBlend * .94);
        pivot.position.x = side * .31 + lookingX * .012;
        const pos = geometry.attributes.position;
        for (let i = 0; i <= 24; i++) {
          const u = i / 12 - 1, curve = Math.sqrt(Math.max(0, 1 - u * u));
          const x = u * (.098 + expression * .038);
          const ovalTop = .151 * curve, ovalBottom = -.151 * curve;
          const smileTop = .103 * curve - .025, smileBottom = .053 * curve - .025;
          pos.setXYZ(i * 2, x, THREE.MathUtils.lerp(ovalTop, smileTop, expression), 0);
          pos.setXYZ(i * 2 + 1, x, THREE.MathUtils.lerp(ovalBottom, smileBottom, expression), 0);
        }
        pos.needsUpdate = true;
        if (!geometry.boundingSphere) geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), .23);
      });
      robot.orange.emissiveIntensity = 2.0 + Math.sin(time * 1.7) * .25 - sleepBlend * .7;
      glow.intensity = .9 + Math.sin(time * 1.7) * .15;
      shadow.scale.x = 1 - robot.root.position.y * .8;
      renderer.render(scene, camera);
      host.classList.add('robot-live');
    },
    dispose() {
      observer.disconnect(); env.dispose();
      const geometries = new Set(), materials = new Set(), textures = new Set();
      scene.traverse(o => { if (o.geometry) geometries.add(o.geometry); if (o.material) materials.add(o.material); });
      materials.forEach(m => { if (m.map) textures.add(m.map); m.dispose(); });
      textures.forEach(t => t.dispose()); geometries.forEach(g => g.dispose());
      renderer.dispose(); renderer.domElement.remove(); host.classList.remove('robot-live');
    }
  };
}
