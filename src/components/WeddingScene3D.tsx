import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface WeddingScene3DProps {
  opened: boolean;
  hidden?: boolean;
  celebrationTrigger: number;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

interface PetalSeed {
  side: -1 | 1;
  edgeOffset: number;
  baseY: number;
  baseZ: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  scale: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Builds a compact, realistic curved 3D jasmine petal geometry.
 */
function createCurvedPetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.075);
  shape.bezierCurveTo(0.048, -0.04, 0.06, 0.025, 0, 0.09);
  shape.bezierCurveTo(-0.06, 0.025, -0.048, -0.04, 0, -0.075);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.007,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 8,
  });

  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const cup = x * x * 4.2 + y * y * 1.6;
    pos.setZ(i, z + cup);
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  geom.center();
  return geom;
}

/**
 * Assembles a refined, compact 9-part composite couture wedding ring sculpture
 * with balanced gold/platinum contrast readable on both obsidian black and ivory cream.
 */
function buildCompositeWeddingRings(isSoftwareGl: boolean) {
  const root = new THREE.Group();
  const ringAGroup = new THREE.Group();
  const ringBGroup = new THREE.Group();

  // Enriched metallic materials so fine jewelry reads clearly on both light & dark surfaces
  const brushedGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xc59a50,
    metalness: 0.94,
    roughness: 0.2,
    anisotropy: 0.8,
    anisotropyRotation: Math.PI / 4,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
  });

  const roseChampagneMat = new THREE.MeshPhysicalMaterial({
    color: 0xb7844d,
    metalness: 0.92,
    roughness: 0.24,
    anisotropy: 0.75,
    clearcoat: 0.45,
    clearcoatRoughness: 0.25,
  });

  const satinPlatinumMat = new THREE.MeshStandardMaterial({
    color: 0xd6d1c6,
    metalness: 0.84,
    roughness: 0.45,
  });

  const filigreeGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd1af6c,
    metalness: 0.9,
    roughness: 0.28,
  });

  const crystalSolitaireMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.08,
    roughness: 0.04,
    ior: 2.35,
    thickness: 0.5,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.82 : 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.2,
  });

  // --- Ring A (Groom's Band: Sculpted Profile + Satin Comfort Liner) ---
  const ringABandGeo = new THREE.TorusGeometry(0.56, 0.095, 28, 72);
  const ringABand = new THREE.Mesh(ringABandGeo, brushedGoldMat);
  ringAGroup.add(ringABand);

  const linerPoints = [
    new THREE.Vector2(0.475, -0.068),
    new THREE.Vector2(0.46, -0.026),
    new THREE.Vector2(0.46, 0.026),
    new THREE.Vector2(0.475, 0.068),
  ];
  const ringALinerGeo = new THREE.LatheGeometry(linerPoints, 48);
  ringALinerGeo.rotateX(Math.PI / 2);
  const ringALiner = new THREE.Mesh(ringALinerGeo, satinPlatinumMat);
  ringAGroup.add(ringALiner);

  const millgrainGeo = new THREE.TorusGeometry(0.56, 0.015, 12, 64);
  const rimFront = new THREE.Mesh(millgrainGeo, filigreeGoldMat);
  rimFront.position.z = 0.078;
  const rimBack = new THREE.Mesh(millgrainGeo, filigreeGoldMat);
  rimBack.position.z = -0.078;
  ringAGroup.add(rimFront, rimBack);

  // --- Ring B (Bride's Solitaire Band: Interlocked Band + Bezel + 4 Prongs + Faceted Gem) ---
  const ringBBandGeo = new THREE.TorusGeometry(0.52, 0.072, 28, 72);
  const ringBBand = new THREE.Mesh(ringBBandGeo, roseChampagneMat);
  ringBGroup.add(ringBBand);

  const bezelGeo = new THREE.CylinderGeometry(0.105, 0.068, 0.13, 16);
  const bezel = new THREE.Mesh(bezelGeo, satinPlatinumMat);
  bezel.position.set(0, 0.58, 0);
  ringBGroup.add(bezel);

  const prongGeo = new THREE.CylinderGeometry(0.013, 0.02, 0.17, 8);
  const prongOffsets: [number, number][] = [
    [0.075, 0.075],
    [-0.075, 0.075],
    [0.075, -0.075],
    [-0.075, -0.075],
  ];
  for (const [px, pz] of prongOffsets) {
    const prong = new THREE.Mesh(prongGeo, satinPlatinumMat);
    prong.position.set(px, 0.65, pz);
    prong.rotation.z = -px * 1.4;
    prong.rotation.x = pz * 1.4;
    ringBGroup.add(prong);
  }

  const gemGeo = new THREE.OctahedronGeometry(0.14, 1);
  gemGeo.scale(1, 0.82, 1);
  const gem = new THREE.Mesh(gemGeo, crystalSolitaireMat);
  gem.position.set(0, 0.7, 0);
  gem.renderOrder = 2;
  ringBGroup.add(gem);

  // Compact close-hugging gold filigree halo (kept tight so silhouette stays refined)
  const ribbonPoints: THREE.Vector3[] = [];
  const ribbonSegments = 72;
  for (let i = 0; i < ribbonSegments; i++) {
    const t = (i / ribbonSegments) * Math.PI * 2;
    const r = 0.82 + Math.sin(t * 3) * 0.035;
    ribbonPoints.push(
      new THREE.Vector3(Math.cos(t) * r, Math.sin(t * 2) * 0.1, Math.sin(t) * r)
    );
  }
  const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints, true);
  const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 96, 0.009, 8, true);
  const orbitalRibbon = new THREE.Mesh(ribbonGeo, filigreeGoldMat);

  // Interlocked default pose
  ringAGroup.position.set(-0.22, -0.04, 0.03);
  ringAGroup.rotation.set(0.55, 0.42, 0.25);

  ringBGroup.position.set(0.24, 0.05, -0.03);
  ringBGroup.rotation.set(-0.48, -0.52, -0.22);

  root.add(ringAGroup, ringBGroup, orbitalRibbon);

  return {
    root,
    ringAGroup,
    ringBGroup,
    orbitalRibbon,
    disposables: {
      geometries: [ringABandGeo, ringALinerGeo, millgrainGeo, ringBBandGeo, bezelGeo, prongGeo, gemGeo, ribbonGeo],
      materials: [brushedGoldMat, roseChampagneMat, satinPlatinumMat, filigreeGoldMat, crystalSolitaireMat],
    },
  };
}

/**
 * Viewport-aware safe-zone scroll choreography:
 * - At Hero (0.00): floats gracefully in the open upper hero arch above all typography.
 * - From 0.12 onward: smoothly glides into a compact top-left floating jewel crest
 *   (symmetrically opposite the top-right audio toggle) so body text, portraits,
 *   Google Maps, and RSVP forms are NEVER covered on any mobile screen size.
 */
function sampleScrollPose(
  scrollNorm: number,
  opened: boolean,
  halfW: number,
  halfH: number,
  viewportHeightPx: number
) {
  const scaleFactor = Math.min(1, halfW / 1.12);
  // Exact pixel-aligned top safe slot (~42px from top edge, mirroring the 44px top-4 music button)
  const topCornerNy = Math.max(0.76, 1 - 44 / Math.max(240, viewportHeightPx * 0.5));
  const leftCornerNx = -0.74;

  if (!opened) {
    return {
      x: 0,
      y: halfH * 0.54,
      z: 0,
      scale: 0.34 * scaleFactor,
      rotX: 0.2,
      rotY: 0.3,
      rotZ: 0.06,
      separation: 0.0,
    };
  }

  const keyframes = [
    // Hero upper open arch (well above couple names at bottom of hero)
    { t: 0.0, nx: 0.0, ny: 0.54, z: 0.1, scale: 0.38, rotX: 0.22, rotY: 0.4, rotZ: 0.06, sep: 0.0 },
    // Glide smoothly into top-left safe jewel slot as guest enters countdown & verse
    { t: 0.12, nx: leftCornerNx, ny: topCornerNy, z: -0.1, scale: 0.2, rotX: 0.32, rotY: 1.5, rotZ: -0.12, sep: 0.06 },
    // Mempelai: rings part subtly inside the safe top-left crest
    { t: 0.28, nx: leftCornerNx, ny: topCornerNy, z: -0.1, scale: 0.2, rotX: 0.38, rotY: 2.7, rotZ: 0.14, sep: 0.18 },
    // Kisah & Galeri: smooth oblique tumble in safe slot
    { t: 0.48, nx: leftCornerNx, ny: topCornerNy, z: -0.1, scale: 0.19, rotX: -0.22, rotY: 4.1, rotZ: -0.14, sep: 0.08 },
    // Acara & Peta Lokasi: ultra-calm & compact so Google Maps stays 100% uncluttered
    { t: 0.68, nx: leftCornerNx, ny: topCornerNy, z: -0.15, scale: 0.17, rotX: 0.14, rotY: 5.3, rotZ: 0.05, sep: 0.02 },
    // RSVP & Doa Restu: ready to celebrate on submission
    { t: 0.86, nx: leftCornerNx, ny: topCornerNy, z: -0.1, scale: 0.2, rotX: -0.15, rotY: 6.4, rotZ: -0.1, sep: 0.05 },
    // Penutup: rings tightly reunited in top-left emblem
    { t: 1.0, nx: leftCornerNx, ny: topCornerNy, z: -0.05, scale: 0.22, rotX: 0.18, rotY: 7.6, rotZ: 0.0, sep: 0.0 },
  ];

  const clamped = Math.max(0, Math.min(1, scrollNorm));
  let idx = 0;
  while (idx < keyframes.length - 2 && clamped > keyframes[idx + 1].t) {
    idx += 1;
  }

  const a = keyframes[idx];
  const b = keyframes[idx + 1];
  const span = Math.max(0.0001, b.t - a.t);
  const rawAlpha = (clamped - a.t) / span;
  const smooth = rawAlpha * rawAlpha * (3 - 2 * rawAlpha);

  return {
    x: THREE.MathUtils.lerp(a.nx, b.nx, smooth) * halfW,
    y: THREE.MathUtils.lerp(a.ny, b.ny, smooth) * halfH,
    z: THREE.MathUtils.lerp(a.z, b.z, smooth),
    scale: THREE.MathUtils.lerp(a.scale, b.scale, smooth) * scaleFactor,
    rotX: THREE.MathUtils.lerp(a.rotX, b.rotX, smooth),
    rotY: THREE.MathUtils.lerp(a.rotY, b.rotY, smooth),
    rotZ: THREE.MathUtils.lerp(a.rotZ, b.rotZ, smooth),
    separation: THREE.MathUtils.lerp(a.sep, b.sep, smooth),
  };
}

export function WeddingScene3D({
  opened,
  hidden = false,
  celebrationTrigger,
}: WeddingScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Mutable refs so React prop changes never tear down the WebGL context
  const openedRef = useRef(opened);
  openedRef.current = opened;

  const celebrationBoostRef = useRef(0);
  const lastCelebrationRef = useRef(celebrationTrigger);

  useEffect(() => {
    if (celebrationTrigger > lastCelebrationRef.current) {
      lastCelebrationRef.current = celebrationTrigger;
      celebrationBoostRef.current = 1.0;
    }
  }, [celebrationTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    let viewportW = container.clientWidth || 430;
    let viewportH = container.clientHeight || window.innerHeight;
    renderer.setSize(viewportW, viewportH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // Scene & Camera (pulled back to z=6.2 with 40° FOV for crisp, proportional jewelry scale)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, viewportW / viewportH, 0.1, 40);
    camera.position.set(0, 0, 6.2);

    const getVisibleHalfBounds = () => {
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
      const halfW = halfH * camera.aspect;
      return { halfW, halfH };
    };

    // Mandatory Procedural Studio Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced 3-Point Warm/Cool Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x2a2318, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.1);
    keyLight.position.set(3.2, 4.5, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9b87a, 1.3);
    rimLight.position.set(-3.4, -1.8, -2.5);
    scene.add(rimLight);

    // Composite 9-Part Jewelry Sculpture
    const rings = buildCompositeWeddingRings(isSoftwareGl);
    scene.add(rings.root);

    // 14 Delicate 3D Curved Jasmine Petals confined strictly to the outer left/right margins
    // so the central reading column stays 100% clear and legible
    const petalCount = 14;
    const petalGeo = createCurvedPetalGeometry();
    const petalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.44,
      metalness: 0.08,
      clearcoat: 0.2,
      transparent: true,
      opacity: 0.44,
    });
    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
    petalMesh.frustumCulled = false;

    const petalPalette = [0xf6efe0, 0xe8d9b8, 0xd8be8c, 0xc9ab72];
    const petalSeeds: PetalSeed[] = [];
    for (let i = 0; i < petalCount; i++) {
      petalSeeds.push({
        side: i % 2 === 0 ? -1 : 1,
        edgeOffset: 0.82 + Math.random() * 0.2, // stays near outer 18% edges
        baseY: (Math.random() - 0.5) * 6.0,
        baseZ: -1.4 + Math.random() * 1.4,
        speedY: 0.16 + Math.random() * 0.18,
        swayAmp: 0.06 + Math.random() * 0.08,
        swayFreq: 0.45 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rotSpeedX: (Math.random() - 0.5) * 0.9,
        rotSpeedY: (Math.random() - 0.5) * 1.1,
        rotSpeedZ: (Math.random() - 0.5) * 0.65,
        scale: 0.42 + Math.random() * 0.26,
      });
      _tempColor.setHex(petalPalette[i % petalPalette.length]);
      petalMesh.setColorAt(i, _tempColor);
    }
    if (petalMesh.instanceColor) {
      petalMesh.instanceColor.needsUpdate = true;
    }
    scene.add(petalMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track scroll progress & subtle pointer parallax without triggering React renders
    let targetScrollNorm = 0;
    let pointerX = 0;
    let pointerY = 0;

    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetScrollNorm = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerX = Math.max(-1, Math.min(1, nx));
      pointerY = Math.max(-1, Math.min(1, ny));
    };

    const handleResize = () => {
      viewportW = container.clientWidth || 430;
      viewportH = container.clientHeight || window.innerHeight;
      camera.aspect = viewportW / viewportH;
      camera.updateProjectionMatrix();
      renderer.setSize(viewportW, viewportH, false);
    };

    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);
    handleScroll();

    // Initialize rings at exact starting pose (no initial jump)
    const initialBounds = getVisibleHalfBounds();
    const initialPose = sampleScrollPose(
      targetScrollNorm,
      openedRef.current,
      initialBounds.halfW,
      initialBounds.halfH,
      viewportH
    );
    rings.root.position.set(initialPose.x, initialPose.y, initialPose.z);
    rings.root.scale.setScalar(initialPose.scale);

    // Smoothly damped state
    let smoothScroll = targetScrollNorm;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let celebrationSpinAngle = 0;

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 100);
      }
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();

      if (!contextLost) {
        smoothScroll = THREE.MathUtils.damp(smoothScroll, targetScrollNorm, 6.5, delta);
        smoothPtrX = THREE.MathUtils.damp(smoothPtrX, pointerX, 4.0, delta);
        smoothPtrY = THREE.MathUtils.damp(smoothPtrY, pointerY, 4.0, delta);

        // Celebration spin impulse on RSVP submit
        if (celebrationBoostRef.current > 0.005) {
          celebrationSpinAngle += celebrationBoostRef.current * delta * 8.5;
          celebrationBoostRef.current = THREE.MathUtils.damp(
            celebrationBoostRef.current,
            0,
            2.2,
            delta
          );
        }

        const { halfW, halfH } = getVisibleHalfBounds();
        const pose = sampleScrollPose(
          smoothScroll,
          openedRef.current,
          halfW,
          halfH,
          viewportH
        );
        const motionFactor = prefersReducedMotion ? 0.15 : 1.0;

        const targetX = pose.x + smoothPtrX * 0.045 * motionFactor;
        const targetY =
          pose.y + Math.sin(elapsed * 1.15) * 0.032 * motionFactor - smoothPtrY * 0.035 * motionFactor;

        rings.root.position.x = THREE.MathUtils.damp(rings.root.position.x, targetX, 7, delta);
        rings.root.position.y = THREE.MathUtils.damp(rings.root.position.y, targetY, 7, delta);
        rings.root.position.z = THREE.MathUtils.damp(rings.root.position.z, pose.z, 7, delta);

        const celebrationScaleBoost = 1 + celebrationBoostRef.current * 0.22;
        const nextScale = THREE.MathUtils.damp(
          rings.root.scale.x,
          pose.scale * celebrationScaleBoost,
          7,
          delta
        );
        rings.root.scale.setScalar(nextScale);

        rings.root.rotation.x = THREE.MathUtils.damp(
          rings.root.rotation.x,
          pose.rotX + smoothPtrY * 0.16 * motionFactor,
          5,
          delta
        );
        rings.root.rotation.y = THREE.MathUtils.damp(
          rings.root.rotation.y,
          pose.rotY + elapsed * 0.32 * motionFactor + celebrationSpinAngle + smoothPtrX * 0.22 * motionFactor,
          5,
          delta
        );
        rings.root.rotation.z = THREE.MathUtils.damp(
          rings.root.rotation.z,
          pose.rotZ + Math.sin(elapsed * 0.7) * 0.04 * motionFactor,
          5,
          delta
        );

        // Delicate bride/groom ring parting choreography during Mempelai section
        const sep = pose.separation;
        rings.ringAGroup.position.x = THREE.MathUtils.damp(
          rings.ringAGroup.position.x,
          -0.22 - sep,
          5,
          delta
        );
        rings.ringBGroup.position.x = THREE.MathUtils.damp(
          rings.ringBGroup.position.x,
          0.24 + sep,
          5,
          delta
        );
        rings.ringBGroup.rotation.y = -0.52 + Math.sin(elapsed * 0.9) * 0.1 * motionFactor;
        rings.orbitalRibbon.rotation.z = elapsed * 0.24 * motionFactor;
        rings.orbitalRibbon.rotation.x = Math.sin(elapsed * 0.45) * 0.22 * motionFactor;

        // Animate 14 outer-margin 3D petals so the center content stays unobstructed
        const speedBoost = 1 + celebrationBoostRef.current * 2.4;
        const wrapSpan = halfH * 2.4;
        for (let i = 0; i < petalCount; i++) {
          const seed = petalSeeds[i];
          const fallOffset = (elapsed * seed.speedY * speedBoost * motionFactor + seed.phase) % wrapSpan;
          const py = wrapSpan * 0.5 - fallOffset + smoothScroll * 0.8;
          const wrappedY = ((py + wrapSpan * 0.5) % wrapSpan) - wrapSpan * 0.5;
          const px =
            seed.side * seed.edgeOffset * halfW +
            Math.sin(elapsed * seed.swayFreq + seed.phase) * seed.swayAmp +
            smoothPtrX * 0.04;

          _dummy.position.set(px, wrappedY, seed.baseZ);
          _dummy.rotation.set(
            seed.phase + elapsed * seed.rotSpeedX * motionFactor,
            seed.phase + elapsed * seed.rotSpeedY * motionFactor,
            seed.phase + elapsed * seed.rotSpeedZ * motionFactor
          );
          _dummy.scale.setScalar(seed.scale);
          _dummy.updateMatrix();
          petalMesh.setMatrixAt(i, _dummy.matrix);
        }
        petalMesh.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      rings.disposables.geometries.forEach((g) => g.dispose());
      rings.disposables.materials.forEach((m) => m.dispose());
      petalGeo.dispose();
      petalMat.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) return null;

  const isVisible = opened && !hidden;

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] h-dvh z-20 overflow-hidden transition-opacity duration-500 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
