import bodyDataUrl from "./twin-body.bin?inline";

/**
 * The human body behind the digital twin.
 *
 * Made from the MakeHuman base mesh and male body shapes, which are free for
 * any use (CC0, see public/licenses/MakeHuman-CC0.txt), posed standing at ease.
 * To stay small the file holds the left half only (100 KB) and the right half is
 * mirrored here. It ships inside the 3D chunk, so it needs no extra request.
 *
 * File layout, little endian: "TWN1", vertex count (u16), quad count (u16),
 * units per step (f32), positions (3 x i16, y measured from 1), quads (4 x u16),
 * and one byte per vertex saying how open to the light it is.
 */
export interface TwinBody {
  positions: Float32Array;
  normals: Float32Array;
  /** 0 = deep in a fold, 1 = fully open to the light. */
  open: Float32Array;
  index: Uint16Array;
}

let cached: TwinBody | null = null;

export function getTwinBody(): TwinBody {
  if (cached) return cached;
  const raw = atob(bodyDataUrl.slice(bodyDataUrl.indexOf(",") + 1));
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  const view = new DataView(bytes.buffer);
  const half = view.getUint16(4, true);
  const quads = view.getUint16(6, true);
  const step = view.getFloat32(8, true);

  // Vertices on the centre line (x = 0) are shared by both halves.
  const mirror = new Uint16Array(half);
  let total = half;
  for (let i = 0; i < half; i++) {
    mirror[i] = view.getInt16(12 + i * 6, true) === 0 ? i : total++;
  }

  const positions = new Float32Array(total * 3);
  const open = new Float32Array(total);
  const quadsAt = 12 + half * 6;
  const openAt = quadsAt + quads * 8;
  for (let i = 0; i < half; i++) {
    const x = view.getInt16(12 + i * 6, true) * step;
    const y = view.getInt16(14 + i * 6, true) * step + 1;
    const z = view.getInt16(16 + i * 6, true) * step;
    positions.set([x, y, z], i * 3);
    open[i] = bytes[openAt + i] / 255;
    if (mirror[i] !== i) {
      positions.set([-x, y, z], mirror[i] * 3);
      open[mirror[i]] = open[i];
    }
  }

  const index = new Uint16Array(quads * 12);
  for (let q = 0, o = 0; q < quads; q++) {
    const at = quadsAt + q * 8;
    const a = view.getUint16(at, true);
    const b = view.getUint16(at + 2, true);
    const c = view.getUint16(at + 4, true);
    const d = view.getUint16(at + 6, true);
    const tris = [a, b, c, a, c, d, mirror[c], mirror[b], mirror[a], mirror[d], mirror[c], mirror[a]];
    index.set(tris, o);
    o += 12;
  }

  // Smooth normals: each vertex averages the faces around it, by area.
  const normals = new Float32Array(total * 3);
  for (let i = 0; i < index.length; i += 3) {
    const n = faceNormal(positions, index[i], index[i + 1], index[i + 2]);
    for (let k = 0; k < 3; k++) {
      const v = index[i + k] * 3;
      normals[v] += n[0];
      normals[v + 1] += n[1];
      normals[v + 2] += n[2];
    }
  }
  for (let i = 0; i < normals.length; i += 3) {
    const l = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= l;
    normals[i + 1] /= l;
    normals[i + 2] /= l;
  }

  cached = { positions, normals, open, index };
  return cached;
}

/** Not normalised: its length is twice the area of the triangle. */
function faceNormal(p: Float32Array, a: number, b: number, c: number): [number, number, number] {
  a *= 3;
  b *= 3;
  c *= 3;
  const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
  const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
  return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
}

export interface SurfaceDots {
  positions: Float32Array;
  normals: Float32Array;
  open: Float32Array;
}

/**
 * Spread `count` dots over the skin. They are laid out in even steps of area
 * rather than fully at random, so there are no clumps or bald patches.
 * `density` can ask for more dots in some places (0 = none at all).
 */
export function scatterOnBody(
  body: TwinBody,
  count: number,
  density: (x: number, y: number, z: number) => number,
): SurfaceDots {
  const { positions: p, normals: n, open, index } = body;
  const tris = index.length / 3;
  const upTo = new Float32Array(tris);
  let sum = 0;
  for (let t = 0; t < tris; t++) {
    const a = index[t * 3], b = index[t * 3 + 1], c = index[t * 3 + 2];
    const mid = (k: number) => (p[a * 3 + k] + p[b * 3 + k] + p[c * 3 + k]) / 3;
    sum += Math.hypot(...faceNormal(p, a, b, c)) * density(mid(0), mid(1), mid(2));
    upTo[t] = sum;
  }
  const out: SurfaceDots = {
    positions: new Float32Array(count * 3),
    normals: new Float32Array(count * 3),
    open: new Float32Array(count),
  };
  let t = 0;
  for (let i = 0; i < count; i++) {
    const target = ((i + Math.random()) / count) * sum;
    while (t < tris - 1 && upTo[t] < target) t++;
    let u = Math.random();
    let v = Math.random();
    if (u + v > 1) {
      u = 1 - u;
      v = 1 - v;
    }
    const w = 1 - u - v;
    const a = index[t * 3], b = index[t * 3 + 1], c = index[t * 3 + 2];
    for (let k = 0; k < 3; k++) {
      out.positions[i * 3 + k] = p[a * 3 + k] * w + p[b * 3 + k] * u + p[c * 3 + k] * v;
      out.normals[i * 3 + k] = n[a * 3 + k] * w + n[b * 3 + k] * u + n[c * 3 + k] * v;
    }
    out.open[i] = open[a] * w + open[b] * u + open[c] * v;
  }
  return out;
}
