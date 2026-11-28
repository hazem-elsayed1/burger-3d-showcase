import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { DoubleSide, MathUtils, Object3D, TextureLoader, Vector3 } from 'three';
import { createBurger } from './burger-model';
import { foodFinish } from './burger-materials';
import { BurgerCarton } from './burger-carton';
import {
  BURGER_BAY, COMBO_BAYS, LINER_HEIGHT, cameraAmount, labelAmount, layerAmount, layers,
  packingPose, paperLift, sideAmount,
} from './burger-choreography.mjs';
import materialAtlas from './assets/burger-materials.jpg';
import foodDetails from './assets/food-surface-details.jpg';

const { damp, lerp } = MathUtils;

function SesameSeeds({ seeds }) {
  const mesh = useRef(null);

  useLayoutEffect(() => {
    const instance = new Object3D();
    const up = new Vector3(0, 1, 0);
    seeds.forEach(({ position, normal, angle, scale, color }, index) => {
      instance.position.copy(position);
      instance.quaternion.setFromUnitVectors(up, normal);
      instance.rotateY(angle);
      instance.scale.copy(scale);
      instance.updateMatrix();
      mesh.current.setMatrixAt(index, instance.matrix);
      mesh.current.setColorAt(index, color);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.instanceColor.needsUpdate = true;
    mesh.current.computeBoundingSphere();
  }, [seeds]);

  return (
    <instancedMesh ref={mesh} args={[null, null, seeds.length]} receiveShadow>
      <sphereGeometry args={[1, 8, 6]} />
      <meshStandardMaterial roughness={.62} />
    </instancedMesh>
  );
}

function Burger({ progress, playing, onReady, onFailure, labels }) {
  const [atlas, details] = useLoader(TextureLoader, [materialAtlas, foodDetails]);
  const model = useMemo(() => createBurger(atlas.image, details.image), [atlas, details]);
  const gl = useThree((state) => state.gl);
  const stack = useRef(null);
  const floor = useRef(null);
  const carton = useRef(null);
  const lid = useRef(null);
  const sides = useRef([]);
  const labelPoint = useMemo(() => new Vector3(), []);
  const yaw = useRef(-.45);
  const hover = useRef(0);
  const time = useRef(0);
  const { geometry, textures, seeds, shadowMap } = model;

  useEffect(() => () => model.dispose(), [model]);

  useEffect(() => {
    const canvas = gl.domElement;
    const frame = requestAnimationFrame(onReady);
    canvas.addEventListener('webglcontextlost', onFailure);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', onFailure);
    };
  }, [gl, onReady, onFailure]);

  useFrame(({ camera, size, pointer }, delta) => {
    const step = Math.min(delta, .05);
    const scroll = progress.current;
    const expansion = cameraAmount(scroll);
    const { arrival, close, cartonY, cartonZ, cartonYaw, burgerOffset, dock, lidAngle } = packingPose(scroll);
    const airborne = 1 - arrival;
    if (playing) {
      yaw.current += step * lerp(.22, .10, expansion) * airborne;
      time.current += step;
    }
    hover.current = damp(hover.current, pointer.x * .19 * (1 - expansion) * airborne, 4, step);
    const bob = .05 * Math.sin(time.current * 1.7) * (1 - expansion) * airborne;
    const wide = size.width > 500;
    const restZoom = Math.min(size.width / 4.7, size.height / 3.4, 204);
    const spreadZoom = Math.min(size.width / (wide ? 4.9 : 5.5), size.height / 6.92, 140);
    const packingZoom = Math.min(size.width / 8.45, size.height / lerp(9.55, 4.65, close), 154);
    const zoom = lerp(lerp(restZoom, spreadZoom, expansion), packingZoom, arrival);
    const targetY = arrival * lerp(1.20, -.28, close);
    const targetZ = -.90 * arrival * (1 - close);
    const eyeY = targetY + lerp(lerp(2.45, 2.25, expansion), lerp(9.6, 2.55, close), arrival);
    const eyeZ = targetZ + lerp(10, lerp(6.8, 10.4, close), arrival);
    if (camera.position.y !== eyeY || camera.position.z !== eyeZ) {
      camera.position.set(0, eyeY, eyeZ);
      camera.lookAt(0, targetY, targetZ);
      camera.updateMatrixWorld();
    }
    if (camera.zoom !== zoom) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
    const stackY = bob - .37 * expansion + paperLift(scroll) + burgerOffset;
    const stackX = lerp(lerp(0, wide ? -.46 : -.69, expansion), BURGER_BAY * Math.cos(cartonYaw), dock);
    const stackZ = lerp(0, cartonZ - BURGER_BAY * Math.sin(cartonYaw), dock);
    stack.current.position.set(stackX, stackY, stackZ);
    floor.current.position.set(lerp(stackX + .16, 0, arrival), lerp(lerp(-1.36, -3.29, expansion), cartonY - .04, arrival), .16);
    floor.current.scale.set(lerp(1, 2.05, arrival), lerp(1, 1.68, arrival), 1);
    floor.current.material.opacity = lerp(.64, .36, expansion);
    carton.current.visible = arrival > 0;
    carton.current.position.set(0, cartonY, cartonZ);
    carton.current.rotation.y = cartonYaw;
    lid.current.rotation.x = lidAngle;
    sides.current.forEach((side, index) => {
      if (!side) return;
      const { x, z, entry } = COMBO_BAYS[index];
      const amount = sideAmount(scroll, index);
      side.visible = amount > 0;
      side.position.set(x + entry * (1 - amount), LINER_HEIGHT + 3.5 * (1 - amount), z + .24 * (1 - amount));
      side.rotation.z = entry * .32 * (1 - amount);
    });

    stack.current.children.forEach((layer, index) => {
      const { rest, spread, label } = layers[index];
      const amount = layerAmount(scroll, index);
      layer.position.y = lerp(rest, spread, amount);
      layer.children[0].rotation.y = yaw.current + hover.current + amount * (index - 2) * .07;
      const caption = labels.current[index];
      if (!caption) return;
      const visibility = labelAmount(amount);
      caption.style.opacity = visibility;
      if (visibility === 0) return;
      labelPoint.set(stackX + 1.38, stackY + layer.position.y + label, 0).project(camera);
      const x = (labelPoint.x + 1) * size.width / 2;
      const y = (1 - labelPoint.y) * size.height / 2;
      caption.style.transform = `translate3d(${x}px, ${y}px, 0) translateY(-50%)`;
    });
  });

  const bunFinish = foodFinish(textures.bun, .27);
  const tomatoFinish = foodFinish(textures.tomato, .14);
  const ingredients = [
    <>
      <mesh geometry={geometry.sesameBun} castShadow receiveShadow>
        <meshPhysicalMaterial {...bunFinish} roughness={.61} clearcoat={.15} clearcoatRoughness={.48} />
      </mesh>
      <SesameSeeds seeds={seeds} />
    </>,
    <mesh geometry={geometry.lettuce} castShadow receiveShadow>
      <meshPhysicalMaterial {...foodFinish(textures.lettuce, .34)} side={DoubleSide} roughness={.61}
        sheen={.28} sheenColor="#b5c27e" sheenRoughness={.72} />
    </mesh>,
    <>
      <mesh geometry={geometry.tomato} position={[-.40, .005, .40]} rotation={[.03, .31, .02]} castShadow receiveShadow>
        <meshPhysicalMaterial {...tomatoFinish} roughness={.46} clearcoat={.32} clearcoatRoughness={.32} />
      </mesh>
      <mesh geometry={geometry.tomato} position={[.42, -.012, -.35]} rotation={[-.03, .74, -.04]} castShadow receiveShadow>
        <meshPhysicalMaterial {...tomatoFinish} roughness={.48} clearcoat={.26} />
      </mesh>
    </>,
    <mesh geometry={geometry.cheese} rotation={[0, .34, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial {...foodFinish(textures.cheese, .18)} roughness={.46} clearcoat={.26} clearcoatRoughness={.38} />
    </mesh>,
    <mesh geometry={geometry.patty} castShadow receiveShadow>
      <meshPhysicalMaterial {...foodFinish(textures.beef, .41)} roughness={.75}
        clearcoat={.13} clearcoatRoughness={.46} />
    </mesh>,
    <>
      <mesh geometry={geometry.bottomBun} castShadow receiveShadow>
        <meshPhysicalMaterial {...bunFinish} roughness={.70} clearcoat={.11} />
      </mesh>
      <mesh geometry={geometry.cutBun} receiveShadow>
        <meshStandardMaterial {...foodFinish(textures.crumb, .21)} roughness={.96} />
      </mesh>
    </>,
  ];

  return (
    <>
      <group ref={stack} name="Cheeseburger">
        {layers.map(({ name, rest }, index) => (
          <group name={name} key={name} position-y={rest}>
            <group>{ingredients[index]}</group>
          </group>
        ))}
      </group>
      <BurgerCarton carton={carton} lid={lid} sides={sides} textures={textures} />
      <mesh ref={floor} position-y={-1.36} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[4.55, 3.25]} />
        <meshBasicMaterial map={shadowMap} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}

function Studio() {
  return (
    <>
      <hemisphereLight args={['#eedfcd', '#452e29', .68]} />
      <directionalLight
        color="#ffead5"
        position={[-4, 6.5, 4.5]}
        intensity={1.18}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-normalBias={.025}
        shadow-bias={-.0003}
        shadow-radius={7}
      />
      <directionalLight color="#ffb64d" position={[3.8, 2.6, -3.4]} intensity={2.65} />
      <pointLight color="#ff9e38" position={[1.35, -1.85, 2.8]} intensity={13} />
      <Environment resolution={96} environmentIntensity={.43}>
        <Lightformer intensity={2.4} color="#fff2df" position={[-3, 5, 4]} scale={[6, 4]} target={[0, 0, 0]} />
        <Lightformer intensity={.8} color="#f4e8e4" position={[4, 1, 3]} scale={[4, 6]} target={[0, 0, 0]} />
        <Lightformer intensity={3.1} color="#ffbd63" position={[2.5, 2, -4]} scale={[3.5, 4]} target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

export default function BurgerScene({ visible, onFailure, ...props }) {
  const labels = useRef([]);
  return (
    <div className="burger-render" aria-hidden="true">
      <Canvas
        orthographic
        camera={{ position: [0, 1.55, 10], near: .1, far: 45, zoom: 100 }}
        dpr={[1, 1.5]}
        shadows="percentage"
        frameloop={visible ? 'always' : 'never'}
        gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
      >
        <Studio />
        <Burger {...props} onFailure={onFailure} labels={labels} />
      </Canvas>
      {layers.map(({ name }, index) => (
        <span key={name} className="ingredient-label" ref={(node) => { labels.current[index] = node; }}>{name}</span>
      ))}
    </div>
  );
}
