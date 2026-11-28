import { BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, LatheGeometry, MathUtils, SplineCurve, Vector2, Vector3 } from 'three';
import { burgerTextures } from './burger-materials';

const { lerp, smoothstep } = MathUtils;
const tau = Math.PI * 2;
const wave = (angle) => Math.sin(3 * angle + .4) + .45 * Math.sin(7 * angle - .7);
const profile = (points) => new SplineCurve(points.map(([r, y]) => new Vector2(r, y)));

function hash(x, y) {
  let bits = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  bits = Math.imul(bits ^ (bits >>> 13), 1274126177);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
}

function noise(u, v, columns, rows) {
  const x = Math.floor(u * columns);
  const y = Math.floor(v * rows);
  const fx = smoothstep(u * columns - x, 0, 1);
  const fy = smoothstep(v * rows - y, 0, 1);
  const right = (x + 1) % columns;
  const upper = (y + 1) % rows;
  return lerp(lerp(hash(x, y), hash(right, y), fx), lerp(hash(x, upper), hash(right, upper), fx), fy);
}

function shadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const shadow = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  shadow.addColorStop(0, '#000d');
  shadow.addColorStop(.42, '#0009');
  shadow.addColorStop(.75, '#0003');
  shadow.addColorStop(1, '#0000');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, 64, 64);
  return new CanvasTexture(canvas);
}

function surface(curve, rings, sample, segments = 128) {
  const geometry = new LatheGeometry(curve.getPoints(rings), segments);
  const positions = geometry.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) {
    const u = Math.floor(i / (rings + 1)) / segments;
    const v = (i % (rings + 1)) / rings;
    const radius = Math.hypot(positions.getX(i), positions.getZ(i));
    const [r, y, color] = sample(radius, positions.getY(i), u % 1, v);
    positions.setXYZ(i, Math.sin(u * tau) * r, y, Math.cos(u * tau) * r);
    color.toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  const normal = new Vector3();
  const seam = new Vector3();
  for (let i = 0; i <= rings; i++) {
    const last = positions.count - rings - 1 + i;
    normal.fromBufferAttribute(normals, i).add(seam.fromBufferAttribute(normals, last)).normalize();
    normals.setXYZ(i, normal.x, normal.y, normal.z);
    normals.setXYZ(last, normal.x, normal.y, normal.z);
  }
  return geometry;
}

const cap = profile([
  [0, -.165], [.72, -.165], [1.2, -.17], [1.385, -.115], [1.45, .003], [1.423, .192],
  [1.32, .371], [1.126, .527], [.86, .638], [.56, .703], [.26, .738], [0, .742],
]);
const heel = profile([
  [0, -.355], [.75, -.355], [1.16, -.315], [1.34, -.247], [1.415, -.133],
  [1.39, -.015], [1.27, .076], [1.12, .09], [.70, .105], [0, .104],
]);
const cutHeel = profile([[1.244, .084], [1.11, .106], [.70, .12], [.3, .119], [0, .112]]);
const cutTint = new Color('#fff3d9');

function bunSurface(top) {
  const toasted = new Color(top ? '#c69d82' : '#c6a17e');
  const golden = new Color('#fff0d5');
  const crumb = new Color('#fff8ef');
  const color = new Color();
  return (r, y, u, v) => {
    const angle = u * tau;
    const lumps = .75 * (noise(u, v, 9, 5) - .5) + .48 * (noise(u, v, 29, 13) - .5);
    const irregularity = wave(angle) + .80 * Math.sin(2 * angle - .8) + .17 * Math.sin(13 * angle + v * 9);
    const mottle = lumps * smoothstep(r, .03, .55) * .18;
    const bake = top ? smoothstep(y, -.08, .62) : 1 - smoothstep(y, -.285, .025);
    const cut = top ? 1 - smoothstep(v, .19, .28) : smoothstep(v, .65, .83);
    color.copy(golden).lerp(toasted, .17 + .52 * bake + mottle).lerp(crumb, cut * .94);
    return [r * (1 + irregularity * .037 + mottle * .17), y + Math.min(1, r) * (irregularity * .048 + lumps * .07), color];
  };
}

function placeSurfacePiece(curve, sample, progress, angle) {
  const { x, y } = curve.getPoint(progress);
  const tangent = curve.getTangent(progress);
  const [radius, height, color] = sample(x, y, angle / tau, progress);
  const normal = new Vector3(Math.sin(angle) * tangent.y, -tangent.x, Math.cos(angle) * tangent.y).normalize();
  return {
    position: new Vector3(Math.sin(angle) * radius, height, Math.cos(angle) * radius),
    normal,
    color: color.clone(),
  };
}

function makeSeeds(sample) {
  const dough = new Color('#eac78b');
  const pale = new Color('#fff2c8');
  const seeds = [];
  for (let i = 0; i < 66; i++) {
    const point = .48 + .49 * (1 - Math.pow(hash(i, 11), .72));
    const angle = hash(i, 49) * tau;
    const piece = placeSurfacePiece(cap, sample, point, angle);
    piece.position.addScaledVector(piece.normal, .009);
    piece.angle = hash(i, 83) * tau;
    piece.scale = new Vector3(.024, .009, .048).multiplyScalar(.64 + .65 * hash(i, 97));
    piece.color.copy(dough).lerp(pale, hash(i, 122));
    seeds.push(piece);
  }
  return seeds;
}

function leafSample(length, cross, blade) {
  const edge = length ** 2.4;
  const rim = Math.abs(cross);
  const tip = .13 + length * (blade.reach - .13);
  const curl = Math.sin(9 * cross + 7 * length + blade.phase)
    + .45 * Math.sin(17 * cross - 9 * length) + .14 * Math.sin(38 * cross + 17 * length);
  const forward = tip + edge * (.075 * curl - .24 * rim ** 1.7);
  const across = cross * Math.sin(Math.PI * (.08 + .57 * length)) * (.56 + .20 * length);
  const height = blade.height + .17 * length ** 2 * (blade.lift - .42 * rim)
    + .093 * edge * curl + .074 * rim ** 2 * Math.sin(14 * length + blade.phase + cross * 2.2);
  return [blade.sin * forward + blade.cos * across, height, blade.cos * forward - blade.sin * across];
}

function lettuceGeometry() {
  const positions = [];
  const colors = [];
  const indices = [];
  const lengths = 30;
  const widths = 36;
  const shade = new Color('#94ae87');
  const tip = new Color('#fff5d8');
  const color = new Color();

  for (let i = 0; i < 9; i++) {
    const angle = tau * i / 9 + .36 * (hash(i, 81) - .5);
    const blade = { sin: Math.sin(angle), cos: Math.cos(angle), phase: tau * hash(i, 70),
      reach: 1.28 + .25 * hash(i, 60), height: -.10 + .09 * hash(i, 62), lift: .25 + .60 * hash(i, 64) };
    const start = positions.length / 3;
    for (let row = 0; row <= lengths; row++) {
      for (let col = 0; col <= widths; col++) {
        const length = row / lengths;
        const cross = 2 * col / widths - 1;
        positions.push(...leafSample(length, cross, blade));
        color.copy(shade).lerp(tip, .27 + .30 * length + .26 * Math.exp(-24 * cross ** 2));
        colors.push(color.r, color.g, color.b);
        if (row === lengths || col === widths) continue;
        const corner = start + row * (widths + 1) + col;
        const next = corner + widths + 1;
        indices.push(corner, next, corner + 1, corner + 1, next, next + 1);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function tomatoGeometry() {
  const slice = profile([[0, -.076], [.48, -.078], [.8, -.075], [.864, -.044], [.868, .046], [.82, .075], [.59, .079], [.33, .078], [0, .076]]);
  const skin = new Color('#db9377');
  const flesh = new Color('#fff3e9');
  const gel = new Color('#cdb0a5');
  const core = new Color('#fff7db');
  const color = new Color();
  return surface(slice, 36, (r, y, u, v) => {
    const angle = u * tau;
    const pocket = Math.sin(5 * angle + .45 * Math.sin(3 * angle) - 1.6 * r);
    const cut = smoothstep(Math.abs(y), .047, .073);
    const chamber = smoothstep(pocket, -.68, .18) * smoothstep(r, .17, .39) * (1 - smoothstep(r, .65, .75));
    color.copy(skin).lerp(flesh, cut * (.69 + .24 * noise(u, v, 17, 11)));
    color.lerp(gel, cut * chamber * .83).lerp(core, cut * (1 - smoothstep(r, .02, .24)) * .7);
    const uneven = noise(u, v, 18, 9) * .025;
    return [r * (1 + .055 * wave(angle)), y * .86 + r * (.022 * Math.sin(5 * angle) + uneven), color];
  });
}

function cheeseGeometry() {
  const slice = profile([[0, -.026], [.65, -.025], [.97, -.024], [1.155, -.027], [1.182, -.005], [1.16, .031], [.9, .036], [.60, .035], [0, .034]]);
  const gold = new Color('#ddac70');
  const bright = new Color('#fff4d7');
  const color = new Color();
  return surface(slice, 30, (r, y, u) => {
    const angle = u * tau;
    const squircle = 1 / (Math.cos(angle) ** 8 + Math.sin(angle) ** 8) ** (1 / 8);
    const radius = r * squircle * (1 + .032 * wave(angle) + .011 * Math.sin(13 * angle));
    const edge = smoothstep(radius, 1.29, 1.53);
    const drip = edge * (.18 + .08 * wave(angle) + .031 * Math.sin(9 * angle)) + r * .021 * Math.sin(10 * angle + 2 * r);
    color.copy(gold).lerp(bright, .49 + .21 * Math.sin(4 * angle + r) * smoothstep(r, .27, 1.15) + .11 * (1 - edge));
    return [radius, y - drip, color];
  });
}

const patty = profile([
  [0, -.22], [.74, -.21], [1.15, -.22], [1.32, -.175], [1.385, -.105],
  [1.375, -.017], [1.39, .075], [1.30, .155], [1.13, .175], [.65, .177], [0, .17],
]);

function pattySurface() {
  const crust = new Color('#c8a48e');
  const griddled = new Color('#fff4e5');
  const color = new Color();
  return (r, y, u) => {
    const angle = u * tau;
    const crustEdge = smoothstep(r, .95, 1.31);
    const x = .5 + Math.sin(angle) * r * .31;
    const z = .5 + Math.cos(angle) * r * .31;
    const sideHeight = .5 + y * .30;
    const n = lerp(noise(x, z, 33, 33), noise(u, sideHeight, 64, 32), crustEdge);
    const char = lerp(noise(x, z, 69, 69), noise(u, sideHeight, 96, 56), crustEdge);
    const crustWave = .043 * wave(angle) + .023 * Math.sin(13 * angle + .7) + .010 * Math.sin(32 * angle);
    const lump = (n - .52) * .115 + (char - .5) * .043;
    color.copy(crust).lerp(griddled, smoothstep(n * .76 + char * .24, .24, .89));
    const edge = smoothstep(r, .08, .65);
    return [r * (1 + crustWave * crustEdge) + edge * lump, y + edge * .26 * lump, color];
  };
}

export function createBurger(atlas, details) {
  const top = bunSurface(true);
  const beef = pattySurface();
  const geometry = {
    sesameBun: surface(cap, 52, top),
    lettuce: lettuceGeometry(),
    tomato: tomatoGeometry(),
    cheese: cheeseGeometry(),
    patty: surface(patty, 68, beef, 192),
    bottomBun: surface(heel, 42, bunSurface(false)),
    cutBun: surface(cutHeel, 22, (r, y, u) => [r * (1 + .027 * wave(u * tau)), y + r * .018 * wave(u * tau), cutTint]),
  };
  const textures = burgerTextures(atlas, details);
  const seeds = makeSeeds(top);
  const shadowMap = shadowTexture();
  return {
    geometry, textures, seeds, shadowMap,
    dispose() {
      [...Object.values(geometry), ...Object.values(textures), shadowMap].forEach((resource) => resource.dispose());
    },
  };
}
