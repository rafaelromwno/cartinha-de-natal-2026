import * as THREE from "three";

const TREE_HEIGHT = 6;
const TREE_RADIUS = 2.3;
const random = (min, max) => min + Math.random() * (max - min);
const material = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...extra });
const mesh = (geometry, mat, x = 0, y = 0, z = 0) => {
  const object = new THREE.Mesh(geometry, mat);
  object.position.set(x, y, z);
  return object;
};
const radiusAt = (y) => TREE_RADIUS * (1 - y / TREE_HEIGHT);

function glowTexture() {
  const canvas = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,.8)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function points(positions, colors, size, map) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({ size, map, vertexColors: true, transparent: true, depthWrite: false }));
}

function foliage(map) {
  const positions = [];
  const colors = [];
  const color = new THREE.Color();
  for (let i = 0; i < 5200; i++) {
    const y = TREE_HEIGHT * (1 - Math.sqrt(Math.random()));
    const tier = 1 - ((y * 1.3) % 1) * 0.28;
    const radius = radiusAt(y) * tier * Math.sqrt(random(0.35, 1));
    const angle = random(0, Math.PI * 2);
    positions.push(Math.cos(angle) * radius, y + random(-0.08, 0.08), Math.sin(angle) * radius);
    color.setHSL(random(0.33, 0.4), random(0.5, 0.75), random(0.18, 0.38));
    colors.push(color.r, color.g, color.b);
  }
  return points(positions, colors, 0.17, map);
}

function lights(map) {
  const positions = [];
  const colors = [];
  const palette = ["#ffd98a", "#ff6b6b", "#8ecbff", "#fff3d6"].map((hex) => new THREE.Color(hex));
  for (let i = 0; i < 150; i++) {
    const t = i / 150;
    const y = t * TREE_HEIGHT * 0.93 + 0.15;
    const angle = t * Math.PI * 14;
    const radius = radiusAt(y) + 0.08;
    positions.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    const color = palette[i % palette.length];
    colors.push(color.r, color.g, color.b);
  }
  return points(positions, colors, 0.2, map);
}

function star() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? 0.17 : 0.42;
    const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
    shape[i ? "lineTo" : "moveTo"](Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false });
  return mesh(geometry, material("#ffd36b", { emissive: "#c98f1d" }), 0, TREE_HEIGHT + 0.25, -0.05);
}

function photoOrnaments(sources) {
  const loader = new THREE.TextureLoader();
  return sources.map((src, i) => {
    const t = i / sources.length;
    const y = 0.7 + t * 3.4;
    const angle = i * 2.4;
    const radius = radiusAt(y) + 0.3;
    const texture = loader.load(src);
    texture.colorSpace = THREE.SRGBColorSpace;
    const frame = new THREE.Group();
    frame.scale.setScalar(1.08);
    frame.add(mesh(new THREE.BoxGeometry(0.82, 0.92, 0.05), material("#fbf4e6")));
    const photo = mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: texture }), 0, 0.05, 0.03);
    frame.add(photo);
    frame.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius);
    frame.rotation.set(0, angle, random(-0.12, 0.12));
    return frame;
  });
}

function chocotone() {
  const group = new THREE.Group();
  group.add(mesh(new THREE.CylinderGeometry(0.48, 0.42, 0.6, 32), material("#8a2a2a"), 0, 0.3, 0));
  const dome = mesh(new THREE.SphereGeometry(0.52, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), material("#b56a2c"), 0, 0.58, 0);
  dome.scale.y = 0.75;
  group.add(dome);
  const chip = new THREE.SphereGeometry(0.055, 8, 8);
  const chocolate = material("#3a1c0c");
  for (let i = 0; i < 26; i++) {
    const theta = random(0, Math.PI * 2);
    const phi = random(0.1, 1.3);
    group.add(mesh(chip, chocolate, 0.52 * Math.sin(phi) * Math.cos(theta), 0.58 + 0.39 * Math.cos(phi), 0.52 * Math.sin(phi) * Math.sin(theta)));
  }
  return group;
}

function gift(size, color, ribbonColor, x, z) {
  const group = new THREE.Group();
  const ribbon = material(ribbonColor, { metalness: 0.35, roughness: 0.35 });
  const height = size * random(0.7, 1.05);
  group.add(mesh(new THREE.BoxGeometry(size, height, size), material(color), 0, height / 2, 0));
  group.add(mesh(new THREE.BoxGeometry(size * 1.03, height * 1.02, size * 0.16), ribbon, 0, height / 2, 0));
  group.add(mesh(new THREE.BoxGeometry(size * 0.16, height * 1.02, size * 1.03), ribbon, 0, height / 2, 0));
  const loop = new THREE.TorusGeometry(size * 0.16, size * 0.055, 8, 20);
  [-1, 1].forEach((side) => {
    const bow = mesh(loop, ribbon, side * size * 0.15, height + size * 0.09, 0);
    bow.rotation.y = side * 0.5;
    group.add(bow);
  });
  group.position.set(x, -0.6, z);
  group.rotation.y = random(-0.6, 0.6);
  return group;
}

function gifts() {
  const boxes = ["#d62839", "#2f8f5b", "#2b59c3", "#f2a900", "#8e44ad", "#e86a92", "#fff8ea"];
  const ribbons = ["#ffc94a", "#fff8ea", "#d62839"];
  const rings = [{ count: 11, radius: 2.15, size: [0.5, 0.75] }, { count: 13, radius: 2.75, size: [0.28, 0.45] }];
  let index = 0;
  return rings.flatMap(({ count, radius, size }, ring) => Array.from({ length: count }, (_, i) => {
    const angle = ((i + ring * 0.5) / count) * Math.PI * 2;
    const color = boxes[index % boxes.length];
    const ribbon = ribbons.filter((option) => option !== color)[index++ % 2];
    return gift(random(...size), color, ribbon, Math.sin(angle) * radius, Math.cos(angle) * radius);
  }));
}

function baubles() {
  const geometry = new THREE.SphereGeometry(0.11, 16, 12);
  const materials = ["#d62839", "#ffc94a", "#4aa8ff", "#ff7ab6", "#fff3d6"]
    .map((color) => material(color, { metalness: 0.55, roughness: 0.2, emissive: color, emissiveIntensity: 0.25 }));
  return Array.from({ length: 55 }, (_, i) => {
    const y = 0.3 + (i / 55) * (TREE_HEIGHT - 1);
    const angle = i * 2.4 + 1.2;
    const radius = radiusAt(y) * 0.95;
    return mesh(geometry, materials[i % materials.length], Math.sin(angle) * radius, y, Math.cos(angle) * radius);
  });
}

function candyCane(x, z) {
  const curve = new THREE.CatmullRomCurve3([
    [0, 0, 0], [0, 0.55, 0], [0, 0.9, 0], [0.1, 1.08, 0], [0.28, 1.06, 0], [0.34, 0.9, 0],
  ].map(([px, py, pz]) => new THREE.Vector3(px, py, pz)));
  const stripes = Object.assign(document.createElement("canvas"), { width: 64, height: 8 });
  const ctx = stripes.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 64, 8);
  ctx.fillStyle = "#d62839";
  ctx.fillRect(0, 0, 32, 8);
  const texture = new THREE.CanvasTexture(stripes);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = 7;
  const cane = mesh(new THREE.TubeGeometry(curve, 40, 0.07, 10), new THREE.MeshStandardMaterial({ map: texture }), x, -0.6, z);
  cane.rotation.y = random(-1, 1);
  return cane;
}

function snow(map) {
  const positions = [];
  const colors = [];
  for (let i = 0; i < 700; i++) {
    positions.push(random(-8, 8), random(-1, 10), random(-8, 5));
    colors.push(1, 1, 1);
  }
  return points(positions, colors, 0.09, map);
}

export function createScene(canvas, photos) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const glow = glowTexture();

  scene.add(new THREE.HemisphereLight("#cfe0ff", "#2a1a10", 1.6));
  const sun = new THREE.DirectionalLight("#ffe2b0", 1.8);
  sun.position.set(3, 8, 6);
  scene.add(sun);

  const tree = new THREE.Group();
  const frames = photoOrnaments(photos);
  const twinkle = lights(glow);
  const topper = star();
  const presents = gifts();
  tree.add(foliage(glow), twinkle, topper, ...baubles(), ...frames, ...presents);
  tree.add(mesh(new THREE.CylinderGeometry(0.25, 0.32, 0.7, 16), material("#5a3a22"), 0, -0.2, 0));
  [0.9, 2.5, 4.1, 5.6].forEach((angle) => tree.add(candyCane(Math.sin(angle) * 2.5, Math.cos(angle) * 2.5)));
  const panettone = chocotone();
  panettone.position.set(1.0, -0.6, 2.7);
  tree.add(panettone);
  tree.position.y = -0.1;
  const snowfall = snow(glow);
  scene.add(tree, snowfall, mesh(new THREE.CylinderGeometry(3.1, 3.3, 0.3, 48), material("#dfe9f7"), 0, -0.75, 0));

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = Math.max(5.6 / Math.tan(halfFov), 3 / (Math.tan(halfFov) * camera.aspect));
    camera.position.set(0, 3.8, distance);
    camera.lookAt(0, 3.5, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);

  let drag;
  let spin = 0;
  canvas.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX };
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    spin = (event.clientX - drag.x) * 0.008;
    tree.rotation.y += spin;
    drag.x = event.clientX;
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((type) => {
    canvas.addEventListener(type, () => { drag = undefined; });
  });

  const clock = new THREE.Clock();
  function render() {
    const delta = Math.min(clock.getDelta(), 0.05);
    if (!drag) {
      spin *= 0.95;
      tree.rotation.y += spin + delta * 0.2;
    }
    const time = clock.elapsedTime;
    twinkle.material.size = 0.2 + Math.sin(time * 5) * 0.06;
    topper.rotation.y += delta * 1.5;
    presents.forEach((present, i) => {
      present.position.y = -0.6 + Math.max(0, Math.sin(time * 2.4 + i * 1.7) - 0.8) * 1.4;
    });
    frames.forEach((frame) => { frame.rotation.y = -tree.rotation.y; });
    const flakes = snowfall.geometry.attributes.position;
    for (let i = 0; i < flakes.count; i++) {
      const y = flakes.getY(i) - delta * 0.6;
      flakes.setY(i, y < -1 ? 10 : y);
    }
    flakes.needsUpdate = true;
    renderer.render(scene, camera);
  }
  new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry.isIntersecting ? render : null);
  }).observe(canvas);
}
