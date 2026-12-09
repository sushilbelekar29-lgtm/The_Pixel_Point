import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MailClubItem, WINTER_MAIL_ITEMS } from '../data/winterMailClub';
import { computeItemFanTransform } from '../utils/mailClubLogic';
import { createProceduralTextureSet } from './proceduralTextures';

const _vec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scaleVec = new THREE.Vector3(1, 1, 1);

export interface EnvelopeSceneCallbacks {
  onToggleOpen: () => void;
  onSelectItem: (index: number) => void;
  onHoverItem: (index: number | null) => void;
  onContextError?: () => void;
}

export interface EnvelopeSceneController {
  setOpen: (isOpen: boolean) => void;
  setSelectedIndex: (index: number | null) => void;
  resetCamera: () => void;
  dispose: () => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw * 0.4, hh * 0.4);
  const s = new THREE.Shape();
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

export function mountWinterEnvelopeScene(
  container: HTMLElement,
  callbacks: EnvelopeSceneCallbacks
): EnvelopeSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const castShadows = !isSoftwareGl;
  const callbacksRef = { current: callbacks };

  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 320);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = castShadows;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  Object.assign(renderer.domElement.style, { display: 'block', width: '100%', height: '100%' });
  renderer.domElement.setAttribute('data-testid', 'hero-3d-canvas');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x131b26);
  scene.fog = new THREE.FogExp2(0x131b26, 0.042);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRT = pmrem.fromScene(roomEnv, 0.04);
  scene.environment = envRT.texture;
  roomEnv.dispose();
  pmrem.dispose();

  const aspect = width / height;
  const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 70);
  const camZoom = (a: number) => Math.max(1, 1.46 / Math.max(a, 0.45));
  const defaultCamPos = new THREE.Vector3(0, 3.25 * camZoom(aspect), 8.35 * camZoom(aspect));
  const defaultTarget = new THREE.Vector3(0, 1.42, 0);
  camera.position.copy(defaultCamPos);
  camera.lookAt(defaultTarget);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(defaultTarget);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.minDistance = 4.2;
  controls.maxDistance = 28.0;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI / 2 - 0.08;
  controls.minAzimuthAngle = -Math.PI / 3;
  controls.maxAzimuthAngle = Math.PI / 3;
  controls.update();
  // Allow natural vertical page scrolling via touch swipe while preserving horizontal 3D orbit
  renderer.domElement.style.touchAction = 'pan-y';

  let cameraResetActive = false;
  const onControlStart = () => {
    cameraResetActive = false;
  };
  controls.addEventListener('start', onControlStart);

  // Lighting rig
  scene.add(new THREE.HemisphereLight(0xa3c9ee, 0x221720, 0.85));
  const keyLight = new THREE.DirectionalLight(0xffe1be, 2.2);
  keyLight.position.set(4.5, 7.2, 5.5);
  keyLight.castShadow = castShadows;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  Object.assign(keyLight.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5 });
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x7aa8de, 1.15);
  rimLight.position.set(-5.5, 4.5, -4.5);
  scene.add(rimLight);

  const candleLight = new THREE.PointLight(0xffa64d, 2.6, 8, 1.8);
  candleLight.position.set(-3.45, 0.95, -0.75);
  scene.add(candleLight);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createProceduralTextureSet(maxAniso);
  const textureLoader = new THREE.TextureLoader();

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(res: T): T => {
    disposables.push(res);
    return res;
  };

  // 1. Cedar Desk + Frost Rim + Contact Shadow
  const desk = new THREE.Mesh(
    track(new THREE.BoxGeometry(34, 0.4, 24)),
    track(new THREE.MeshStandardMaterial({ map: textures.deskAlbedo, bumpMap: textures.deskBump, bumpScale: 0.015, roughness: 0.78, metalness: 0.05 }))
  );
  desk.position.set(0, -0.2, 4.5);
  desk.receiveShadow = true;
  scene.add(desk);

  const frost = new THREE.Mesh(
    track(new THREE.BoxGeometry(34, 0.04, 2.2)),
    track(new THREE.MeshStandardMaterial({ color: 0xdce7f5, roughness: 0.92, metalness: 0.02 }))
  );
  frost.position.set(0, 0.02, -5.0);
  frost.receiveShadow = true;
  scene.add(frost);

  const contact = new THREE.Mesh(
    track(new THREE.PlaneGeometry(5.8, 3.6)),
    track(new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, opacity: 0.58, depthWrite: false }))
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0, 0.015, 0.12);
  scene.add(contact);

  // 2. Brass Candle Lantern
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xd9ad57, roughness: 0.24, metalness: 0.88 }));
  const lantern = new THREE.Group();
  lantern.position.set(-3.45, 0, -0.75);

  const saucerPts = [[0.01, 0], [0.52, 0], [0.56, 0.07], [0.42, 0.1], [0.32, 0.05], [0.01, 0.05]].map(([x, y]) => new THREE.Vector2(x, y));
  const saucer = new THREE.Mesh(track(new THREE.LatheGeometry(saucerPts, 28)), brassMat);
  saucer.castShadow = castShadows;
  saucer.receiveShadow = true;
  lantern.add(saucer);

  const candle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.23, 0.58, 20)),
    track(new THREE.MeshStandardMaterial({ color: 0xf4ede0, roughness: 0.72, metalness: 0.02 }))
  );
  candle.position.y = 0.34;
  candle.castShadow = castShadows;
  lantern.add(candle);

  const flameMesh = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.06, 0.18, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0xffe0a3, emissive: 0xd97b29, emissiveIntensity: 1.25, roughness: 0.4 }))
  );
  flameMesh.position.y = 0.72;
  lantern.add(flameMesh);

  const glass = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.35, 0.35, 0.85, 24, 1, true)),
    track(new THREE.MeshPhysicalMaterial({
      color: 0xe6f1ff,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.28 : 0.92,
      ior: 1.5,
      thickness: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    }))
  );
  glass.position.y = 0.48;
  glass.renderOrder = 3;
  lantern.add(glass);

  const topRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.35, 0.025, 10, 28)), brassMat);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 0.91;
  lantern.add(topRim);
  scene.add(lantern);

  // 3. Winter Pine Sprigs
  const stemMat = track(new THREE.MeshStandardMaterial({ color: 0x4b3326, roughness: 0.9 }));
  const needleMat = track(new THREE.MeshStandardMaterial({ color: 0x224433, roughness: 0.82, metalness: 0.04 }));
  const snowCapMat = track(new THREE.MeshStandardMaterial({ color: 0xeef5fc, roughness: 0.92 }));
  const clusterGeo = track(new THREE.ConeGeometry(0.14, 0.42, 7));
  const conePts = [[0.01, 0], [0.12, 0.08], [0.14, 0.2], [0.09, 0.34], [0.01, 0.42]].map(([x, y]) => new THREE.Vector2(x, y));
  const coneGeo = track(new THREE.LatheGeometry(conePts, 10));

  function addPineSprig(x: number, z: number, rotY: number, scale: number) {
    const sprig = new THREE.Group();
    const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.6, 0.03, 0), new THREE.Vector3(-0.1, 0.07, 0.05), new THREE.Vector3(0.5, 0.04, -0.02)]);
    const stem = new THREE.Mesh(track(new THREE.TubeGeometry(stemCurve, 12, 0.028, 8, false)), stemMat);
    stem.castShadow = castShadows;
    sprig.add(stem);

    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const needle = new THREE.Mesh(clusterGeo, needleMat);
      needle.position.set(-0.4 + i * 0.17, 0.08, side * 0.11);
      needle.rotation.set(0, side * 0.55, -Math.PI / 2 + 0.35);
      needle.castShadow = castShadows;
      sprig.add(needle);
      if (i % 2 === 0) {
        const cap = new THREE.Mesh(clusterGeo, snowCapMat);
        cap.scale.set(0.65, 0.65, 0.55);
        cap.position.set(-0.4 + i * 0.17, 0.125, side * 0.11);
        cap.rotation.copy(needle.rotation);
        sprig.add(cap);
      }
    }
    const pineCone = new THREE.Mesh(coneGeo, stemMat);
    pineCone.position.set(0.35, 0.11, 0.16);
    pineCone.rotation.z = Math.PI / 2.2;
    pineCone.castShadow = castShadows;
    sprig.add(pineCone);
    sprig.position.set(x, 0, z);
    sprig.rotation.y = rotY;
    sprig.scale.setScalar(scale);
    scene.add(sprig);
  }
  addPineSprig(-3.15, 0.72, 0.45, 1.0);
  addPineSprig(3.35, -0.35, -2.45, 1.12);

  // 4. Wax-Sealed Maroon Envelope + Brass Cradle
  const envelopeRoot = new THREE.Group();
  envelopeRoot.position.set(0, 0.04, 0.1);
  scene.add(envelopeRoot);

  const cradleBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 12)), brassMat);
  cradleBar.rotation.z = Math.PI / 2;
  cradleBar.position.set(0, 0.03, 0.42);
  envelopeRoot.add(cradleBar);

  for (const xPos of [-0.95, 0.95]) {
    const leg = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.026, 0.85, 10)), brassMat);
    leg.position.set(xPos, 0.32, -0.22);
    leg.rotation.x = 0.55;
    envelopeRoot.add(leg);
  }

  const envelopeTiltGroup = new THREE.Group();
  envelopeTiltGroup.position.set(0, 0.12, 0.25);
  envelopeTiltGroup.rotation.x = -0.34;
  envelopeRoot.add(envelopeTiltGroup);

  const envW = 4.2;
  const envH = 2.65;
  const maroonPaperMat = track(new THREE.MeshStandardMaterial({ map: textures.maroonAlbedo, bumpMap: textures.maroonBump, bumpScale: 0.012, roughness: 0.84, metalness: 0.04 }));
  const maroonFoldMat = track(new THREE.MeshStandardMaterial({ color: 0x561224, bumpMap: textures.maroonBump, bumpScale: 0.01, roughness: 0.88, metalness: 0.03 }));
  const liningMat = track(new THREE.MeshStandardMaterial({ map: textures.paperLining, roughness: 0.88, metalness: 0.02 }));

  const backMesh = new THREE.Mesh(
    track(new THREE.ExtrudeGeometry(roundedRectShape(envW, envH, 0.08), { depth: 0.04, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.015, bevelThickness: 0.015 })),
    maroonPaperMat
  );
  backMesh.position.set(0, envH / 2, -0.04);
  backMesh.castShadow = castShadows;
  backMesh.receiveShadow = true;
  envelopeTiltGroup.add(backMesh);

  const liningMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(envW - 0.16, envH - 0.18)), liningMat);
  liningMesh.position.set(0, envH / 2, 0.022);
  envelopeTiltGroup.add(liningMesh);

  const wingShape = new THREE.Shape().moveTo(0, 0).lineTo(1.25, envH * 0.45).lineTo(0, envH * 0.94).closePath();
  const wingGeo = track(new THREE.ExtrudeGeometry(wingShape, { depth: 0.02, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }));
  for (const dir of [-1, 1]) {
    const wing = new THREE.Mesh(wingGeo, maroonFoldMat);
    wing.scale.x = -dir;
    wing.position.set((dir * envW) / 2, 0.04, 0.045);
    wing.castShadow = castShadows;
    envelopeTiltGroup.add(wing);
  }

  const pocketShape = new THREE.Shape()
    .moveTo(-envW / 2, 0)
    .lineTo(envW / 2, 0)
    .lineTo(envW / 2, envH * 0.62)
    .lineTo(0.42, envH * 0.86)
    .quadraticCurveTo(0, envH * 0.92, -0.42, envH * 0.86)
    .lineTo(-envW / 2, envH * 0.62)
    .closePath();
  const pocketMesh = new THREE.Mesh(
    track(new THREE.ExtrudeGeometry(pocketShape, { depth: 0.032, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 })),
    maroonPaperMat
  );
  pocketMesh.position.set(0, 0, 0.105);
  pocketMesh.castShadow = castShadows;
  pocketMesh.receiveShadow = true;
  envelopeTiltGroup.add(pocketMesh);

  const addressPlate = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.56, 0.48)),
    track(new THREE.MeshStandardMaterial({ map: textures.addressPlate, roughness: 0.72, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
  );
  addressPlate.position.set(0, 0.68, 0.152);
  envelopeTiltGroup.add(addressPlate);

  const trimLine = new THREE.Mesh(track(new THREE.BoxGeometry(1.62, 0.54, 0.01)), brassMat);
  trimLine.position.set(0, 0.68, 0.146);
  envelopeTiltGroup.add(trimLine);

  const stampMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.42, 0.52)),
    track(new THREE.MeshStandardMaterial({ map: textures.airmailStamp, roughness: 0.65, metalness: 0.04, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
  );
  stampMesh.position.set(1.52, 1.16, 0.152);
  stampMesh.rotation.z = -0.05;
  envelopeTiltGroup.add(stampMesh);

  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, envH, 0.045);
  envelopeTiltGroup.add(flapPivot);

  const flapShape = new THREE.Shape()
    .moveTo(-envW / 2, 0)
    .lineTo(envW / 2, 0)
    .lineTo(0.28, -1.48)
    .quadraticCurveTo(0, -1.62, -0.28, -1.48)
    .closePath();
  const flapOuter = new THREE.Mesh(
    track(new THREE.ExtrudeGeometry(flapShape, { depth: 0.024, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 })),
    maroonPaperMat
  );
  flapOuter.position.set(0, 0, 0.088);
  flapOuter.castShadow = castShadows;
  flapPivot.add(flapOuter);

  const flapInner = new THREE.Mesh(track(new THREE.ShapeGeometry(flapShape)), liningMat);
  flapInner.position.set(0, 0, 0.084);
  flapInner.rotation.y = Math.PI;
  flapInner.scale.x = -1;
  flapPivot.add(flapInner);

  const waxSealGroup = new THREE.Group();
  waxSealGroup.position.set(0, -1.32, 0.165);
  waxSealGroup.rotation.x = Math.PI / 2;
  flapPivot.add(waxSealGroup);

  const waxMat = track(new THREE.MeshStandardMaterial({ color: 0xd8a84e, roughness: 0.26, metalness: 0.72 }));
  const waxPts = [[0.01, 0], [0.32, 0], [0.35, 0.04], [0.3, 0.075], [0.24, 0.04], [0.01, 0.04]].map(([x, y]) => new THREE.Vector2(x, y));
  const waxRim = new THREE.Mesh(track(new THREE.LatheGeometry(waxPts, 24)), waxMat);
  waxRim.castShadow = castShadows;
  waxSealGroup.add(waxRim);

  const emblem = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.05, 0.14)), waxMat);
  emblem.position.y = 0.055;
  emblem.rotation.y = Math.PI / 4;
  waxSealGroup.add(emblem);

  const hitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
  const envelopeHitbox = new THREE.Mesh(track(new THREE.BoxGeometry(envW + 0.2, envH + 0.2, 0.5)), hitMat);
  envelopeHitbox.position.set(0, envH / 2, 0.08);
  envelopeHitbox.layers.set(1);
  envelopeHitbox.userData = { type: 'envelope' };
  envelopeTiltGroup.add(envelopeHitbox);

  // 5. Five Clickable Keepsakes (mounted strictly inside envelope pocket when closed)
  const itemsAnchor = new THREE.Group();
  envelopeTiltGroup.add(itemsAnchor);
  const clickTargets: THREE.Object3D[] = [envelopeHitbox];

  function createCollectibleItem(item: MailClubItem, index: number): THREE.Group {
    const group = new THREE.Group();
    const cardH = item.kind === 'bookmark' ? 2.15 : 1.68;
    const cardW = Math.max(0.74, cardH * item.aspectRatio);
    const backingColor = item.kind === 'letter' ? 0xfdfbf7 : item.kind === 'bookmark' ? 0x1a2638 : 0xf4f0e8;

    const cardMesh = new THREE.Mesh(
      track(new THREE.ExtrudeGeometry(roundedRectShape(cardW, cardH, 0.04), { depth: 0.032, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 })),
      track(new THREE.MeshStandardMaterial({ color: backingColor, roughness: 0.84, metalness: 0.04 }))
    );
    cardMesh.castShadow = castShadows;
    cardMesh.receiveShadow = true;
    group.add(cardMesh);

    const artTex = track(textureLoader.load(item.imagePath));
    artTex.colorSpace = THREE.SRGBColorSpace;
    artTex.magFilter = THREE.NearestFilter;
    artTex.minFilter = THREE.LinearFilter;
    artTex.anisotropy = maxAniso;

    const artPad = item.kind === 'bookmark' ? 0.04 : 0.08;
    const artMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(cardW - artPad, cardH - artPad)),
      track(new THREE.MeshStandardMaterial({ map: artTex, roughness: item.kind === 'stickers' ? 0.3 : 0.76, metalness: 0.02 }))
    );
    artMesh.position.z = 0.045;
    group.add(artMesh);

    if (item.kind === 'print') {
      const clipGeo = track(new THREE.BoxGeometry(0.14, 0.12, 0.07));
      for (const side of [-1, 1]) {
        const clip = new THREE.Mesh(clipGeo, brassMat);
        clip.position.set(side * (cardW * 0.32), cardH / 2 - 0.02, 0.03);
        group.add(clip);
      }
    } else if (item.kind === 'letter') {
      const clip = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.22, 0.065)), brassMat);
      clip.position.set(cardW * 0.36, cardH * 0.44, 0.025);
      group.add(clip);
    } else if (item.kind === 'stickers') {
      const tab = new THREE.Mesh(track(new THREE.BoxGeometry(cardW * 0.52, 0.1, 0.055)), maroonPaperMat);
      tab.position.set(0, cardH / 2 + 0.02, 0.02);
      group.add(tab);
    }

    const proxy = new THREE.Mesh(track(new THREE.BoxGeometry(cardW + 0.14, cardH + 0.14, 0.22)), hitMat);
    proxy.layers.set(1);
    proxy.userData = { type: 'item', index };
    group.add(proxy);
    clickTargets.push(proxy);

    const closed = computeItemFanTransform(index, WINTER_MAIL_ITEMS.length, 0, null, null);
    group.position.set(closed.x, closed.y, closed.z);
    group.rotation.set(closed.rotX, closed.rotY, closed.rotZ);
    group.scale.setScalar(closed.scale);
    return group;
  }

  const itemGroups = WINTER_MAIL_ITEMS.map((item, idx) => {
    const grp = createCollectibleItem(item, idx);
    itemsAnchor.add(grp);
    return grp;
  });

  // 6. Falling Snow Particles
  const SNOW_COUNT = 120;
  const snowMesh = new THREE.InstancedMesh(
    track(new THREE.PlaneGeometry(0.09, 0.09)),
    track(new THREE.MeshBasicMaterial({ map: textures.snowParticle, transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide })),
    SNOW_COUNT
  );
  snowMesh.frustumCulled = false;
  const snowData = Array.from({ length: SNOW_COUNT }, (_, i) => {
    const s = (i * 9301 + 49297) % 233280;
    const r1 = s / 233280;
    const r2 = ((s * 7 + 13) % 233280) / 233280;
    const r3 = ((s * 17 + 29) % 233280) / 233280;
    return { x: (r1 - 0.5) * 14, y: r2 * 7.5 + 0.2, z: (r3 - 0.5) * 9 - 0.5, speed: 0.35 + r1 * 0.45, sway: 0.18 + r2 * 0.25, phase: r3 * Math.PI * 2, scale: 0.65 + r2 * 0.85 };
  });
  scene.add(snowMesh);

  if (!isSoftwareGl) renderer.compile(scene, camera);

  // 7. Animation Loop & Visibility-Aware Power Saving
  let targetOpen = false;
  let openProgress = 0;
  let selectedIndex: number | null = null;
  let hoveredIndex: number | null = null;
  let frameId = 0;
  let disposed = false;
  let inViewport = true;
  let pageVisible = !document.hidden;
  let isLoopRunning = false;
  const startPerf = performance.now();
  let lastPerf = startPerf;

  function updateScene(dt: number, elapsed: number) {
    const damp = 1 - Math.exp(-6.2 * dt);
    openProgress += ((targetOpen ? 1 : 0) - openProgress) * damp;

    flapPivot.rotation.x = -Math.PI * 0.82 * openProgress;
    waxSealGroup.position.y = -1.32 - openProgress * 0.08;
    waxSealGroup.scale.setScalar(1 - openProgress * 0.12);
    envelopeTiltGroup.rotation.x = -0.34 + openProgress * 0.18;

    for (let i = 0; i < itemGroups.length; i++) {
      const target = computeItemFanTransform(i, itemGroups.length, openProgress, selectedIndex, hoveredIndex);
      const grp = itemGroups[i];
      const bob = openProgress > 0.2 ? Math.sin(elapsed * 1.45 + i * 1.1) * 0.035 * openProgress : 0;
      grp.position.x += (target.x - grp.position.x) * damp;
      grp.position.y += (target.y + bob - grp.position.y) * damp;
      grp.position.z += (target.z - grp.position.z) * damp;
      grp.rotation.x += (target.rotX - grp.rotation.x) * damp;
      grp.rotation.y += (target.rotY - grp.rotation.y) * damp;
      grp.rotation.z += (target.rotZ - grp.rotation.z) * damp;
      grp.scale.setScalar(grp.scale.x + (target.scale - grp.scale.x) * damp);
    }

    candleLight.intensity = 2.4 + Math.sin(elapsed * 7.2) * 0.18 + Math.cos(elapsed * 13.1) * 0.09;
    flameMesh.scale.y = 1 + Math.sin(elapsed * 8.5) * 0.08;

    for (let i = 0; i < SNOW_COUNT; i++) {
      const p = snowData[i];
      p.y = p.y - p.speed * dt < 0.05 ? 7.4 : p.y - p.speed * dt;
      _vec3.set(p.x + Math.sin(elapsed * 0.9 + p.phase) * p.sway, p.y, p.z);
      _euler.set(0, elapsed * 0.6 + p.phase, elapsed * 0.4 + p.phase);
      _quat.setFromEuler(_euler);
      _scaleVec.setScalar(p.scale);
      _mat4.compose(_vec3, _quat, _scaleVec);
      snowMesh.setMatrixAt(i, _mat4);
    }
    snowMesh.instanceMatrix.needsUpdate = true;

    if (cameraResetActive) {
      const camDamp = 1 - Math.exp(-5.0 * dt);
      camera.position.lerp(defaultCamPos, camDamp);
      controls.target.lerp(defaultTarget, camDamp);
      if (camera.position.distanceTo(defaultCamPos) < 0.02) {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        cameraResetActive = false;
      }
    }
    controls.update();
  }

  function stopLoop() {
    isLoopRunning = false;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  }

  function scheduleNextFrame() {
    if (disposed || !inViewport || !pageVisible) {
      isLoopRunning = false;
      return;
    }
    isLoopRunning = true;
    if (!isSoftwareGl) {
      frameId = window.requestAnimationFrame(tick);
      return;
    }
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed || !inViewport || !pageVisible) {
        if (sync) gl.deleteSync(sync);
        isLoopRunning = false;
        return;
      }
      if (sync && gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(tick, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function syncPlayback() {
    if (disposed) return;
    if (inViewport && pageVisible) {
      if (!isLoopRunning) {
        lastPerf = performance.now();
        scheduleNextFrame();
      }
    } else {
      stopLoop();
    }
  }

  function tick() {
    if (disposed || !inViewport || !pageVisible) {
      isLoopRunning = false;
      return;
    }
    const now = performance.now();
    const dt = Math.min((now - lastPerf) / 1000, 0.08);
    lastPerf = now;
    updateScene(dt, (now - startPerf) / 1000);
    renderer.render(scene, camera);
    scheduleNextFrame();
  }

  updateScene(0.016, 0);
  renderer.render(scene, camera);
  syncPlayback();

  // 8. Raycasting
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointerNDC = new THREE.Vector2();
  let downX = 0;
  let downY = 0;
  let lastHoverCheck = 0;

  const castHits = (clientX: number, clientY: number) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointerNDC, camera);
    return raycaster.intersectObjects(clickTargets, false);
  };

  const onPointerDown = (e: PointerEvent) => {
    downX = e.clientX;
    downY = e.clientY;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
    const hits = castHits(e.clientX, e.clientY);
    const itemHit = hits.find((h) => h.object.userData?.type === 'item');
    if (itemHit && openProgress > 0.35) {
      callbacksRef.current.onSelectItem(itemHit.object.userData.index as number);
    } else if (hits.some((h) => h.object.userData?.type === 'envelope')) {
      callbacksRef.current.onToggleOpen();
    }
  };
  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 45) return;
    lastHoverCheck = now;
    const hits = castHits(e.clientX, e.clientY);
    const itemHit = hits.find((h) => h.object.userData?.type === 'item');
    const nextHover = itemHit && openProgress > 0.35 ? (itemHit.object.userData.index as number) : null;
    renderer.domElement.style.cursor = nextHover !== null || hits.some((h) => h.object.userData?.type === 'envelope') ? 'pointer' : 'grab';
    if (nextHover !== hoveredIndex) {
      hoveredIndex = nextHover;
      callbacksRef.current.onHoverItem(nextHover);
    }
  };

  let lastW = width;
  let lastH = height;
  const onResize = () => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 320);
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    const nextAspect = w / h;
    camera.aspect = nextAspect;
    camera.updateProjectionMatrix();
    defaultCamPos.set(0, 3.25 * camZoom(nextAspect), 8.35 * camZoom(nextAspect));
    if (!cameraResetActive) camera.position.copy(defaultCamPos);
    controls.update();
    renderer.setSize(w, h);
    renderer.render(scene, camera);
  };

  const onVisibilityChange = () => {
    pageVisible = !document.hidden;
    syncPlayback();
  };

  const intersectionObserver =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            inViewport = entries.some((entry) => entry.isIntersecting);
            syncPlayback();
          },
          { threshold: 0.02 }
        )
      : null;
  intersectionObserver?.observe(container);

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => onResize())
      : null;
  resizeObserver?.observe(container);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    stopLoop();
    callbacksRef.current.onContextError?.();
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('resize', onResize);

  return {
    setOpen: (isOpen: boolean) => { targetOpen = isOpen; },
    setSelectedIndex: (index: number | null) => { selectedIndex = index; },
    resetCamera: () => { cameraResetActive = true; },
    dispose: () => {
      disposed = true;
      stopLoop();
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      textures.dispose();
      envRT.dispose();
      renderer.renderLists?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    },
  };
}
