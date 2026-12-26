import { useEffect, useRef } from "react";
import * as THREE from "three";
import { heartPoints } from "./heartPoints";
import { getTwinBody, scatterOnBody } from "./twinBody";

/**
 * TRIKSHA DIGITAL TWIN: a human figure drawn in light.
 *
 * A real, anatomically modelled body (see twinBody.ts) is drawn in two layers:
 * a clear, glass-like skin with bright edges and fine level lines, as in a body
 * scan, which hides whatever is behind it, and tens of thousands of fine dots lying on that skin. Both share the same
 * lighting, 72 BPM heart glow, slow breathing and upward scan. When the scene
 * first appears the figure is created dot by dot, from the feet up, out of a
 * loose cloud; and a faint ripple travels out from the heart with every beat.
 * Imperative three.js; mounts into a ref; cleans up on unmount.
 *
 * Performance/a11y: rAF-driven, pixel-ratio capped, paused offscreen via
 * IntersectionObserver, motion frozen under prefers-reduced-motion, and
 * degraded (fewer rings, no scan/particles) below ~768px.
 */

interface Props {
  className?: string;
  /** "dark" tunes the colours for a dark background (the homepage hero). */
  variant?: "light" | "dark";
  /**
   * 0 = the heart glows calm blue at a resting pace; 1 = it has drifted:
   * amber, and beating faster. The scene eases between the two.
   */
  drift?: number;
  /** Turn and recede as the container scrolls up out of view. */
  scrollLinked?: boolean;
  /** Draw the orbiting rings around the figure (off in the homepage hero). */
  showRings?: boolean;
  /** Called once, after the first frame has been drawn. */
  onReady?: () => void;
  /**
   * Story mode, used to make the still picture on the digital twin guide.
   * Off in the hero. (The How it works steps have their own JourneyTwinScene.)
   * When on, `focus` moves the camera: "wrist" flies in to the wrist and makes
   * it glow; "records" shows small report pages drifting into the figure;
   * "future" pulls back and shows a second, fainter twin whose heart has drifted.
   */
  journey?: boolean;
  focus?: "body" | "wrist" | "records" | "future";
}

const SETTINGS = {
  // The figure turns gently from side to side, so its face and chest stay in view.
  swaySpeed: 0.2, // ~30s there and back
  swayAngle: 0.42, // radians to each side
  heartbeat: true,
  twinTone: "#2f4fa8",
};

export default function DigitalTwinScene({
  className,
  variant = "light",
  drift = 0,
  scrollLinked = false,
  showRings = true,
  onReady,
  journey = false,
  focus = "body",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Read inside the animation loop, so changing these never rebuilds the scene.
  const driftRef = useRef(drift);
  driftRef.current = drift;
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const focusRef = useRef(focus);
  focusRef.current = focus;
  const dark = variant === "dark";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compact = window.innerWidth < 768;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    // Frame the figure head-to-toe, aimed a little lower so it rides higher in
    // the column with more breathing room beneath the feet.
    camera.position.set(0, 1.05, 4.35);
    camera.lookAt(0, 1.05, 0);

    const FIGURE_Y = 1.1; // world height of the figure's mid-line (ring centre)
    const HEART = new THREE.Vector3(0.022, 1.275, 0.05); // inside the chest, a little to its left
    const HEART_SIZE = 0.084; // about 16 cm from apex to arch, as in an adult
    const WRIST = new THREE.Vector3(0.273, 0.93, 0.095); // where a wristband sits
    const FOREARM = new THREE.Vector3(0.163, -0.91, 0.379).normalize(); // runs from elbow to hand

    /* ── The body: a real human surface, and the dots that lie on it ── */
    const body = getTwinBody();
    const skinGeo = new THREE.BufferGeometry();
    skinGeo.setAttribute("position", new THREE.BufferAttribute(body.positions, 3));
    skinGeo.setAttribute("normal", new THREE.BufferAttribute(body.normals, 3));
    skinGeo.setAttribute("aOpen", new THREE.BufferAttribute(body.open, 1));
    skinGeo.setIndex(new THREE.BufferAttribute(body.index, 1));

    // Finer detail where people look first: more, smaller dots on face and hands.
    const isFace = (y: number) => y > 1.52;
    const isHand = (x: number, y: number) => Math.abs(x) > 0.215 && y < 0.93;
    // ...and fewer from the thighs up to the shoulders, which catch the most light: there the
    // level lines carry the form, and a full set of dots on top would look grainy.
    const calm = (y: number) => 1 - 0.62 * THREE.MathUtils.smoothstep(y, 0.6, 0.9) * (1 - THREE.MathUtils.smoothstep(y, 1.44, 1.52));
    const COUNT = compact ? 23000 : 49000;
    const dots = scatterOnBody(body, COUNT, (x, y) => (isFace(y) ? 2.4 : isHand(x, y) ? 1.9 : calm(y)));
    const sizes = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);
    const shades = new Float32Array(COUNT);
    const seeds = new Float32Array(COUNT * 3); // where each dot starts before the figure forms
    for (let i = 0; i < COUNT; i++) {
      const x = dots.positions[i * 3];
      const y = dots.positions[i * 3 + 1];
      const fine = isFace(y) || isHand(x, y) ? 0.72 : 1;
      sizes[i] = (0.62 + Math.random() * 0.5) * fine * (Math.random() < 0.025 ? 1.7 : 1);
      phases[i] = Math.random() * 6.283;
      shades[i] = Math.random();
      // a loose cloud around the figure: wide to the sides, a little below
      seeds[i * 3] = (Math.random() - 0.5) * 1.5;
      seeds[i * 3 + 1] = -0.15 + (Math.random() - 0.5) * 0.7;
      seeds[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
    }

    /* ── Shaders ── */
    // Shared by the skin and the dots, so the two layers always agree.
    const COMMON_VERT = /* glsl */ `
      uniform float uForm, uBreath, uWaveR, uWrist, uTime, uChest;
      uniform vec3 uHeartPos, uWristPos, uForearm;
      varying vec3 vN, vView;
      varying float vOpen, vY, vHeart, vRipple, vBand, vWindow;
      // Breathing: the ribcage rises and widens by a few millimetres.
      vec3 breathe(vec3 p, vec3 n) {
        float w = exp(-pow((p.y - 1.29) / 0.12, 2.0)) * smoothstep(0.2, 0.13, abs(p.x));
        return p + (n * 0.0055 + vec3(0.0, 0.002, 0.0)) * w * uBreath;
      }
      // Creation: 0 = still in the cloud, 1 = in place. The lowest parts go first.
      float formed(float y) { return clamp(uForm * 1.55 - y * 0.3, 0.0, 1.0); }
      void shade(vec3 p, vec3 n) {
        vN = normalize(normalMatrix * n);
        vY = p.y;
        float hd = distance(p, uHeartPos);
        float h = clamp(1.0 - hd / 0.2, 0.0, 1.0);
        vHeart = h * h;
        // the part of the chest that turns to glass, always between the heart and the viewer
        vec3 a = (modelViewMatrix * vec4(p, 1.0)).xyz;
        vec3 b = (modelViewMatrix * vec4(uHeartPos, 1.0)).xyz;
        vec2 w = (a.xy * b.z / a.z - b.xy - vec2(0.004, 0.014)) / vec2(0.118, 0.158);
        vWindow = smoothstep(1.0, 0.3, length(w)) * step(b.z, a.z) * uChest;
        // a ring of light that leaves the heart on each beat and fades as it spreads
        vRipple = exp(-pow((hd - uWaveR) / 0.055, 2.0)) * (1.0 - smoothstep(0.2, 1.1, uWaveR));
        // the wristband: a short length of the forearm
        vec3 toBand = p - uWristPos;
        float along = abs(dot(toBand, uForearm));
        vBand = uWrist * smoothstep(0.0165, 0.0135, along) * step(length(toBand), 0.07);
      }`;
    const COMMON_FRAG = /* glsl */ `
      uniform float uPulse, uFade, uScanY, uScanBand, uScanOn, uLift;
      uniform vec3 uShadow, uMid, uLight, uRim, uHeartColor, uScanColor, uWristColor;
      varying vec3 vN, vView;
      varying float vOpen, vY, vHeart, vRipple, vBand, vWindow;
      // One soft key light from the upper right, a weak fill from the left, and a
      // cool light from behind that draws the outline on both sides.
      float keyLight(vec3 n) {
        vec3 k = normalize(vec3(0.62, 0.58, 0.53));
        float key = clamp(dot(n, k) * 0.86 + 0.14, 0.0, 1.0);
        float fill = clamp(dot(n, normalize(vec3(-0.75, 0.15, 0.45))), 0.0, 1.0);
        vec3 h = normalize(k + normalize(vView));
        float sheen = pow(clamp(dot(n, h), 0.0, 1.0), 18.0);
        return (pow(key, 1.7) * 0.72 + fill * 0.13 + sheen * 0.22) * mix(0.12, 1.0, vOpen * vOpen)
          * mix(0.5 + 0.3 * uLift, 1.0, smoothstep(0.1, 1.25, vY)); // the light falls on the head and chest
      }
      float rimLight(vec3 n) {
        return pow(1.0 - clamp(dot(n, normalize(vView)), 0.0, 1.0), 3.0) * mix(0.3, 1.0, vOpen);
      }
      vec3 tone(float l) {
        return l < 0.4 ? mix(uShadow, uMid, l / 0.4) : mix(uMid, uLight, min((l - 0.4) / 0.6, 1.0));
      }
      float scanAt(float y) { return uScanOn * smoothstep(uScanBand, 0.0, abs(y - uScanY)); }`;

    const skinVert = /* glsl */ `
      ${COMMON_VERT}
      attribute float aOpen;
      varying float vFormed, vLine;
      void main() {
        vLine = position.y;
        vec3 p = breathe(position, normal);
        shade(p, normal);
        vOpen = aOpen;
        vFormed = formed(position.y);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`;
    // Drawn first, into depth only: from then on the body hides its own far side.
    const solidFrag = /* glsl */ `
      varying float vFormed;
      void main() {
        if (vFormed < 0.9) discard;
        gl_FragColor = vec4(0.0);
      }`;
    const skinFrag = /* glsl */ `
      ${COMMON_FRAG}
      varying float vFormed, vLine;
      void main() {
        vec3 n = normalize(vN);
        float l = keyLight(n);
        // Glass: almost clear where it faces the viewer, brighter as it curves away.
        float edge = 1.0 - clamp(dot(n, normalize(vView)), 0.0, 1.0);
        float glass = pow(edge, 2.2) * mix(0.35, 1.0, vOpen);
        vec3 col = mix(uShadow, uMid, clamp(l * 1.1 + glass * 0.7 + uLift * 0.16, 0.0, 1.0))
          + uRim * (glass * 0.55 + pow(edge, 6.0) * 0.6) * (1.0 + 0.45 * uLift);
        float alpha = 0.26 + l * 0.34 + glass * 0.6;
        // Level lines, like the slices of a body scan: one every 1.2 cm of height.
        float rows = vLine / 0.012;
        float width = fwidth(rows);
        float line = (1.0 - smoothstep(0.0, 1.0, abs(fract(rows - 0.5) - 0.5) / width)) * (1.0 - smoothstep(0.25, 0.6, width));
        float lines = line * (0.16 + 0.8 * l + glass * 0.45 + scanAt(vY) * 0.8) * mix(0.3, 1.0, vOpen) * (1.0 - vWindow);
        col += uLight * lines * 0.4;
        alpha += lines * 0.3;
        // the chest darkens over the heart, so the heart shows through it, lit from within
        col = mix(col, uShadow + uHeartColor * (0.03 + 0.1 * uPulse), vWindow * 0.86);
        col += uHeartColor * vHeart * (0.06 + 0.16 * uPulse);
        alpha = mix(alpha, 0.9, max(vWindow, vHeart * 0.6));
        col += uScanColor * scanAt(vY) * 0.12 * (0.4 + l);
        col += uRim * vRipple * 0.12;
        col = mix(col, uWristColor * (0.55 + 0.45 * l), vBand * 0.9);
        alpha = clamp(alpha + vBand, 0.0, 0.96);
        gl_FragColor = vec4(col, alpha * smoothstep(0.9, 1.0, vFormed) * uFade);
      }`;

    const dotVert = /* glsl */ `
      ${COMMON_VERT}
      uniform float uSize, uScale;
      attribute float aSize, aPhase, aOpen, aShade;
      attribute vec3 aSeed;
      varying float vAlpha, vShade;
      void main() {
        vec3 p = breathe(position, normal) + normal * 0.0008;
        shade(p, normal);
        vOpen = aOpen;
        vShade = aShade;
        float tw = 0.9 + 0.16 * sin(uTime * 1.5 + aPhase);
        float fp = formed(position.y);
        float fe = 1.0 - pow(1.0 - fp, 3.0);
        vAlpha = tw * smoothstep(0.0, 0.35, fp) * smoothstep(0.02, 0.42, mix(1.0, vN.z, fe));
        vRipple *= fe;
        vec4 mv = modelViewMatrix * vec4(mix(p + aSeed, p, fe), 1.0);
        vView = -mv.xyz;
        float s = aSize * uSize * (1.0 + vHeart * uBreath * 0.1) * mix(2.4, 1.0, fe) * (1.0 + vRipple * 0.4);
        gl_PointSize = max(s * (uScale / -mv.z), 1.0);
        gl_Position = projectionMatrix * mv;
      }`;
    const dotFrag = /* glsl */ `
      ${COMMON_FRAG}
      varying float vAlpha, vShade;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        vec3 n = normalize(vN);
        float l = keyLight(n);
        float rim = rimLight(n);
        float scan = scanAt(vY);
        // the light on the skin decides how bright a dot is, so the dots model the body
        vec3 col = tone(clamp(l * 1.15 + 0.1 + (vShade - 0.5) * 0.16, 0.0, 1.0));
        col = mix(col, uRim, clamp(rim * 0.8, 0.0, 1.0));
        col = mix(col, uHeartColor, vHeart * (0.2 + 0.4 * uPulse));
        col += uScanColor * scan * 0.26 + uRim * vRipple * 0.35;
        col = mix(col, uWristColor, vBand);
        float alpha = smoothstep(0.5, 0.2, d) * vAlpha * clamp(0.1 + l * 0.95 + rim * 0.6 + scan * 0.35 + vRipple * 0.3, 0.0, 1.0) * (1.0 - 0.92 * vWindow);
        gl_FragColor = vec4(col, alpha * 0.72 * uFade);
      }`;

    // (these shaders write straight to the screen, so keep the colours exactly as written)
    const exact = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
    const tint = (hex: string) => ({ value: exact(hex) });
    const bodyUniforms: Record<string, THREE.IUniform> = {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uBreath: { value: 0 },
      uSize: { value: 1 },
      uScale: { value: 900 },
      uForm: { value: reduceMotion ? 1 : 0 },
      uFade: { value: 1 },
      uLift: { value: compact ? 1 : 0 }, // a little more light on small screens
      uWaveR: { value: 9 },
      uChest: { value: 1 }, // how squarely the chest faces the viewer
      uHeartPos: { value: HEART },
      uHeartColor: tint("#9fd4ff"),
      uScanY: { value: 0 },
      uScanBand: { value: 0.09 },
      uScanOn: { value: compact || reduceMotion ? 0 : 1 },
      uScanColor: tint("#d4ebff"),
      uWrist: { value: 0 },
      uWristPos: { value: WRIST },
      uForearm: { value: FOREARM },
      uWristColor: tint("#eaf6ff"),
      uShadow: tint(dark ? "#06142f" : "#1b2f66"),
      uMid: tint(dark ? "#24569a" : SETTINGS.twinTone),
      uLight: tint(dark ? "#d6e9ff" : "#c3d4f7"),
      uRim: tint(dark ? "#7db4f2" : "#7f9fe0"),
    };

    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.BufferAttribute(dots.positions, 3));
    dotGeo.setAttribute("normal", new THREE.BufferAttribute(dots.normals, 3));
    dotGeo.setAttribute("aOpen", new THREE.BufferAttribute(dots.open, 1));
    dotGeo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    dotGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    dotGeo.setAttribute("aShade", new THREE.BufferAttribute(shades, 1));
    dotGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));

    /** One whole figure: solid form, skin, dots. All three read the same uniforms. */
    function makeBody(uniforms: Record<string, THREE.IUniform>) {
      const solid = new THREE.Mesh(
        skinGeo,
        new THREE.ShaderMaterial({
          uniforms,
          vertexShader: skinVert,
          fragmentShader: solidFrag,
          colorWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 2,
        }),
      );
      const skin = new THREE.Mesh(
        skinGeo,
        new THREE.ShaderMaterial({
          uniforms,
          vertexShader: skinVert,
          fragmentShader: skinFrag,
          transparent: true,
          depthWrite: false,
        }),
      );
      skin.renderOrder = 1;
      const points = new THREE.Points(
        dotGeo,
        new THREE.ShaderMaterial({
          uniforms,
          vertexShader: dotVert,
          fragmentShader: dotFrag,
          transparent: true,
          depthWrite: false,
        }),
      );
      points.renderOrder = 2;
      return [solid, skin, points];
    }

    /* ── Heart glow sprites ── */
    function glowTexture(inner: string, outer: string) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 128;
      const ctx = cv.getContext("2d")!;
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, inner);
      g.addColorStop(0.35, outer);
      g.addColorStop(1, "rgba(120,170,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(cv);
    }
    const heartCore = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture("rgba(255,255,255,0.95)", "rgba(140,200,255,0.55)"),
        transparent: true,
        depthWrite: false,
        depthTest: false, // it shines through the chest
      }),
    );
    heartCore.position.copy(HEART);
    heartCore.scale.setScalar(0.14);
    const heartHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture("rgba(170,212,255,0.40)", "rgba(140,185,255,0.16)"),
        transparent: true,
        depthWrite: false,
        depthTest: false, // it shines through the chest
      }),
    );
    heartHalo.position.copy(HEART);
    heartHalo.scale.setScalar(0.4);

    heartCore.renderOrder = heartHalo.renderOrder = 3;

    /* ── The heart itself, seen through the chest ── */
    const organ = heartPoints(compact ? 2400 : 4800);
    const organGeo = new THREE.BufferGeometry();
    organGeo.setAttribute("position", new THREE.BufferAttribute(organ.pos, 3));
    organGeo.setAttribute("normal", new THREE.BufferAttribute(organ.normal, 3));
    organGeo.setAttribute("aPulse", new THREE.BufferAttribute(organ.pulse, 1));
    organGeo.setAttribute("aVein", new THREE.BufferAttribute(organ.vein, 1));
    // its arteries come first in the list, so draw it backwards to keep them on top
    organGeo.setIndex(Array.from(organ.vein, (_, i) => organ.vein.length - 1 - i));
    function makeHeart(uniforms: Record<string, THREE.IUniform>) {
      const points = new THREE.Points(
        organGeo,
        new THREE.ShaderMaterial({
          uniforms,
          vertexShader: /* glsl */ `
            uniform float uPulse, uScale, uForm;
            attribute float aPulse, aVein;
            varying float vL, vVein, vA;
            void main() {
              vec3 n = normalize(normalMatrix * normal);
              float l = clamp(dot(n, normalize(vec3(0.6, 0.6, 0.53))), 0.0, 1.0);
              vL = 0.42 + 0.62 * l * l + 0.35 * pow(l, 14.0);
              vVein = aVein;
              vA = smoothstep(0.0, 0.4, n.z) * smoothstep(0.75, 1.0, uForm);
              // the chambers tighten with each beat; the great vessels hold still
              vec4 mv = modelViewMatrix * vec4(position * (1.0 - 0.09 * uPulse * aPulse), 1.0);
              gl_PointSize = max((aVein > 0.5 ? 0.8 : mix(1.75, 1.15, aPulse)) * uScale / -mv.z, 1.0);
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: /* glsl */ `
            uniform vec3 uHeartColor;
            uniform float uPulse, uFade, uChest;
            varying float vL, vVein, vA;
            void main() {
              float d = length(gl_PointCoord - 0.5);
              if (d > 0.5) discard;
              vec3 col = mix(uHeartColor * vL * (1.0 + 0.35 * uPulse), vec3(1.0), vVein * 0.8);
              gl_FragColor = vec4(col, smoothstep(0.5, 0.2, d) * vA * uFade * uChest * (0.8 + 0.2 * uPulse));
            }`,
          transparent: true,
          depthWrite: false,
          depthTest: false,
        }),
      );
      points.position.copy(HEART);
      points.scale.setScalar(HEART_SIZE);
      points.renderOrder = 4;
      return points;
    }

    const figure = new THREE.Group();
    figure.add(...makeBody(bodyUniforms), makeHeart(bodyUniforms), heartCore, heartHalo);
    figure.scale.setScalar(1.28);
    scene.add(figure);

    /* ── Story mode only: a second, fainter twin for the "possible future" ──
       Same particles, drawn again beside the first with a drifted (amber) heart.
       Not created at all for the hero. */
    let ghost: THREE.Group | null = null;
    let ghostUniforms: Record<string, THREE.IUniform> | null = null;
    let ghostHeart: THREE.Sprite | null = null;
    let wristGlow: THREE.Sprite | null = null;
    let wristBand: THREE.Points | null = null;
    interface RecordPage {
      mesh: THREE.Mesh;
      from: THREE.Vector3;
      offset: number;
      tilt: number;
    }
    const recordPages: RecordPage[] = [];
    if (journey) {
      ghostUniforms = THREE.UniformsUtils.clone(bodyUniforms) as Record<string, THREE.IUniform>;
      ghostUniforms.uHeartColor.value = exact("#ffa040");
      ghostUniforms.uScanOn.value = 0;
      ghostUniforms.uFade.value = 0;
      ghostHeart = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture("rgba(255,236,205,0.95)", "rgba(255,171,77,0.5)"),
          transparent: true,
          depthWrite: false,
          depthTest: false,
          opacity: 0,
        }),
      );
      ghostHeart.renderOrder = 3;
      ghostHeart.position.copy(HEART);
      ghost = new THREE.Group();
      ghost.add(...makeBody(ghostUniforms), makeHeart(ghostUniforms), ghostHeart);
      ghost.scale.setScalar(1.28);
      ghost.visible = false;
      scene.add(ghost);

      // Step 1: a soft glow at one wrist and a denser band of brighter points
      // around it, where a wristband would sit.
      wristGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture("rgba(255,255,255,0.9)", "rgba(150,205,255,0.45)"),
          transparent: true,
          depthWrite: false,
          opacity: 0,
        }),
      );
      wristGlow.position.copy(WRIST);
      wristGlow.scale.setScalar(0.18);
      const BAND = compact ? 500 : 900;
      const bandDots = scatterOnBody(body, BAND, (x, y, z) => {
        const dx = x - WRIST.x, dy = y - WRIST.y, dz = z - WRIST.z;
        if (Math.hypot(dx, dy, dz) > 0.07) return 0;
        return Math.abs(dx * FOREARM.x + dy * FOREARM.y + dz * FOREARM.z) < 0.014 ? 1 : 0;
      });
      const bandPos = bandDots.positions; // lifted off the skin by the thickness of a band
      for (let i = 0; i < bandPos.length; i++) bandPos[i] += bandDots.normals[i] * 0.004;
      const bandGeo = new THREE.BufferGeometry();
      bandGeo.setAttribute("position", new THREE.BufferAttribute(bandPos, 3));
      wristBand = new THREE.Points(
        bandGeo,
        new THREE.PointsMaterial({
          size: 0.007,
          map: glowTexture("rgba(255,255,255,1)", "rgba(190,225,255,0.6)"),
          transparent: true,
          opacity: 0,
          color: 0xe6f4ff,
          depthWrite: false,
        }),
      );
      figure.add(wristGlow, wristBand);

      // Step 2: a few small report pages that drift in to the figure and fade,
      // as if being added to its memory.
      const pageTexture = (function () {
        const cv = document.createElement("canvas");
        cv.width = 64;
        cv.height = 80;
        const ctx = cv.getContext("2d")!;
        ctx.fillStyle = "rgba(120,170,240,0.20)";
        ctx.strokeStyle = "rgba(200,226,255,0.95)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(4, 4, 56, 72, 7);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(200,226,255,0.7)";
        [22, 34, 46, 58].forEach(function (y, i) {
          ctx.beginPath();
          ctx.moveTo(14, y);
          ctx.lineTo(i === 3 ? 36 : 50, y);
          ctx.stroke();
        });
        return new THREE.CanvasTexture(cv);
      })();
      const PAGES = compact ? 5 : 7;
      for (let i = 0; i < PAGES; i++) {
        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(0.105, 0.131),
          new THREE.MeshBasicMaterial({ map: pageTexture, transparent: true, opacity: 0, depthWrite: false }),
        );
        mesh.visible = false;
        scene.add(mesh);
        const side = i % 2 === 0 ? 1 : -1;
        recordPages.push({
          mesh,
          from: new THREE.Vector3(side * (0.8 + Math.random() * 0.4), 0.8 + Math.random() * 1.0, 0.25 + Math.random() * 0.45),
          offset: i / PAGES,
          tilt: (Math.random() - 0.5) * 0.7,
        });
      }
    }

    /* ── Tilted, depth-faded perspective rings ── */
    const ringVert =
      "varying float vZ; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }";
    const ringFrag =
      "uniform vec3 uColor; uniform float uOpacity, uNear, uFar; varying float vZ;" +
      "void main(){ float f = smoothstep(uFar, uNear, vZ); gl_FragColor = vec4(uColor, uOpacity * mix(0.12, 1.0, f)); }";
    function makeRingMat(color: string, opacity: number) {
      return new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uOpacity: { value: opacity },
          uNear: { value: 3.2 },
          uFar: { value: 5.4 },
        },
        vertexShader: ringVert,
        fragmentShader: ringFrag,
        transparent: true,
        depthWrite: false,
      });
    }
    const DEG = Math.PI / 180;
    interface OrbitRing {
      pivot: THREE.Group;
      speed: number;
    }
    const rings: OrbitRing[] = [];
    function addRing(
      radius: number,
      inclDeg: number,
      tiltZ: number,
      color: string,
      opacity: number,
      speed: number,
      cy: number,
    ) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 180; i++) {
        const a = (i / 180) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), makeRingMat(color, opacity));
      line.rotation.x = inclDeg * DEG;
      line.rotation.z = tiltZ;
      const pivot = new THREE.Group();
      pivot.position.y = cy;
      pivot.add(line);
      scene.add(pivot);
      rings.push({ pivot, speed });
    }
    // Gently-tilted, nested orbital rings that clearly encircle the figure
    // (their arcs stay well off the body axis, so they never cut through it).
    if (showRings) {
      addRing(1.04, 18, 0.06, "#3f7fd6", 0.62, 0.09, FIGURE_Y);
      addRing(1.18, 22, -0.1, "#5a8fd8", 0.44, -0.06, FIGURE_Y);
      if (!compact) addRing(1.32, 26, 0.03, "#82a9de", 0.3, 0.045, FIGURE_Y);
    }

    /* ── Soft platform glow (replaces the flat disc/ring) ── */
    function platformGlow(radius: number, opacity: number, inner: string, mid: string) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 256;
      const ctx = cv.getContext("2d")!;
      const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
      g.addColorStop(0, inner);
      g.addColorStop(0.55, mid);
      g.addColorStop(1, "rgba(90,115,170,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
      const mesh = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 56),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity, depthWrite: false }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.004;
      mesh.scale.y = 0.62; // elliptical footprint in perspective
      scene.add(mesh);
    }
    platformGlow(1.25, 0.6, "rgba(120,150,210,0.10)", "rgba(110,140,200,0.05)"); // wide ambient base
    platformGlow(0.78, 0.95, "rgba(70,100,165,0.32)", "rgba(90,115,175,0.12)"); // tighter core

    /* ── Ambient particle drift ── */
    let ambient: THREE.Points | null = null;
    let ambBase: Float32Array | null = null;
    let ambPhase: Float32Array | null = null;
    if (!compact) {
      const AMB = 28;
      const ap = new Float32Array(AMB * 3);
      ambBase = new Float32Array(AMB * 3);
      ambPhase = new Float32Array(AMB);
      for (let i = 0; i < AMB; i++) {
        const x = (Math.random() - 0.5) * 3.2;
        const y = 0.3 + Math.random() * 1.9;
        const z = (Math.random() - 0.5) * 2.2;
        ap[i * 3] = ambBase[i * 3] = x;
        ap[i * 3 + 1] = ambBase[i * 3 + 1] = y;
        ap[i * 3 + 2] = ambBase[i * 3 + 2] = z;
        ambPhase[i] = Math.random() * 6.283;
      }
      const ag = new THREE.BufferGeometry();
      ag.setAttribute("position", new THREE.BufferAttribute(ap, 3));
      ambient = new THREE.Points(
        ag,
        new THREE.PointsMaterial({
          size: 0.045,
          map: glowTexture("rgba(255,255,255,0.9)", "rgba(150,195,255,0.5)"),
          transparent: true,
          opacity: 0.45,
          color: 0x9bc0ef,
          depthWrite: false,
        }),
      );
      scene.add(ambient);
    }

    /* ── Resize ── */
    let appliedW = 0;
    let appliedH = 0;
    function resize() {
      const w = container!.clientWidth;
      const h = container!.clientHeight;
      if (!w || !h) return;
      appliedW = w;
      appliedH = h;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      bodyUniforms.uScale.value = (h * Math.min(window.devicePixelRatio, 2)) / 105;
      if (ghostUniforms) ghostUniforms.uScale.value = bodyUniforms.uScale.value;
    }
    const twinResizeObserver = new ResizeObserver(resize);
    twinResizeObserver.observe(container);
    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(resize);
    const firstPaints = [0, 100, 400, 1000].map((ms) =>
      window.setTimeout(() => {
        resize();
        renderer.render(scene, camera);
      }, ms),
    );

    /* ── Animate ── */
    const clock = new THREE.Clock();
    let elapsed = 0;
    function heartbeat(ph: number) {
      const p =
        Math.exp(-Math.pow((ph - 0.07) * 10.5, 2)) + 0.45 * Math.exp(-Math.pow((ph - 0.3) * 9.0, 2));
      return Math.min(p, 1);
    }
    const SCAN_LO = 0.05, SCAN_HI = 1.78, SCAN_PERIOD = 8;
    let beatPhase = 0;
    let driftNow = driftRef.current;
    let scrollNow = 0;
    let announced = false;
    const CALM = exact("#8fcaff");
    const DRIFTED = exact("#ffa040");
    const WHITE = new THREE.Color("#ffffff");
    const SPRITE_DRIFTED = new THREE.Color("#ffc27a");
    let rafId = 0;
    let running = false;
    let formT = 0; // seconds of on-screen time since the figure began to form
    const FORM_SECONDS = 2.4;

    // Story mode state (all stay at zero for the hero).
    let wWrist = 0; // 0..1, how far the camera has moved in to the wrist
    let wFuture = 0; // 0..1, how far the "future" twin has appeared
    let wRecords = 0; // 0..1, how strongly the drifting report pages show
    let recT = 0; // their own clock
    const CHEST = new THREE.Vector3(0.04, 1.56, 0.14); // where the pages arrive
    let settle = 0; // 0..1, how far the slow turn has stopped to face the viewer
    let ghostBeat = 0;
    const CAM_BODY = new THREE.Vector3(0, 1.05, 4.35);
    const LOOK_BODY = new THREE.Vector3(0, 1.05, 0);
    const CAM_WRIST = new THREE.Vector3(0.72, 1.42, 1.75);
    const LOOK_WRIST = new THREE.Vector3(0.37, 1.34, 0.1);
    const CAM_FUTURE = new THREE.Vector3(0.12, 1.08, 4.95);
    const LOOK_FUTURE = new THREE.Vector3(0.12, 1.05, 0);
    const _cam = new THREE.Vector3();
    const _look = new THREE.Vector3();

    /* ── Pointer interactivity: the twin turns toward the cursor ──
       Damped follow (no snap), hover-capable devices only, off under
       reduced motion. Listens on window so the floating cards overlaying
       the canvas don't create dead zones. */
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let targetYaw = 0;
    let targetPitch = 0;
    let yaw = 0;
    let pitch = 0;
    function onPointerMove(e: MouseEvent) {
      const r = container!.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1.4, 1.4);
      const ny = THREE.MathUtils.clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1.4, 1.4);
      targetYaw = nx * 0.34; // turn toward cursor
      targetPitch = ny * 0.08; // subtle nod
    }
    function onPointerLeave() {
      targetYaw = 0;
      targetPitch = 0;
    }
    const pointerOn = canHover && !reduceMotion;
    if (pointerOn) {
      window.addEventListener("mousemove", onPointerMove, { passive: true });
      document.addEventListener("mouseleave", onPointerLeave);
    }

    function frame() {
      if (container!.clientWidth !== appliedW || container!.clientHeight !== appliedH) resize();
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!reduceMotion) elapsed += dt;
      const t = elapsed;

      // damped pointer follow (~200ms settle)
      const k = 1 - Math.exp(-dt * 5);
      yaw += (targetYaw - yaw) * k;
      pitch += (targetPitch - pitch) * k;

      // ease toward the requested drift state (~1.5s)
      driftNow += (driftRef.current - driftNow) * (1 - Math.exp(-dt * 1.6));

      // how far the container has scrolled up out of view, 0..1
      if (scrollLinked && !reduceMotion) {
        const r = container!.getBoundingClientRect();
        const target = r.height ? THREE.MathUtils.clamp(-r.top / r.height, 0, 1) : 0;
        scrollNow += (target - scrollNow) * (1 - Math.exp(-dt * 8));
      }

      if (journey) {
        // ease toward the requested focus (~0.6s)
        const f = focusRef.current;
        const kf = 1 - Math.exp(-dt * 3.2);
        wWrist += ((f === "wrist" ? 1 : 0) - wWrist) * kf;
        wFuture += ((f === "future" ? 1 : 0) - wFuture) * kf;
        wRecords += ((f === "records" ? 1 : 0) - wRecords) * kf;
        // The slow turn carries on while looking at the whole body, and settles
        // to face the viewer while a detail is in focus.
        settle = Math.max(wWrist, wFuture);
      }

      figure.rotation.y =
        Math.sin(t * SETTINGS.swaySpeed) * SETTINGS.swayAngle * (1 - settle) + yaw * (1 - wWrist) + scrollNow * 1.5;
      figure.rotation.x = pitch;
      // seen from the side or behind, the heart sinks back into the body
      const chest = THREE.MathUtils.smoothstep(Math.cos(figure.rotation.y), 0.1, 0.65);
      bodyUniforms.uChest.value = chest;
      if (ghostUniforms) ghostUniforms.uChest.value = chest;
      figure.position.y = reduceMotion ? 0 : Math.sin(t * 0.6) * 0.012;

      // slight opposing camera sway for parallax depth; pull back on scroll
      camera.position.x = -yaw * 0.22;
      camera.position.z = 4.35 + scrollNow * 1.4;
      camera.lookAt(0, 1.05, 0);

      if (journey) {
        _cam.copy(CAM_BODY).lerp(CAM_WRIST, wWrist).lerp(CAM_FUTURE, wFuture);
        _look.copy(LOOK_BODY).lerp(LOOK_WRIST, wWrist).lerp(LOOK_FUTURE, wFuture);
        camera.position.set(_cam.x - yaw * 0.22 * (1 - wWrist), _cam.y, _cam.z);
        camera.lookAt(_look);
        figure.position.x = -0.36 * wFuture;
        bodyUniforms.uWrist.value = wWrist;
        if (wristGlow && wristBand) {
          const wp = reduceMotion ? 0.7 : 0.6 + 0.4 * Math.sin(t * 4.2);
          (wristGlow.material as THREE.SpriteMaterial).opacity = wWrist * (0.2 + 0.5 * wp);
          wristGlow.scale.setScalar(0.15 + 0.05 * wp);
          (wristBand.material as THREE.PointsMaterial).opacity = wWrist * 0.95;
          wristGlow.visible = wristBand.visible = wWrist > 0.01;
        }
        if (recordPages.length) {
          if (!reduceMotion) recT += dt;
          for (let i = 0; i < recordPages.length; i++) {
            const r = recordPages[i];
            const c = (recT / 3.8 + r.offset) % 1; // 0 = far out, 1 = arrived
            const e = c * c * (3 - 2 * c);
            const op = wRecords * Math.min(c / 0.18, 1) * Math.min((1 - c) / 0.3, 1) * 0.9;
            r.mesh.visible = op > 0.01;
            if (!r.mesh.visible) continue;
            r.mesh.position.copy(r.from).lerp(CHEST, e);
            r.mesh.rotation.z = r.tilt * (1 - e);
            r.mesh.scale.setScalar(1 - 0.6 * e);
            (r.mesh.material as THREE.MeshBasicMaterial).opacity = op;
          }
        }
        if (ghost && ghostUniforms && ghostHeart) {
          ghost.visible = wFuture > 0.01;
          if (ghost.visible) {
            ghost.position.set(0.58 * wFuture + 0.1, figure.position.y, -0.18);
            ghost.rotation.y = figure.rotation.y;
            ghostBeat = (ghostBeat + (dt * 98) / 60) % 1; // the drifted, faster pace
            const gp = reduceMotion ? 0.25 : heartbeat(ghostBeat);
            ghostUniforms.uTime.value = t;
            ghostUniforms.uPulse.value = gp;
            ghostUniforms.uForm.value = 1;
            ghostUniforms.uWaveR.value = ghostBeat * 1.5;
            ghostUniforms.uFade.value = 0.5 * wFuture;
            ghostHeart.scale.setScalar(0.3 + gp * 0.1);
            (ghostHeart.material as THREE.SpriteMaterial).opacity = (0.2 + gp * 0.25) * wFuture;
          }
        }
      }

      // 72 bpm at rest, rising to ~98 when drifted
      beatPhase = (beatPhase + (dt * (72 + 26 * driftNow)) / 60) % 1;
      const pulse = SETTINGS.heartbeat && !reduceMotion ? heartbeat(beatPhase) : 0.25;
      (bodyUniforms.uHeartColor.value as THREE.Color).copy(CALM).lerp(DRIFTED, driftNow);
      (heartCore.material as THREE.SpriteMaterial).color.copy(WHITE).lerp(SPRITE_DRIFTED, driftNow);
      (heartHalo.material as THREE.SpriteMaterial).color.copy(WHITE).lerp(SPRITE_DRIFTED, driftNow);
      bodyUniforms.uTime.value = t;
      bodyUniforms.uPulse.value = pulse;
      if (!reduceMotion) bodyUniforms.uBreath.value = 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 4.6); // 13 breaths a minute
      if (!reduceMotion) {
        formT += dt;
        bodyUniforms.uForm.value = Math.min(1, formT / FORM_SECONDS);
        // the ripple starts at the heart on the beat and runs outward
        bodyUniforms.uWaveR.value = beatPhase * 1.5;
      }
      if (bodyUniforms.uScanOn.value > 0) {
        bodyUniforms.uScanY.value = SCAN_LO + ((t % SCAN_PERIOD) / SCAN_PERIOD) * (SCAN_HI - SCAN_LO);
      }

      heartCore.scale.setScalar(0.12 + pulse * 0.05);
      heartHalo.scale.setScalar(0.34 + pulse * 0.14);
      (heartCore.material as THREE.SpriteMaterial).opacity = (0.12 + pulse * 0.2) * chest;
      (heartHalo.material as THREE.SpriteMaterial).opacity = (0.3 + pulse * 0.3) * chest;
      if (!reduceMotion && formT < FORM_SECONDS + 0.6) {
        // the heart lights up once the chest around it has formed
        const lit = THREE.MathUtils.smoothstep(formT / FORM_SECONDS, 0.6, 1.1);
        (heartCore.material as THREE.SpriteMaterial).opacity *= lit;
        (heartHalo.material as THREE.SpriteMaterial).opacity *= lit;
      }

      for (let i = 0; i < rings.length; i++) {
        rings[i].pivot.rotation.y = reduceMotion ? rings[i].speed * 8 : t * rings[i].speed;
      }

      if (ambient && ambBase && ambPhase && !reduceMotion) {
        const arr = ambient.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < ambPhase.length; i++) {
          arr[i * 3] = ambBase[i * 3] + Math.sin(t * 0.25 + ambPhase[i]) * 0.06;
          arr[i * 3 + 1] = ambBase[i * 3 + 1] + Math.sin(t * 0.32 + ambPhase[i] * 1.7) * 0.05;
          arr[i * 3 + 2] = ambBase[i * 3 + 2] + Math.cos(t * 0.22 + ambPhase[i]) * 0.06;
        }
        ambient.geometry.attributes.position.needsUpdate = true;
        (ambient.material as THREE.PointsMaterial).opacity = 0.32 + (Math.sin(t * 0.8) * 0.5 + 0.5) * 0.18;
      }

      renderer.render(scene, camera);
      if (!announced) {
        announced = true;
        onReadyRef.current?.();
      }
      if (running) rafId = requestAnimationFrame(frame);
    }
    function start() {
      if (running) return;
      running = true;
      clock.getDelta(); // drop the idle gap so motion doesn't jump
      rafId = requestAnimationFrame(frame);
    }
    function stop() {
      running = false;
      cancelAnimationFrame(rafId);
    }

    /* ── Pause when offscreen ── */
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    io.observe(container);
    start();

    /* ── Cleanup ── */
    return () => {
      stop();
      if (pointerOn) {
        window.removeEventListener("mousemove", onPointerMove);
        document.removeEventListener("mouseleave", onPointerLeave);
      }
      io.disconnect();
      firstPaints.forEach((id) => clearTimeout(id));
      twinResizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      scene.traverse((obj) => {
        const anyObj = obj as unknown as {
          geometry?: THREE.BufferGeometry;
          material?: THREE.Material | THREE.Material[];
        };
        anyObj.geometry?.dispose();
        const m = anyObj.material;
        if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
        else m?.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [dark, scrollLinked, showRings, journey]);

  return (
    <div className={`relative w-full h-full ${dark ? "" : "canvas-fade"} ${className ?? ""}`}>
      {/* soft seating glow behind the twin */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: dark
            ? "radial-gradient(40% 42% at 50% 46%, rgba(64,140,236,0.26), rgba(64,140,236,0.08) 55%, rgba(64,140,236,0) 76%)"
            : "radial-gradient(44% 42% at 50% 44%, rgba(176,202,243,0.30), rgba(176,202,243,0.10) 55%, rgba(176,202,243,0) 76%)",
        }}
      />
      <div ref={containerRef} className="absolute inset-0" />
    </div>
  );
}
