import React, { useEffect, useMemo } from 'react';
import { CanvasTexture, DoubleSide, PlaneGeometry, SRGBColorSpace } from 'three';
import { CARTON_HEIGHT, LINER_HEIGHT } from './burger-choreography.mjs';
import { foodFinish } from './burger-materials';
import { Dip, Fries, Shake } from './combo-food';

const width = 6.98;
const depth = 4.08;
const wall = .072;
const lip = 1.07;
const skirt = CARTON_HEIGHT - lip;
const board = '#34211e';
const kraft = '#b28863';

function cartonMark(front = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const context = canvas.getContext('2d');
  context.fillStyle = '#dd6b30';
  context.strokeStyle = '#dd6b30';
  context.lineWidth = 8;
  const markX = front ? 87 : 256;
  context.beginPath();
  context.arc(markX, 96, 76, 0, Math.PI * 2);
  context.stroke();
  context.font = '900 126px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('B', markX, 102);
  if (front) {
    context.fillStyle = '#f4d8b2';
    context.font = '900 67px Arial Black, Arial, sans-serif';
    context.fillText('BUFFALO', 337, 81);
    context.fillStyle = '#de7338';
    context.font = '900 37px Arial, sans-serif';
    context.fillText('BURGER', 337, 141);
  } else {
    context.fillRect(13, 105, 145, 9);
    context.fillRect(354, 105, 145, 9);
    context.fillStyle = '#f4d8a7';
    context.fillRect(13, 83, 145, 5);
    context.fillRect(354, 83, 145, 5);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function crumpledPaper(paperWidth, paperDepth) {
  const geometry = new PlaneGeometry(paperWidth, paperDepth, 40, 40);
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i);
    const y = vertices.getY(i);
    const edge = Math.max(2 * Math.abs(x) / paperWidth, 2 * Math.abs(y) / paperDepth) ** 9;
    const crease = (.55 + .27 * Math.sin(6 * x + 3 * y) + .14 * Math.cos(9 * y - 4 * x)) * edge;
    vertices.setZ(i, .009 * Math.sin(5 * x + 3 * y) + .13 * crease);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function ServingPaper({ paper, grain }) {
  const geometry = useMemo(() => crumpledPaper(5.15, 4.6), []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh ref={paper} geometry={geometry} rotation={[-Math.PI / 2, 0, .17]} receiveShadow>
      <meshStandardMaterial {...foodFinish(grain, .18)} vertexColors={false} roughness={.96} side={DoubleSide} transparent />
    </mesh>
  );
}

function Panel({ size, position, color = board }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={.91} />
    </mesh>
  );
}

export function BurgerCarton({ carton, lid, sides, textures }) {
  const print = useMemo(cartonMark, []);
  const front = useMemo(() => cartonMark(true), []);
  const liner = useMemo(() => crumpledPaper(width - .22, depth - .22), []);
  const comboContents = [
    <Dip key="dip" />,
    <Fries key="fries" crust={textures.fries} paper={textures.paper} />,
    <Shake key="shake" chocolate={textures.chocolate} cream={textures.cream} />,
  ];

  useEffect(() => () => {
    print.dispose();
    front.dispose();
    liner.dispose();
  }, [print, front, liner]);

  return (
    <group ref={carton} name="Buffalo carton" visible={false}>
      <Panel size={[width, .09, depth]} position={[0, .045, 0]} />
      <Panel size={[width, lip, wall]} position={[0, lip / 2, depth / 2 - wall / 2]} />
      <Panel size={[width, CARTON_HEIGHT, wall]} position={[0, CARTON_HEIGHT / 2, -depth / 2 + wall / 2]} />
      <Panel size={[.056, 1.22, depth - .18]} position={[-.04, .66, 0]} color="#644635" />
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * (width / 2 - wall / 2)}>
          <Panel size={[wall, lip, depth - 2 * wall]} position={[0, lip / 2, 0]} />
          <Panel size={[wall + .01, .028, depth - 2 * wall]} position={[0, lip, 0]} color={kraft} />
        </group>
      ))}
      <mesh geometry={liner} position-y={LINER_HEIGHT} rotation-x={-Math.PI / 2} receiveShadow>
        <meshStandardMaterial {...foodFinish(textures.paper, .15)} vertexColors={false} color="#d1bea5" roughness={.96} side={DoubleSide} />
      </mesh>
      <mesh position={[0, lip / 2, depth / 2 + .005]}>
        <planeGeometry args={[2.6, .975]} />
        <meshStandardMaterial map={print} transparent depthWrite={false} roughness={.84} />
      </mesh>
      {comboContents.map((food, index) => (
        <group key={food.key} ref={(node) => { sides.current[index] = node; }} visible={false}>{food}</group>
      ))}
      <group ref={lid} position={[0, CARTON_HEIGHT + .054, -depth / 2 + wall / 2]}>
        <Panel size={[width, .10, depth]} position={[0, 0, depth / 2]} />
        <Panel size={[width - .18, .022, depth - .19]} position={[0, -.055, depth / 2]} color="#563b2c" />
        <Panel size={[width, skirt, wall]} position={[0, -.048 - skirt / 2, depth - wall]} />
        {[-1, 1].map((side) => (
          <Panel key={side} size={[wall, skirt, depth - 2 * wall]}
            position={[side * (width / 2 - wall / 2), -.048 - skirt / 2, depth / 2]} />
        ))}
        <mesh position={[0, -.05 - skirt / 2, depth - wall / 2 + .006]}>
          <planeGeometry args={[3.28, 1.23]} />
          <meshStandardMaterial map={front} transparent depthWrite={false} roughness={.84} />
        </mesh>
        <mesh position={[0, -.070, depth * .58]} rotation-x={Math.PI / 2}>
          <planeGeometry args={[4.2, 1.575]} />
          <meshStandardMaterial map={print} transparent depthWrite={false} roughness={.84} />
        </mesh>
        <mesh position={[0, .058, depth * .54]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[3.8, 1.425]} />
          <meshStandardMaterial map={print} transparent depthWrite={false} roughness={.84} />
        </mesh>
      </group>
    </group>
  );
}
