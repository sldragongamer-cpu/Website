import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';

export function mountMascot3D(container, onRotate) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  let cameraDistance = 6.2;
  const cameraTarget = new THREE.Vector3(0, 0.56, 0);
  camera.position.set(0, cameraTarget.y + 0.12, cameraDistance);
  camera.lookAt(cameraTarget);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.className = 'unet-ai-3d-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');

  scene.add(new THREE.HemisphereLight(0xe4f4ff, 0x303346, 2.1));
  const keyLight = new THREE.DirectionalLight(0xffffff, 3.1);
  keyLight.position.set(-3.5, 4.5, 5);
  scene.add(keyLight);
  const coolRim = new THREE.PointLight(0x82bfff, 19, 9);
  coolRim.position.set(2.5, 2.5, -2);
  scene.add(coolRim);
  const softFill = new THREE.PointLight(0xf2d7c7, 7, 7);
  softFill.position.set(0, 1.8, 4);
  scene.add(softFill);

  const model = new THREE.Group();
  model.rotation.y = -0.12;
  scene.add(model);
  const sphere = new THREE.SphereGeometry(1, 32, 24);
  const mats = {
    skin: new THREE.MeshStandardMaterial({ color: 0xf0d2c5, roughness: 0.66 }),
    hair: new THREE.MeshPhysicalMaterial({ color: 0xeaf2ff, roughness: 0.28, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.18 }),
    hairShade: new THREE.MeshPhysicalMaterial({ color: 0xb6c7dc, roughness: 0.34, clearcoat: 0.45 }),
    coat: new THREE.MeshPhysicalMaterial({ color: 0x243b5d, roughness: 0.55, clearcoat: 0.16 }),
    coatLight: new THREE.MeshStandardMaterial({ color: 0x6688af, roughness: 0.46 }),
    coatEdge: new THREE.MeshStandardMaterial({ color: 0x91b8d9, roughness: 0.42, metalness: 0.12 }),
    shirt: new THREE.MeshStandardMaterial({ color: 0xe0e4e8, roughness: 0.76 }),
    pants: new THREE.MeshStandardMaterial({ color: 0xb7c0c9, roughness: 0.76 }),
    boots: new THREE.MeshPhysicalMaterial({ color: 0x2e2b31, roughness: 0.48, metalness: 0.08, clearcoat: 0.25 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x684a35, roughness: 0.64 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xbcc9d7, metalness: 0.55, roughness: 0.32 }),
    eye: new THREE.MeshStandardMaterial({ color: 0x527da7, roughness: 0.36 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x28313d, roughness: 0.68 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf5f7f8, roughness: 0.68 })
  };
  function blob(parent, material, position, scale, geometry) {
    const mesh = new THREE.Mesh(geometry || sphere, material);
    mesh.position.set(position[0], position[1], position[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    parent.add(mesh);
    return mesh;
  }
  function segment(parent, start, end, radius, material, radiusEnd) {
    const a = new THREE.Vector3(start[0], start[1], start[2]);
    const b = new THREE.Vector3(end[0], end[1], end[2]);
    const direction = new THREE.Vector3().subVectors(b, a);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusEnd || radius * 0.82, radius, direction.length(), 18), material);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize());
    parent.add(mesh);
    blob(parent, material, start, [radius, radius, radius]);
    blob(parent, material, end, [radiusEnd || radius * 0.82, radiusEnd || radius * 0.82, radiusEnd || radius * 0.82]);
    return mesh;
  }
  function panel(parent, points, material, z, bevel) {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach((point) => shape.lineTo(point[0], point[1]));
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.13, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: bevel || 0.025, bevelThickness: 0.025, curveSegments: 8 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.z = z;
    parent.add(mesh);
    return mesh;
  }

  // Trouser legs and tall, dark boots.
  blob(model, mats.pants, [-0.18, -0.03, 0], [0.2, 0.58, 0.21]);
  blob(model, mats.pants, [0.18, -0.03, 0], [0.2, 0.58, 0.21]);
  segment(model, [-0.18, -0.34, 0.01], [-0.2, -0.98, 0.01], 0.135, mats.boots, 0.11);
  segment(model, [0.18, -0.34, 0.01], [0.2, -0.98, 0.01], 0.135, mats.boots, 0.11);
  blob(model, mats.boots, [-0.2, -1.02, 0.13], [0.16, 0.12, 0.29]);
  blob(model, mats.boots, [0.2, -1.02, 0.13], [0.16, 0.12, 0.29]);
  [-1, 1].forEach((side) => {
    const knee = blob(model, mats.leather, [side * 0.18, 0.45, 0.02], [0.2, 0.17, 0.23]);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.025, 8, 24), mats.metal);
    ring.scale.set(1, 1.08, 0.62);
    ring.position.set(side * 0.18, 0.45, 0.19);
    model.add(ring);
    blob(model, mats.metal, [side * 0.18, 0.45, 0.225], [0.055, 0.065, 0.024]);
  });

  // Pale inner tunic, shoulders, and a long split blue coat.
  blob(model, mats.shirt, [0, 1.0, 0], [0.38, 0.62, 0.27]);
  blob(model, mats.coat, [0, 1.33, 0], [0.48, 0.29, 0.32]);
  blob(model, mats.coatLight, [-0.39, 1.32, 0.015], [0.24, 0.2, 0.31]);
  blob(model, mats.coatLight, [0.39, 1.32, 0.015], [0.24, 0.2, 0.31]);
  panel(model, [[-0.35,1.47],[-0.06,1.43],[-0.08,0.44],[-0.2,-0.48],[-0.55,-0.39],[-0.68,-0.2],[-0.53,0.96]], mats.coat, 0.22, 0.035);
  panel(model, [[0.35,1.47],[0.06,1.43],[0.08,0.44],[0.2,-0.48],[0.55,-0.39],[0.68,-0.2],[0.53,0.96]], mats.coat, 0.22, 0.035);
  // Back skirt panels remain visible as the model turns away from the camera.
  panel(model, [[-0.34,1.36],[0.34,1.36],[0.47,0.48],[0.57,-0.32],[0.2,-0.44],[-0.54,-0.34],[-0.47,0.48]], mats.coat, -0.34, 0.025);
  // Bright lapels and narrow piping on the coat front.
  segment(model, [-0.3,1.46,0.15], [-0.03,1.16,0.28], 0.035, mats.coatEdge, 0.027);
  segment(model, [0.3,1.46,0.15], [0.03,1.16,0.28], 0.035, mats.coatEdge, 0.027);
  segment(model, [-0.08,1.16,0.29], [-0.1,0.05,0.12], 0.018, mats.coatLight, 0.018);
  segment(model, [0.08,1.16,0.29], [0.1,0.05,0.12], 0.018, mats.coatLight, 0.018);

  // Relaxed sleeves, cuff guards, and gloves.
  segment(model, [-0.42,1.31,0], [-0.57,0.78,0.02], 0.145, mats.coat, 0.12);
  segment(model, [-0.57,0.78,0.02], [-0.61,0.24,0.08], 0.12, mats.coatLight, 0.09);
  segment(model, [0.42,1.31,0], [0.57,0.78,0.02], 0.145, mats.coat, 0.12);
  segment(model, [0.57,0.78,0.02], [0.61,0.24,0.08], 0.12, mats.coatLight, 0.09);
  blob(model, mats.white, [-0.61,0.14,0.09], [0.13,0.15,0.13]);
  blob(model, mats.white, [0.61,0.14,0.09], [0.13,0.15,0.13]);
  [-1, 1].forEach((side) => {
    segment(model, [side * 0.53,0.38,0.14], [side * 0.67,0.38,0.14], 0.045, mats.metal, 0.045);
    blob(model, mats.coatEdge, [side * 0.43,1.32,0.03], [0.24,0.13,0.31]);
  });

  // Belt, metal clasp, and small leather side pouches.
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 10, 32), mats.leather);
  belt.scale.set(1, 0.7, 0.72);
  belt.rotation.x = Math.PI / 2;
  belt.position.set(0, 0.62, 0.02);
  model.add(belt);
  blob(model, mats.metal, [0,0.62,0.29], [0.12,0.11,0.045]);
  blob(model, mats.coatEdge, [0,0.62,0.337], [0.045,0.055,0.015]);
  blob(model, mats.leather, [-0.38,0.58,0.03], [0.13,0.2,0.12]);
  blob(model, mats.leather, [0.38,0.58,0.03], [0.13,0.2,0.12]);
  blob(model, mats.metal, [0,0.94,0.3], [0.18,0.19,0.07]);
  blob(model, mats.coatEdge, [0,0.94,0.36], [0.1,0.12,0.02]);

  // Neck and face, with a subtle blue eye visible beneath the fringe.
  blob(model, mats.skin, [0,1.66,0], [0.13,0.21,0.15]);
  blob(model, mats.skin, [0,1.91,0.03], [0.32,0.39,0.28]);
  blob(model, mats.skin, [-0.33,1.91,0], [0.07,0.12,0.08]);
  blob(model, mats.skin, [0.33,1.91,0], [0.07,0.12,0.08]);
  blob(model, mats.eye, [0.105,1.97,0.284], [0.055,0.038,0.025]);
  blob(model, mats.dark, [0.11,1.97,0.307], [0.023,0.03,0.012]);
  blob(model, mats.white, [0.098,1.984,0.32], [0.012,0.012,0.007]);
  blob(model, mats.skin, [0.015,1.84,0.306], [0.022,0.028,0.018]);

  // Layered silver-white hairstyle: rear volume, side locks, crown, and tapered fringe.
  blob(model, mats.hairShade, [0,2.13,-0.08], [0.39,0.47,0.33]);
  blob(model, mats.hair, [0,2.23,-0.025], [0.37,0.35,0.34]);
  blob(model, mats.hair, [-0.31,1.91,-0.01], [0.13,0.43,0.18]);
  blob(model, mats.hair, [0.31,1.91,-0.01], [0.13,0.43,0.18]);
  blob(model, mats.hair, [0,2.08,0.21], [0.34,0.23,0.18]);
  const spikeGeo = new THREE.ConeGeometry(0.13, 0.42, 7);
  [[-0.25,1.99,-0.28],[-0.11,1.95,-0.06],[0.03,1.93,0.04],[0.17,1.99,0.26],[0.29,2.05,0.35],[-0.34,2.12,-0.18]].forEach((point, index) => {
    const spike = blob(model, index % 2 ? mats.hair : mats.hairShade, point, [1,1,1], spikeGeo);
    spike.rotation.z = index < 3 ? Math.PI + (index - 1) * 0.22 : Math.PI - (index - 3) * 0.16;
    spike.rotation.x = index % 2 ? 0.12 : -0.1;
  });
  // Short, spiky fringe falls over the eyes like the reference character.
  [[-0.21,2.02,0.35],[-0.07,1.99,0.39],[0.08,2.0,0.39],[0.22,2.04,0.34]].forEach((point, index) => {
    const fringe = blob(model, index % 2 ? mats.hair : mats.hairShade, point, [0.14,0.27,0.12], spikeGeo);
    fringe.rotation.z = Math.PI + (index - 1.5) * 0.14;
    fringe.rotation.x = -0.18;
  });
  // Fine silver streaks add highlights as the hair turns.
  blob(model, mats.white, [-0.18,2.31,0.22], [0.11,0.09,0.08]);
  blob(model, mats.white, [0.11,2.34,0.16], [0.12,0.07,0.07]);

  let yaw = -0.12;
  let pitch = 0;
  let dragging  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let startYaw = 0;
  let startPitch = 0;
  let activeContainer = null;
  function resize() {
    if (!activeContainer) return;
    const width = Math.max(1, activeContainer.clientWidth);
    const height = Math.max(1, activeContainer.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, cameraTarget.y + 0.12, cameraDistance);
    camera.lookAt(cameraTarget);
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  function zoom(event) {
    event.preventDefault();
    cameraDistance = THREE.MathUtils.clamp(cameraDistance + Math.sign(event.deltaY) * 0.35, 4.3, 8.2);
    resize();
  }  function pointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    dragging = true;
    moved = false;
    startX = event.clientX;
    startY = event.clientY;
    startYaw = yaw;
    startPitch = pitch;
    activeContainer.classList.add('is-rotating');
    if (activeContainer.setPointerCapture) activeContainer.setPointerCapture(event.pointerId);
  }
  function pointerMove(event) {
    if (!dragging) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    yaw = startYaw + dx * 0.012;
    pitch = THREE.MathUtils.clamp(startPitch + dy * 0.009, -0.62, 0.62);
    model.rotation.set(pitch, yaw, 0, 'YXZ');
    if (moved) event.preventDefault();
  }
  function pointerUp(event) {
    if (!dragging) return;
    dragging = false;
    activeContainer.classList.remove('is-rotating');
    if (moved && typeof onRotate === 'function') onRotate();
    if (activeContainer.hasPointerCapture && activeContainer.hasPointerCapture(event.pointerId)) activeContainer.releasePointerCapture(event.pointerId);
  }
  function attach(nextContainer) {
    if (!nextContainer || nextContainer === activeContainer) return;
    if (activeContainer) {
      resizeObserver.unobserve(activeContainer);
      activeContainer.removeEventListener('pointerdown', pointerDown);
      activeContainer.removeEventListener('pointermove', pointerMove);
      activeContainer.removeEventListener('pointerup', pointerUp);
      activeContainer.removeEventListener('pointercancel', pointerUp);
      activeContainer.removeEventListener('wheel', zoom);
      activeContainer.classList.remove('has-3d');
    }
    activeContainer = nextContainer;
    activeContainer.appendChild(renderer.domElement);
    activeContainer.classList.add('has-3d');
    activeContainer.addEventListener('pointerdown', pointerDown);
    activeContainer.addEventListener('pointermove', pointerMove, { passive: false });
    activeContainer.addEventListener('pointerup', pointerUp);
    activeContainer.addEventListener('pointercancel', pointerUp);
    activeContainer.addEventListener('wheel', zoom, { passive: false });
    resizeObserver.observe(activeContainer);
    resize();
  }

  attach(container);
  let frame;
  function render() {
    frame = requestAnimationFrame(render);
    renderer.render(scene, camera);
  }
  resize();
  render();
  return { moveTo: attach };
}



