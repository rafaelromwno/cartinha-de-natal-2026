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
    frame.scale.setScalar(1.2);
    frame.add(mesh(new THREE.BoxGeometry(0.82, 0.92, 0.05), material("#fbf4e6")));
    const photo = mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: texture }), 0, 0.05, 0.03);
    photo.userData.src = src;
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

function gift(size, color, x, z) {
  const group = new THREE.Group();
  const ribbon = material("#e8c27a", { metalness: 0.3 });
  group.add(mesh(new THREE.BoxGeometry(size, size * 0.75, size), material(color), 0, size * 0.375, 0));
  group.add(mesh(new THREE.BoxGeometry(size * 1.02, size * 0.77, size * 0.16), ribbon, 0, size * 0.375, 0));
  group.add(mesh(new THREE.BoxGeometry(size * 0.16, size * 0.77, size * 1.02), ribbon, 0, size * 0.375, 0));
  group.position.set(x, 0, z);
  group.rotation.y = random(-0.5, 0.5);
  return group;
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

export function createScene(canvas, photos, onPhoto) {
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
  tree.add(foliage(glow), lights(glow), star(), ...frames);
  tree.add(mesh(new THREE.CylinderGeometry(0.25, 0.32, 0.7, 16), material("#5a3a22"), 0, -0.2, 0));
  tree.add(gift(0.8, "#a8232f", -1.6, 1.3), gift(0.55, "#2f6b4a", -0.8, 2), gift(0.65, "#2c4a7c", 1.9, -0.6));
  const panettone = chocotone();
  panettone.position.set(1.25, -0.5, 1.9);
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
  const raycaster = new THREE.Raycaster();
  canvas.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX, startX: event.clientX, startY: event.clientY };
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag) return;
    spin = (event.clientX - drag.x) * 0.008;
    tree.rotation.y += spin;
    drag.x = event.clientX;
  });
  canvas.addEventListener("pointercancel", () => { drag = undefined; });
  canvas.addEventListener("pointerup", (event) => {
    const tapped = drag && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 8;
    drag = undefined;
    if (!tapped) return;
    const box = canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      -((event.clientY - box.top) / box.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(tree.children.filter((child) => child.isGroup || child.isMesh))[0];
    if (hit?.object.userData.src) onPhoto(hit.object.userData.src);
  });

  const clock = new THREE.Clock();
  function render() {
    const delta = Math.min(clock.getDelta(), 0.05);
    if (!drag) {
      spin *= 0.95;
      tree.rotation.y += spin + delta * 0.2;
    }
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
