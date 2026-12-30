/* The surfaces everything is made of. They start as three.js materials; the small pieces of shader added here
   give them wind, grain, sunlight through leaves and reflections of the sky. */
const worldClock = { value: 0 }; // seconds since the walk began; the shaders read it

/* adds code to one of three.js's own shaders. pieces: [name of a three.js shader part, code to put after it] */
const extendMaterial = (
  material,
  name,
  { vertex = [], fragment = [], fragmentReplacements = [], vertexHead = '', fragmentHead = '' },
) => {
  const insertAfter = (source, pieces) =>
    pieces.reduce((code, [part, extra]) => code.replace(`#include <${part}>`, `#include <${part}>\n${extra}`), source);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, SKY_UNIFORMS); // the sky's colours and the clock
    shader.vertexShader = `uniform float time;\nvarying vec3 placeInWorld;\n${vertexHead}\n${insertAfter(shader.vertexShader, [
      ...vertex,
      [
        'project_vertex',
        `vec4 placed = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          placed = instanceMatrix * placed;
        #endif
        placeInWorld = (modelMatrix * placed).xyz;`,
      ],
    ])}`;
    let code = insertAfter(shader.fragmentShader, fragment);
    for (const [part, replacement] of fragmentReplacements) code = code.replace(`#include <${part}>`, replacement);
    shader.fragmentShader = `varying vec3 placeInWorld;\n${SHADER_NOISE}\n${fragmentHead}\n${code}`;
  };
  material.customProgramCacheKey = () => name;
  return material;
};

/* plants lean in the wind, more at the top than at the root, and glow a little when the sun is behind them */
const swayingMaterial = (strength) =>
  extendMaterial(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'sway' + strength, {
    vertex: [
      [
        'begin_vertex',
        `#ifdef USE_INSTANCING
          float phase = instanceMatrix[3].x * .25 + instanceMatrix[3].z * .21;
          transformed.x += (sin(time * 1.4 + phase) + .4 * sin(time * 3.1 + phase * 2.)) * ${strength.toFixed(3)} * transformed.y;
        #endif`,
      ],
    ],
    // leaves are lit the same from both sides
    fragmentReplacements: [
      [
        'normal_fragment_begin',
        'float faceDirection = 1.;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;',
      ],
    ],
    fragment: [
      [
        'lights_fragment_end',
        `#if NUM_DIR_LIGHTS > 0
          float throughLeaf = pow(max(dot(-geometryViewDir, directionalLights[0].direction), 0.), 2.);
          reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * vec3(1.1, 1., .55) * throughLeaf * .22;
        #endif`,
      ],
    ],
  });

/* a bumpy look for a flat surface: tilts the normal to follow a height */
const BUMP_FUNCTION = `
  vec3 followHeight(vec3 surface, vec3 normal, float height) {
    vec3 alongX = dFdx(surface), alongY = dFdy(surface);
    vec3 r1 = cross(alongY, normal), r2 = cross(normal, alongX);
    float area = dot(alongX, r1);
    // a limit on the steepness keeps sharp edges from turning into black dots
    float stepX = length(alongX) * .35, stepY = length(alongY) * .35;
    float riseX = clamp(dFdx(height), -stepX, stepX), riseY = clamp(dFdy(height), -stepY, stepY);
    return normalize(abs(area) * normal - sign(area) * (riseX * r1 + riseY * r2));
  }`;

/* what a shiny surface shows of the sky */
const REFLECTION_FUNCTION = `
  uniform float time;
  uniform vec3 skyTop, skyMiddle, horizon, sunColor;
  vec3 reflectedSky(vec3 direction) {
    vec3 sky = mix(horizon, skyMiddle, smoothstep(0., .3, direction.y));
    sky = mix(sky, skyTop, smoothstep(.2, .8, direction.y));
    sky = mix(horizon * .3, sky, smoothstep(-.12, .06, direction.y));
    return pow(sky, vec3(2.2));
  }`;

const grainyMaterial = (options) =>
  extendMaterial(new THREE.MeshLambertMaterial({ vertexColors: true, ...options }), 'grain', {
    fragment: [
      [
        'color_fragment',
        `float grain = smoothNoise(vec2(placeInWorld.x + placeInWorld.z, placeInWorld.y * .35) * 9.) * .5
          + cloudNoise(vec2(placeInWorld.x - placeInWorld.z * .7, placeInWorld.y + placeInWorld.z * .4) * 1.3) * .5;
        diffuseColor.rgb *= .84 + .32 * grain;`,
      ],
    ],
  });

const paintedMaterial = () =>
  extendMaterial(new THREE.MeshLambertMaterial({ vertexColors: true }), 'painted', {
    fragmentHead: REFLECTION_FUNCTION,
    fragment: [
      [
        'lights_fragment_end',
        `{
          vec3 outward = inverseTransformDirection(normal, viewMatrix), view = normalize(placeInWorld - cameraPosition);
          float facing = max(dot(-view, outward), 0.);
          float isGlass = (1. - smoothstep(.04, .09, dot(diffuseColor.rgb, vec3(.33)))) * smoothstep(1.9, 2.8, diffuseColor.b / (diffuseColor.r + .002)); // dark and bluish
          float shine = mix(.06, .3, isGlass) + .6 * pow(1. - facing, 4.);
          reflectedLight.directSpecular += reflectedSky(reflect(view, outward)) * shine;
          #if NUM_DIR_LIGHTS > 0
            vec3 halfway = normalize(directionalLights[0].direction + geometryViewDir);
            reflectedLight.directSpecular += directionalLights[0].color * pow(max(dot(normal, halfway), 0.), 90.) * .8;
          #endif
        }`,
      ],
    ],
    fragmentReplacements: [
      ['envmap_fragment', 'outgoingLight += reflectedLight.directSpecular;'], // a matte material would leave the shine out
    ],
  });

/* grass and soil: patches, clumps and blades, finer the closer you are */
const createGroundMaterial = () =>
  extendMaterial(new THREE.MeshLambertMaterial({ vertexColors: true }), 'ground', {
    fragmentHead: BUMP_FUNCTION,
    fragment: [
      [
        'color_fragment',
        `float closeness = 1. - smoothstep(8., 42., length(vViewPosition));
        float patches = cloudNoise(placeInWorld.xz * .22), clumps = cloudNoise(placeInWorld.xz * 1.7);
        float blades = mix(.5, smoothNoise(placeInWorld.xz * vec2(17., 11.)) * .6 + smoothNoise(placeInWorld.zx * vec2(31., 23.)) * .4, closeness);
        diffuseColor.rgb *= mix(vec3(.74, .84, .78), vec3(1.2, 1.1, .96), smoothstep(.25, .75, patches));
        diffuseColor.rgb *= (.72 + .56 * clumps) * (.66 + .68 * blades);`,
      ],
      ['normal_fragment_maps', 'normal = followHeight(-vViewPosition, normal, clumps * .22 + blades * .035 * closeness);'],
    ],
  });

/* the road: raised stones and planks, and after rain it mirrors the sky */
const createRoadMaterial = (surface, options) =>
  extendMaterial(
    new THREE.MeshLambertMaterial({ map: roadTexture(surface, surface === 'asphalt'), ...options }),
    'road' + (surface === 'asphalt'),
    {
      fragmentHead: BUMP_FUNCTION + REFLECTION_FUNCTION,
      fragment: [
        [
          'color_fragment',
          `float wear = cloudNoise(placeInWorld.xz * .5);
        diffuseColor.rgb *= .8 + .4 * wear;
        float raised = dot(diffuseColor.rgb, vec3(.33));`,
        ],
        [
          'normal_fragment_maps',
          `normal = followHeight(-vViewPosition, normal, raised * .035 * (1. - smoothstep(6., 34., length(vViewPosition))));`,
        ],
      ],
      fragmentReplacements: [
        [
          'envmap_fragment',
          surface === 'asphalt'
            ? `{
            float puddle = smoothstep(.5, .62, cloudNoise(placeInWorld.xz * .33 + 5.));
            vec3 outward = normalize(mix(inverseTransformDirection(normal, viewMatrix), vec3(0., 1., 0.), puddle));
            outward.xz += (smoothNoise(placeInWorld.xz * 5. + time) - .5) * .03;
            vec3 view = normalize(placeInWorld - cameraPosition);
            float shine = mix(.12, .75, puddle) * (.12 + .88 * pow(1. - max(dot(-view, outward), 0.), 3.));
            outgoingLight = mix(outgoingLight, reflectedSky(reflect(view, outward)), shine);
          }`
            : '',
        ],
      ],
    },
  );

const MATERIALS = {
  solid: grainyMaterial(),
  painted: paintedMaterial(), // vehicles
  tree: swayingMaterial(0.012),
  grass: swayingMaterial(0.09),
  glowing: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), // ignores the light, so it shines at night
  thin: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), // sails and other sheets
};
