// Cut faces: flat ember colour with the 45 degree hatch of a technical section.
import { MeshStandardMaterial } from 'three';

export function sectionMaterial({ base = '#d9622b', line = '#8f3208', spacing = 2.1 } = {}) {
  const material = new MeshStandardMaterial({
    color: base,
    roughness: 0.8,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  material.onBeforeCompile = shader => {
    shader.uniforms.hatchColor = { value: new material.color.constructor(line) };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 cutPosition;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ncutPosition = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 cutPosition;\nuniform vec3 hatchColor;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float hatch = (cutPosition.x - cutPosition.y + cutPosition.z) / ${spacing.toFixed(2)};
        float width = fwidth(hatch);
        float stripe = 1.0 - smoothstep(0.13, 0.13 + width * 1.5, abs(fract(hatch) - 0.5));
        diffuseColor.rgb = mix(diffuseColor.rgb, hatchColor, stripe * clamp(0.9 - width, 0.0, 0.9));`,
      );
  };
  return material;
}
