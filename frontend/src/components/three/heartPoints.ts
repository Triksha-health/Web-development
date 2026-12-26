import * as THREE from "three";

/**
 * Points on the surface of an anatomical human heart (not a heart symbol):
 * the two ventricles tapering to the apex, both atria, the aorta with its
 * arch and three branches, the pulmonary trunk and its two arteries, and the
 * superior vena cava. Built from rounded tubes blended into
 * one surface, then sampled.
 *
 * Seen from the front, y up, about 2 units tall. `pulse` says how much each
 * point moves with the beat (the chambers contract, the vessels barely move).
 */
export function heartPoints(count: number) {
  interface Tube {
    a: THREE.Vector3;
    b: THREE.Vector3;
    r1: number;
    r2: number;
    vessel: boolean;
  }
  const tube = (a: number[], b: number[], r1: number, r2: number, vessel = false): Tube => ({
    a: new THREE.Vector3(a[0], a[1], a[2]),
    b: new THREE.Vector3(b[0], b[1], b[2]),
    r1,
    r2,
    vessel,
  });
  const tubes: Tube[] = [
    // chambers
    tube([0.04, 0.2, 0.0], [0.34, -0.74, 0.1], 0.66, 0.17), // left ventricle down to the apex
    tube([-0.3, 0.14, 0.2], [0.04, -0.5, 0.22], 0.47, 0.2), // right ventricle, in front
    tube([-0.56, 0.5, 0.0], [-0.52, 0.6, 0.0], 0.36, 0.33), // right atrium
    tube([-0.36, 0.66, 0.26], [-0.26, 0.74, 0.3], 0.17, 0.13), // right auricle
    tube([0.42, 0.56, -0.24], [0.5, 0.64, -0.24], 0.34, 0.31), // left atrium, behind
    // aorta: up, over the arch, and down behind
    tube([0.02, 0.56, 0.04], [0.0, 1.14, 0.0], 0.18, 0.17, true),
    tube([0.0, 1.14, 0.0], [0.3, 1.42, -0.1], 0.17, 0.16, true),
    tube([0.3, 1.42, -0.1], [0.64, 1.2, -0.22], 0.16, 0.15, true),
    tube([0.64, 1.2, -0.22], [0.72, 0.66, -0.3], 0.15, 0.13, true),
    // the three branches off the arch
    tube([0.08, 1.3, -0.03], [0.0, 1.7, 0.0], 0.068, 0.056, true),
    tube([0.3, 1.46, -0.1], [0.32, 1.78, -0.1], 0.062, 0.05, true),
    tube([0.5, 1.36, -0.17], [0.6, 1.68, -0.18], 0.058, 0.046, true),
    // pulmonary trunk and its two arteries
    tube([-0.12, 0.48, 0.28], [0.16, 0.94, 0.12], 0.17, 0.14, true),
    tube([0.16, 0.94, 0.12], [0.86, 0.98, -0.02], 0.11, 0.085, true),
    tube([0.16, 0.94, 0.12], [-0.36, 1.04, -0.2], 0.11, 0.09, true),
    // superior vena cava
    tube([-0.56, 0.74, -0.05], [-0.52, 1.5, -0.05], 0.125, 0.115, true),
  ];
  const _pa = new THREE.Vector3();
  const _ba = new THREE.Vector3();
  const tubeSdf = (p: THREE.Vector3, t: Tube) => {
    _pa.subVectors(p, t.a);
    _ba.subVectors(t.b, t.a);
    const h = THREE.MathUtils.clamp(_pa.dot(_ba) / _ba.lengthSq(), 0, 1);
    _pa.addScaledVector(_ba, -h);
    return _pa.length() - (t.r1 + (t.r2 - t.r1) * h);
  };
  const smin = (a: number, b: number, k: number) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
  // chambers melt together; vessels keep a crisper join
  const sdf = (p: THREE.Vector3) => {
    let d = 1e9;
    for (let i = 0; i < tubes.length; i++) d = smin(d, tubeSdf(p, tubes[i]), tubes[i].vessel ? 0.07 : 0.16);
    return d;
  };
  const _g = new THREE.Vector3();
  const normalAt = (p: THREE.Vector3, out: THREE.Vector3) => {
    const e = 0.006;
    _g.copy(p);
    _g.x = p.x + e;
    let dx = sdf(_g);
    _g.x = p.x - e;
    dx -= sdf(_g);
    _g.x = p.x;
    _g.y = p.y + e;
    let dy = sdf(_g);
    _g.y = p.y - e;
    dy -= sdf(_g);
    _g.y = p.y;
    _g.z = p.z + e;
    let dz = sdf(_g);
    _g.z = p.z - e;
    dz -= sdf(_g);
    out.set(dx, dy, dz);
    if (out.lengthSq() < 1e-9) out.set(0, 0, 1);
    else out.normalize();
    return out;
  };

  const weights = tubes.map((t) => {
    const len = t.a.distanceTo(t.b);
    const rm = (t.r1 + t.r2) * 0.5;
    // the chambers get extra dots, so their broad fronts do not look hollow
    return (6.283 * rm * len + 6.283 * (t.r1 * t.r1 + t.r2 * t.r2)) * (t.vessel ? 1 : 1.5);
  });
  const totalW = weights.reduce((a, b) => a + b, 0);

  const pos = new Float32Array(count * 3);
  const shade = new Float32Array(count);
  const pulse = new Float32Array(count);
  const normal = new Float32Array(count * 3);
  const vein = new Float32Array(count); // 1 = a coronary artery on the surface
  const p = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const n = new THREE.Vector3();
  const light = new THREE.Vector3(0.42, 0.5, 0.76).normalize();
  const SCALE = 0.72;
  const LIFT = -0.42; // centres the whole organ on the origin
  let made = 0;
  const put = (jitter: number, sh: number, pu: number, ve: number) => {
    shade[made] = sh;
    pulse[made] = pu;
    vein[made] = ve;
    normal[made * 3] = n.x;
    normal[made * 3 + 1] = n.y;
    normal[made * 3 + 2] = n.z;
    pos[made * 3] = p.x * SCALE + (Math.random() - 0.5) * jitter;
    pos[made * 3 + 1] = (p.y + LIFT) * SCALE + (Math.random() - 0.5) * jitter;
    pos[made * 3 + 2] = p.z * SCALE + (Math.random() - 0.5) * jitter;
    made++;
  };

  // The coronary arteries, drawn as paths seen from the front and laid onto
  // the surface. They are what makes the shape read as a heart at a glance.
  const arteries: { path: number[][]; w: number }[] = [
    { path: [[0.12, 0.52], [0.2, 0.32], [0.2, 0.06], [0.26, -0.22], [0.3, -0.5], [0.34, -0.8]], w: 0.024 }, // down the front
    { path: [[0.2, 0.2], [0.36, 0.06], [0.5, -0.12], [0.56, -0.3]], w: 0.016 },
    { path: [[0.23, -0.08], [0.38, -0.24], [0.47, -0.42]], w: 0.014 },
    { path: [[0.21, 0.02], [0.08, -0.12], [-0.02, -0.3]], w: 0.012 },
    { path: [[0.27, -0.3], [0.16, -0.46], [0.12, -0.6]], w: 0.012 },
    { path: [[-0.06, 0.5], [-0.24, 0.36], [-0.42, 0.18], [-0.56, -0.04], [-0.5, -0.26]], w: 0.02 }, // round the right side
    { path: [[-0.5, 0.06], [-0.34, -0.08], [-0.22, -0.28], [-0.12, -0.46]], w: 0.013 },
    { path: [[0.2, 0.42], [0.42, 0.34], [0.6, 0.2]], w: 0.016 },
  ];
  const veinCount = Math.floor(count * 0.075);
  const lens = arteries.map((a) =>
    a.path.reduce((l, q, i) => (i ? l + Math.hypot(q[0] - a.path[i - 1][0], q[1] - a.path[i - 1][1]) : 0), 0)
  );
  const lenSum = lens.reduce((a, b) => a + b, 0);
  arteries.forEach((art, ai) => {
    const curve = new THREE.CatmullRomCurve3(art.path.map((q) => new THREE.Vector3(q[0], q[1], 0)));
    const m = Math.floor((veinCount * lens[ai]) / lenSum);
    for (let k = 0; k < m && made < count; k++) {
      const u = Math.random();
      curve.getPoint(u, p);
      const w = art.w * (1 - 0.55 * u);
      p.x += (Math.random() + Math.random() - 1) * w;
      p.y += (Math.random() + Math.random() - 1) * w;
      p.z = 1.4;
      // walk straight back until the surface is reached
      let d = 1;
      for (let st = 0; st < 40 && d > 0.004; st++) {
        d = sdf(p);
        p.z -= d * 0.9;
        if (p.z < -1) break;
      }
      if (d > 0.02) continue;
      normalAt(p, n);
      p.addScaledVector(n, 0.012);
      put(0.004, 1, 1, 1);
    }
  });

  for (let tries = 0; tries < count * 6 && made < count; tries++) {
    let w = Math.random() * totalW;
    let ti = 0;
    while (w > weights[ti]) {
      w -= weights[ti];
      ti++;
    }
    const t = tubes[ti];
    const u = THREE.MathUtils.clamp(-0.12 + Math.random() * 1.24, 0, 1);
    p.lerpVectors(t.a, t.b, u);
    dir.randomDirection();
    p.addScaledVector(dir, t.r1 + (t.r2 - t.r1) * u);
    // Where parts melt together the real surface bulges out past each part, so
    // move the point onto it; only points deep inside a neighbour are dropped.
    let d = sdf(p);
    if (d < (t.vessel ? -0.1 : -0.36)) continue;
    for (let k = 0; k < 4 && Math.abs(d) > 0.004; k++) {
      normalAt(p, n);
      p.addScaledVector(n, -d);
      d = sdf(p);
    }
    if (Math.abs(d) > 0.02) continue;
    normalAt(p, n);
    const lit = Math.max(0, n.dot(light));
    put(0.01, (0.4 + 0.6 * lit) * (t.vessel ? 1.1 : 1), t.vessel ? 0.2 : 1, 0);
  }
  // if a few samples were rejected, reuse earlier points so none sit at the origin
  for (let i = made; i < count; i++) {
    const j = Math.floor(Math.random() * Math.max(made, 1));
    pos[i * 3] = pos[j * 3];
    pos[i * 3 + 1] = pos[j * 3 + 1];
    pos[i * 3 + 2] = pos[j * 3 + 2];
    shade[i] = shade[j];
    pulse[i] = pulse[j];
    vein[i] = vein[j];
    normal[i * 3] = normal[j * 3];
    normal[i * 3 + 1] = normal[j * 3 + 1];
    normal[i * 3 + 2] = normal[j * 3 + 2];
  }
  return { pos, shade, pulse, normal, vein };
}
