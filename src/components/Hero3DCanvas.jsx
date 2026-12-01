import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const NODE_COUNT = 168;
const CORE_COUNT = 42;
const MAX_SEGMENTS = 1500;
const CONNECTION_THRESHOLD = 0.88;
const MOUSE_INTERACT_RADIUS = 0.48;

const NODE_VERTEX_SHADER = `
  attribute float aPhase;
  attribute float aSize;
  attribute float aHighlight;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  varying float vHighlight;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float pulse = 0.72 + 0.28 * sin(uTime * 1.85 + aPhase);
    vAlpha = clamp(pulse * (0.62 + 0.38 * aHighlight), 0.35, 1.0);
    vHighlight = aHighlight;

    float sizeScale = 1.0 + aHighlight * 0.9 + 0.12 * sin(uTime * 2.1 + aPhase);
    gl_PointSize = aSize * sizeScale * uPixelRatio * (7.8 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const NODE_FRAGMENT_SHADER = `
  varying float vAlpha;
  varying float vHighlight;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.22, 0.0, dist);
    float halo = smoothstep(0.5, 0.04, dist) * 0.65;
    float intensity = clamp(core + halo, 0.0, 1.0);

    vec3 primaryGold = vec3(0.980, 0.800, 0.082); // #FACC15
    vec3 warmCore = vec3(1.000, 0.945, 0.660);
    vec3 color = mix(primaryGold, warmCore, core * (0.3 + 0.7 * vHighlight));

    gl_FragColor = vec4(color, intensity * vAlpha);
  }
`;

const LINE_VERTEX_SHADER = `
  attribute vec3 aColor;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LINE_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
  }
`;

export default function Hero3DCanvas({ heroRef, portraitRef }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const heroEl = heroRef?.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const initialWidth = container.clientWidth || window.innerWidth;
    const initialHeight = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      initialWidth / initialHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 8.2);

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(initialWidth, initialHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Nested groups: placement -> scrollGroup (GSAP) -> interactiveGroup (mouse) -> ambientGroup (idle)
    const placementGroup = new THREE.Group();
    const scrollGroup = new THREE.Group();
    const interactiveGroup = new THREE.Group();
    const ambientGroup = new THREE.Group();

    placementGroup.add(scrollGroup);
    scrollGroup.add(interactiveGroup);
    interactiveGroup.add(ambientGroup);
    scene.add(placementGroup);

    // Generate spherical constellation nodes (inner core + outer orbital shell)
    const basePositions = new Float32Array(NODE_COUNT * 3);
    const currentPositions = new Float32Array(NODE_COUNT * 3);
    const phases = new Float32Array(NODE_COUNT);
    const sizes = new Float32Array(NODE_COUNT);
    const highlights = new Float32Array(NODE_COUNT);
    const displacement = new Float32Array(NODE_COUNT);

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < NODE_COUNT; i++) {
      const isCore = i < CORE_COUNT;
      const idx = isCore ? i : i - CORE_COUNT;
      const count = isCore ? CORE_COUNT : NODE_COUNT - CORE_COUNT;

      const y = 1 - ((idx + 0.5) / count) * 2;
      const radialAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * idx + (isCore ? 0.4 : 0);

      const jitter = (Math.random() - 0.5) * 0.14;
      const radius = isCore
        ? 0.42 + Math.random() * 0.52
        : 1.42 + Math.random() * 0.48;

      const nx = Math.cos(theta) * radialAtY;
      const nz = Math.sin(theta) * radialAtY;

      const px = (nx + jitter * 0.35) * radius;
      const py = (y + jitter * 0.35) * radius;
      const pz = (nz + jitter * 0.35) * radius;

      basePositions[i * 3] = px;
      basePositions[i * 3 + 1] = py;
      basePositions[i * 3 + 2] = pz;

      currentPositions[i * 3] = px;
      currentPositions[i * 3 + 1] = py;
      currentPositions[i * 3 + 2] = pz;

      phases[i] = Math.random() * Math.PI * 2;
      sizes[i] = isCore ? 11 + Math.random() * 6 : 13 + Math.random() * 9;
      highlights[i] = 0;
      displacement[i] = 0;
    }

    const pointsGeo = new THREE.BufferGeometry();
    const pointPosAttr = new THREE.BufferAttribute(currentPositions, 3);
    const pointHighlightAttr = new THREE.BufferAttribute(highlights, 1);
    pointsGeo.setAttribute("position", pointPosAttr);
    pointsGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    pointsGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    pointsGeo.setAttribute("aHighlight", pointHighlightAttr);

    const pointsMat = new THREE.ShaderMaterial({
      vertexShader: NODE_VERTEX_SHADER,
      fragmentShader: NODE_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
    pointsMesh.frustumCulled = false;
    ambientGroup.add(pointsMesh);

    // Dynamic LineSegments for neural connections
    const maxVertices = MAX_SEGMENTS * 2;
    const linePositions = new Float32Array(maxVertices * 3);
    const lineColors = new Float32Array(maxVertices * 3);
    const lineAlphas = new Float32Array(maxVertices);

    const lineGeo = new THREE.BufferGeometry();
    const linePosAttr = new THREE.BufferAttribute(linePositions, 3);
    const lineColAttr = new THREE.BufferAttribute(lineColors, 3);
    const lineAlphaAttr = new THREE.BufferAttribute(lineAlphas, 1);

    lineGeo.setAttribute("position", linePosAttr);
    lineGeo.setAttribute("aColor", lineColAttr);
    lineGeo.setAttribute("aAlpha", lineAlphaAttr);
    lineGeo.setDrawRange(0, 0);

    const lineMat = new THREE.ShaderMaterial({
      vertexShader: LINE_VERTEX_SHADER,
      fragmentShader: LINE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const linesMesh = new THREE.LineSegments(lineGeo, lineMat);
    linesMesh.frustumCulled = false;
    ambientGroup.add(linesMesh);

    // Responsive positioning centered behind the portrait
    const updatePlacement = () => {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);

      const vFov = (camera.fov * Math.PI) / 180;
      const visibleHeight = 2 * Math.tan(vFov / 2) * camera.position.z;
      const visibleWidth = visibleHeight * camera.aspect;

      const portraitEl = portraitRef?.current;
      if (portraitEl) {
        const heroRect = container.getBoundingClientRect();
        const pRect = portraitEl.getBoundingClientRect();

        if (heroRect.width > 0 && heroRect.height > 0 && pRect.width > 0) {
          const pCenterX = pRect.left + pRect.width / 2 - heroRect.left;
          const pCenterY = pRect.top + pRect.height * 0.44 - heroRect.top;

          const ndcX = (pCenterX / heroRect.width) * 2 - 1;
          const ndcY = -((pCenterY / heroRect.height) * 2 - 1);

          placementGroup.position.set(
            (ndcX * visibleWidth) / 2,
            (ndcY * visibleHeight) / 2,
            0
          );

          const scaleFromPortrait =
            width >= 960
              ? Math.min(1.22, Math.max(0.95, pRect.width / 400))
              : Math.min(0.98, Math.max(0.7, pRect.width / 340));
          placementGroup.scale.setScalar(scaleFromPortrait);
          return;
        }
      }

      if (width >= 960) {
        placementGroup.position.set(visibleWidth * 0.22, 0.2, 0);
        placementGroup.scale.setScalar(1.1);
      } else {
        placementGroup.position.set(0, visibleHeight * 0.16, 0);
        placementGroup.scale.setScalar(0.82);
      }
    };

    updatePlacement();

    const resizeObserver = new ResizeObserver(() => {
      updatePlacement();
    });
    resizeObserver.observe(container);
    if (portraitRef?.current) {
      resizeObserver.observe(portraitRef.current);
    }
    window.addEventListener("resize", updatePlacement, { passive: true });

    // Normalized window pointer tracking (-1 to 1)
    const targetMouse = { x: 0, y: 0, active: false };
    const currentMouse = { x: 0, y: 0 };

    const handlePointerMove = (e) => {
      targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
      targetMouse.active = true;
    };

    const handlePointerLeave = () => {
      targetMouse.x = 0;
      targetMouse.y = 0;
      targetMouse.active = false;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    // GSAP ScrollTrigger binding outer scrollGroup rotation to hero scroll progress
    const gsapCtx = gsap.context(() => {
      if (!heroEl) return;

      gsap.to(scrollGroup.rotation, {
        y: Math.PI * 2.2,
        x: Math.PI * 0.55,
        ease: "none",
        scrollTrigger: {
          trigger: heroEl,
          start: "top top",
          end: "bottom top",
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });
    }, heroRef);

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const clock = new THREE.Clock();
    const projectedVec = new THREE.Vector3();
    const maxDistSq = CONNECTION_THRESHOLD * CONNECTION_THRESHOLD;

    // Warm amber-gold (#D99B18) -> active bright gold (#FACC15)
    const warmR = 0.851;
    const warmG = 0.608;
    const warmB = 0.094;
    const goldR = 0.98;
    const goldG = 0.8;
    const goldB = 0.082;

    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      pointsMat.uniforms.uTime.value = elapsed;

      // Smoothly lerp interactive tilt toward pointer
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.06;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.06;

      interactiveGroup.rotation.y = currentMouse.x * 0.55;
      interactiveGroup.rotation.x = -currentMouse.y * 0.4;

      if (!prefersReducedMotion) {
        ambientGroup.rotation.y = elapsed * 0.11;
        ambientGroup.rotation.x = Math.sin(elapsed * 0.18) * 0.14;
      }

      scene.updateMatrixWorld();

      // Update node positions (subtle breathing + 2D cursor proximity repel/glow)
      for (let i = 0; i < NODE_COUNT; i++) {
        const i3 = i * 3;
        const bx = basePositions[i3];
        const by = basePositions[i3 + 1];
        const bz = basePositions[i3 + 2];

        const breathe = prefersReducedMotion
          ? 1
          : 1 + Math.sin(elapsed * 1.4 + phases[i]) * 0.025;

        projectedVec.set(bx * breathe, by * breathe, bz * breathe);
        projectedVec.applyMatrix4(ambientGroup.matrixWorld);
        projectedVec.project(camera);

        let targetHighlight = 0;
        let targetDisp = 0;

        if (targetMouse.active && projectedVec.z < 1) {
          const dx = (projectedVec.x - targetMouse.x) * camera.aspect;
          const dy = projectedVec.y - targetMouse.y;
          const dist2D = Math.sqrt(dx * dx + dy * dy);

          if (dist2D < MOUSE_INTERACT_RADIUS) {
            const proximity = 1 - dist2D / MOUSE_INTERACT_RADIUS;
            targetHighlight = proximity * proximity;
            targetDisp = proximity * 0.18;
          }
        }

        highlights[i] += (targetHighlight - highlights[i]) * 0.12;
        displacement[i] += (targetDisp - displacement[i]) * 0.1;

        const scale = breathe + displacement[i];
        currentPositions[i3] = bx * scale;
        currentPositions[i3 + 1] = by * scale;
        currentPositions[i3 + 2] = bz * scale;
      }

      pointPosAttr.needsUpdate = true;
      pointHighlightAttr.needsUpdate = true;

      // Dynamically connect nodes within threshold distance
      let segmentCount = 0;

      for (let i = 0; i < NODE_COUNT && segmentCount < MAX_SEGMENTS; i++) {
        const i3 = i * 3;
        const ax = currentPositions[i3];
        const ay = currentPositions[i3 + 1];
        const az = currentPositions[i3 + 2];

        for (let j = i + 1; j < NODE_COUNT && segmentCount < MAX_SEGMENTS; j++) {
          const j3 = j * 3;
          const dx = ax - currentPositions[j3];
          const dy = ay - currentPositions[j3 + 1];
          const dz = az - currentPositions[j3 + 2];
          const dSq = dx * dx + dy * dy + dz * dz;

          if (dSq < maxDistSq) {
            const distRatio = 1 - Math.sqrt(dSq) / CONNECTION_THRESHOLD;
            const nodeGlow = Math.max(highlights[i], highlights[j]);

            // Base edges: 0.15 - 0.35 opacity; active edges near mouse brighten up to 0.85
            const baseAlpha = 0.15 + distRatio * 0.2;
            const alpha = baseAlpha + nodeGlow * 0.55;

            const r = warmR + (goldR - warmR) * Math.min(1, distRatio * 0.5 + nodeGlow);
            const g = warmG + (goldG - warmG) * Math.min(1, distRatio * 0.5 + nodeGlow);
            const b = warmB + (goldB - warmB) * Math.min(1, distRatio * 0.5 + nodeGlow);

            const vIdx = segmentCount * 2;
            const pOffset = vIdx * 3;

            linePositions[pOffset] = ax;
            linePositions[pOffset + 1] = ay;
            linePositions[pOffset + 2] = az;
            linePositions[pOffset + 3] = currentPositions[j3];
            linePositions[pOffset + 4] = currentPositions[j3 + 1];
            linePositions[pOffset + 5] = currentPositions[j3 + 2];

            lineColors[pOffset] = r;
            lineColors[pOffset + 1] = g;
            lineColors[pOffset + 2] = b;
            lineColors[pOffset + 3] = r;
            lineColors[pOffset + 4] = g;
            lineColors[pOffset + 5] = b;

            lineAlphas[vIdx] = alpha;
            lineAlphas[vIdx + 1] = alpha;

            segmentCount++;
          }
        }
      }

      lineGeo.setDrawRange(0, segmentCount * 2);
      linePosAttr.needsUpdate = true;
      lineColAttr.needsUpdate = true;
      lineAlphaAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("resize", updatePlacement);
      resizeObserver.disconnect();
      gsapCtx.revert();

      pointsGeo.dispose();
      pointsMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [heroRef, portraitRef]);

  return <div ref={containerRef} className="hero-three-wrap" aria-hidden="true" />;
}
