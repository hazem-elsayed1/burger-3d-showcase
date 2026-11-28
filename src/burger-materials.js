import { CanvasTexture, MirroredRepeatWrapping, SRGBColorSpace } from 'three';

function materialTile(atlas, column, row, rows = 2) {
  const width = atlas.width / 2;
  const height = atlas.height / rows;
  const inset = 6;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = rows === 2 ? 512 : 384;
  const context = canvas.getContext('2d');
  context.drawImage(atlas, column * width + inset, row * height + inset,
    width - 2 * inset, height - 2 * inset, 0, 0, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = MirroredRepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

export function burgerTextures(atlas, details) {
  return {
    bun: materialTile(atlas, 0, 0),
    beef: materialTile(atlas, 1, 0),
    lettuce: materialTile(atlas, 0, 1),
    cheese: materialTile(atlas, 1, 1),
    fries: materialTile(details, 0, 0, 3),
    chocolate: materialTile(details, 1, 0, 3),
    cream: materialTile(details, 0, 1, 3),
    tomato: materialTile(details, 1, 1, 3),
    crumb: materialTile(details, 0, 2, 3),
    paper: materialTile(details, 1, 2, 3),
  };
}

const foodVaryings = `
  varying vec3 vFoodPosition;
  varying vec3 vFoodNormal;
`;

// Project in object space so the texture follows rotation and keeps its scale across the curved sides.
export function projectFoodTexture(shader) {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\n' + foodVaryings)
    .replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vFoodPosition = position;
      vFoodNormal = normal;
    `);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + foodVaryings)
    .replace('#include <map_fragment>', `
      vec3 texturePosition = vFoodPosition * .77;
      vec3 weights = pow(abs(vFoodNormal) + .0001, vec3(5.0));
      weights /= dot(weights, vec3(1.0));
      vec3 foodColor = texture2D(map, texturePosition.zy).rgb * weights.x
        + texture2D(map, texturePosition.xz).rgb * weights.y
        + texture2D(map, texturePosition.xy).rgb * weights.z;
      float foodHeight = dot(foodColor, vec3(.2126, .7152, .0722));
      diffuseColor.rgb *= foodColor;
    `)
    .replace('#include <normal_fragment_maps>', `
      vec2 slope = vec2(dFdx(foodHeight), dFdy(foodHeight)) * bumpScale;
      normal = perturbNormalArb(-vViewPosition, normal, slope, faceDirection);
    `);
}

export function foodFinish(map, bumpScale) {
  return { vertexColors: true, map, bumpMap: map, bumpScale, onBeforeCompile: projectFoodTexture };
}
