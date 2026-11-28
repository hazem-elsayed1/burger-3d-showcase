import React, { useEffect, useMemo } from 'react';
import { BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute, TubeGeometry, Vector2, Vector3 } from 'three';
import { foodFinish } from './burger-materials';

const tau = Math.PI * 2;
const random = (seed) => {
  const fraction = Math.sin(seed * 91.131 + 4.72) * 43758.5453;
  return fraction - Math.floor(fraction);
};
const profile = (points) => points.map(([radius, height]) => new Vector2(radius, height));

function potatoMesh(seed) {
  const positions = [];
  const colors = [];
  const triangles = [];
  const bands = 24;
  const sides = 16;
  const roasted = new Color('#c19670');
  const golden = new Color('#fff0d8');
  const tint = new Color();
  const phase = tau * random(seed + 11);
  for (let ring = 0; ring <= bands; ring++) {
    const length = ring / bands;
    const tip = Math.min(1, Math.sin(Math.PI * length) * 7);
    const width = .079 * (1 + .15 * Math.sin(length * 7.3 + phase));
    const bend = (.12 + .05 * random(seed)) * length ** 2 * Math.sin(length * 3.4 + phase);
    for (let slice = 0; slice < sides; slice++) {
      const angle = slice / sides * tau;
      const x = Math.cos(angle);
      const z = Math.sin(angle);
      const edge = 1 + .10 * Math.sin(3 * angle + length * 7 + phase) + .045 * Math.sin(13 * angle - length * 19);
      positions.push(
        bend + tip * width * Math.sign(x) * Math.abs(x) ** .58 * edge,
        length - .5 + tip * .015 * Math.sin(3 * angle + phase),
        tip * width * .83 * Math.sign(z) * Math.abs(z) ** .58 * edge,
      );
      tint.copy(roasted).lerp(golden, .40 + .41 * tip + .18 * random(seed * 983 + ring * 19 + slice));
      colors.push(tint.r, tint.g, tint.b);
      if (ring === bands) continue;
      const a = ring * sides + slice;
      const b = ring * sides + (slice + 1) % sides;
      triangles.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

const portion = Array.from({ length: 27 }, (_, index) => {
  const x = (index % 6 - 2.5) * .172 + .10 * (random(index + 47) - .5);
  const z = (Math.floor(index / 6) - 1.9) * .167 + .12 * (random(index + 93) - .5);
  return {
    x, z,
    length: .93 + .87 * random(index + 125),
    lean: (z + .23 * (random(index + 81) - .5)) * .64,
    spin: tau * random(index + 120),
    tilt: -.51 * x + .22 * (random(index + 39) - .5),
  };
});

const sleeve = [
  { size: [1.29, .052, 1.02], position: [0, .026, 0] },
  { size: [1.32, .52, .045], position: [0, .255, .52], rotation: [-.16, 0, 0] },
  { size: [1.32, .75, .043], position: [0, .36, -.50], rotation: [.16, 0, 0] },
  { size: [.04, .58, .99], position: [-.63, .28, 0], rotation: [0, 0, -.15] },
  { size: [.04, .58, .99], position: [.63, .28, 0], rotation: [0, 0, .15] },
];

export function Fries({ crust, paper }) {
  const shapes = useMemo(() => Array.from({ length: 6 }, (_, i) => potatoMesh(i + 1)), []);
  useEffect(() => () => shapes.forEach((shape) => shape.dispose()), [shapes]);
  const fryFinish = foodFinish(crust, .36);
  return (
    <>
      {sleeve.map(({ size, position, rotation }, index) => (
        <mesh key={index} position={position} rotation={rotation} castShadow receiveShadow>
          <boxGeometry args={size} />
          <meshStandardMaterial {...foodFinish(paper, .14)} vertexColors={false} color="#9e7050" roughness={.87} />
        </mesh>
      ))}
      {portion.map(({ x, z, length, lean, spin, tilt }, index) => (
        <mesh key={index} geometry={shapes[index % shapes.length]}
          position={[x, .24 + length / 2, z]} rotation={[lean, spin, tilt]} scale-y={length} castShadow receiveShadow>
          <meshStandardMaterial {...fryFinish} roughness={.69} />
        </mesh>
      ))}
    </>
  );
}

const milk = profile([[0, .055], [.34, .055], [.379, .095], [.425, .69], [.498, 1.36], [.491, 1.42], [0, 1.42]]);
const cup = profile([[.32, .035], [.379, .042], [.402, .088], [.452, .69], [.522, 1.37], [.55, 1.41], [.55, 1.448]]);
const dome = profile([
  [.558, 1.435], [.558, 1.48], [.52, 1.531], [.49, 1.78], [.405, 1.926], [.312, 2.014], [.153, 2.071], [.077, 2.082],
]);
const dipCase = profile([
  [0, .02], [.345, .02], [.367, .06], [.424, .278], [.447, .288], [.449, .328], [.405, .326], [.391, .30], [.324, .07], [0, .07],
]);
const dipFill = profile([[0, .10], [.327, .10], [.396, .282], [.376, .288], [.15, .281], [0, .28]]);

function whippedCream() {
  const segments = 128;
  const lobes = 18;
  const curve = new CatmullRomCurve3(Array.from({ length: 90 }, (_, index) => {
    const length = index / 89;
    const angle = tau * 2.78 * length;
    const radius = .373 * (1 - length) ** .77 + .017;
    return new Vector3(Math.cos(angle) * radius, 1.45 + .54 * length, Math.sin(angle) * radius);
  }));
  const geometry = new TubeGeometry(curve, segments, .11, lobes, false);
  const positions = geometry.attributes.position;
  const center = new Vector3();
  const vertex = new Vector3();
  for (let ring = 0; ring <= segments; ring++) {
    const length = ring / segments;
    curve.getPointAt(length, center);
    for (let side = 0; side <= lobes; side++) {
      const index = ring * (lobes + 1) + side;
      const rib = 1 + .12 * Math.cos(tau * side * 6 / lobes);
      const taper = Math.min(1, (1 - length) * 16) * (.94 - .42 * length);
      vertex.fromBufferAttribute(positions, index).sub(center).multiplyScalar(rib * taper).add(center);
      positions.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function Shake({ chocolate, cream }) {
  const topping = useMemo(whippedCream, []);
  useEffect(() => () => topping.dispose(), [topping]);
  return (
    <>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[milk, 80]} />
        <meshPhysicalMaterial map={chocolate} roughness={.54} clearcoat={.40} clearcoatRoughness={.26} />
      </mesh>
      <mesh geometry={topping} castShadow receiveShadow>
        <meshPhysicalMaterial {...foodFinish(cream, .15)} vertexColors={false} roughness={.67} />
      </mesh>
      <mesh position={[.021, 1.938, -.015]} rotation-z={-.093} castShadow>
        <cylinderGeometry args={[.040, .040, .53, 18, 1, true]} />
        <meshPhysicalMaterial color="#672723" roughness={.35} side={DoubleSide} />
      </mesh>
      {[[cup, .23], [dome, .20]].map(([surface, opacity], index) => (
        <mesh key={index} renderOrder={2 + index}>
          <latheGeometry args={[surface, 80]} />
          <meshPhysicalMaterial color="#f6e8dc" roughness={.17} transparent opacity={opacity}
            depthWrite={false} metalness={.18} clearcoat={.87} clearcoatRoughness={.10} />
        </mesh>
      ))}
      <mesh position-y={1.45} rotation-x={-Math.PI / 2} renderOrder={4}>
        <torusGeometry args={[.551, .019, 12, 90]} />
        <meshPhysicalMaterial color="#eee5dd" roughness={.20} transparent opacity={.72} depthWrite={false} />
      </mesh>
    </>
  );
}

export function Dip() {
  return (
    <>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[dipCase, 56]} />
        <meshPhysicalMaterial color="#e6cfac" roughness={.58} clearcoat={.24} />
      </mesh>
      <mesh>
        <latheGeometry args={[dipFill, 56]} />
        <meshPhysicalMaterial color="#a34926" roughness={.32} clearcoat={.28} />
      </mesh>
    </>
  );
}
