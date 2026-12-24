/* The surfaces everything is made of. */
const worldClock = { value: 0 }; // seconds since the walk began; the shaders read it

/* plants lean in the wind, more at the top than at the root */
const swayingMaterial = (strength) => {
  const material = new THREE.MeshLambertMaterial({
    vertexColors: true,
    side: strength > 0.2 ? THREE.DoubleSide : THREE.FrontSide,
    flatShading: true,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.time = worldClock;
    shader.vertexShader =
      'uniform float time;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float phase = instanceMatrix[3].x * .25 + instanceMatrix[3].z * .21;
        transformed.x += (sin(time * 1.4 + phase) + .4 * sin(time * 3.1 + phase * 2.)) * ${strength.toFixed(3)} * transformed.y;
      #endif`,
      );
  };
  material.customProgramCacheKey = () => 'sway' + strength;
  return material;
};

const MATERIALS = {
  solid: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  tree: swayingMaterial(0.012),
  grass: swayingMaterial(0.09),
  glowing: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), // ignores the light, so it shines at night
  thin: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true }), // sails and other sheets
};
