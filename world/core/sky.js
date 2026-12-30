/* The sky, the sea and whatever is falling through the air. These run on the graphics card. */
/* random numbers in a picture: looking them up is much quicker than working them out for every point on the screen */
const noiseTexture = (() => {
  const SIZE = 256,
    random = seededRandom(26),
    values = Uint8Array.from({ length: SIZE * SIZE }, () => random() * 256);
  const texture = new THREE.DataTexture(values, SIZE, SIZE, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = texture.magFilter = THREE.LinearFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
})();
const SHADER_NOISE = `
  uniform sampler2D noiseTexture;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float smoothNoise(vec2 p) {
    vec2 cell = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return textureLod(noiseTexture, (mod(cell, 256.) + f + .5) / 256., 0.).r;
  }
  float cloudNoise(vec2 p) { return smoothNoise(p) * .5 + smoothNoise(p * 2.1 + 3.) * .27 + smoothNoise(p * 4.3 + 7.) * .15 + smoothNoise(p * 9. + 1.) * .08; }`;

const vectorUniform = () => ({ value: new THREE.Vector3() });
const numberUniform = (value = 0) => ({ value });

const createSkyUniforms = () => ({
  skyTop: vectorUniform(),
  skyMiddle: vectorUniform(),
  horizon: vectorUniform(),
  sunColor: vectorUniform(),
  sunDirection: vectorUniform(),
  stars: numberUniform(),
  mayon: numberUniform(),
  clouds: numberUniform(),
  ridges: numberUniform(),
  yearEnd: numberUniform(),
  time: worldClock,
  noiseTexture: { value: noiseTexture },
  fogNear: numberUniform(20),
  fogFar: numberUniform(150),
});

/* shared by the sky, the water and everything shiny */
const SKY_UNIFORMS = createSkyUniforms();

function createSky(uniforms) {
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: `
      varying vec3 direction;
      void main() { direction = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `
      varying vec3 direction;
      uniform vec3 skyTop, skyMiddle, horizon, sunColor, sunDirection;
      uniform float stars, mayon, clouds, ridges, yearEnd, time;
      ${SHADER_NOISE}
      void main() {
        vec3 view = normalize(direction);
        float up = max(view.y, 0.);
        vec3 color = mix(horizon, skyMiddle, smoothstep(0., .24, up));
        color = mix(color, skyTop, smoothstep(.14, .72, up));
        float towardSun = max(dot(view, normalize(sunDirection)), 0.);

        // the angle "around" is worked out inside each block on purpose: computing it once up here gave the clouds hard edges on some graphics cards
        if (stars > 0.) {
          float around = atan(view.x, -view.z);
          vec2 grid = vec2(around * 60., view.y * 70.);
          vec2 cell = floor(grid);
          float luck = hash(cell);
          vec2 fromStar = fract(grid) - .5 - (vec2(hash(cell + 3.), hash(cell + 9.)) - .5) * .6;
          float star = smoothstep(.16, .0, length(fromStar)) * step(.9, luck);
          color += star * stars * (.55 + .45 * sin(time * 2. + luck * 900.)) * smoothstep(.02, .25, up);

          float milkyWay = cloudNoise(vec2(view.x * 3. + view.y * 2., view.y * 5. + view.z));
          color += stars * vec3(.16, .17, .3) * smoothstep(.45, .75, milkyWay) * smoothstep(.1, .5, up);

          // a shooting star every five seconds
          float turn = floor(time / 5.), progress = fract(time / 5.);
          vec2 head = vec2(hash(vec2(turn, 1.)) * 1.6 - .8, .35 + hash(vec2(turn, 2.)) * .3) + vec2(.55, -.2) * progress * 3.;
          vec2 fromHead = vec2(around, view.y) - head;
          float along = dot(fromHead, normalize(vec2(-.55, .2)));
          float across = abs(dot(fromHead, normalize(vec2(.2, .55))));
          color += stars * smoothstep(.004, .0, across) * step(0., along) * smoothstep(.22, 0., along) * step(progress, .33) * 1.2;
        }

        if (mayon > 0.) {
          float around = atan(view.x, -view.z);
          float fromPeak = abs(around - .44);
          float slope = max(0., 1. - fromPeak / .95);
          float height = min(.46 * pow(slope, 2.7), .42) * mayon;
          float smoke = smoothstep(.45, .75, cloudNoise(vec2(fromPeak * 9. - time * .03, view.y * 14.))) * smoothstep(.38, .44, view.y) * smoothstep(.58, .46, view.y) * smoothstep(.3, .05, fromPeak);
          color = mix(color, vec3(1.), smoke * .7 * mayon);
          vec3 mountain = mix(skyMiddle * vec3(.5, .56, .66), horizon, smoothstep(.2, .0, view.y) * .85);
          mountain *= 1. - .1 * cloudNoise(vec2((around - .44) / max(.05, 1. - view.y * 2.1) * 22., 1.4));
          color = mix(color, mountain, smoothstep(-.0015, .0015, height - view.y));
        }

        if (clouds > 0.) {
          vec2 overhead = view.xz / (view.y + .12) * .9 + time * .012;
          vec2 lightward = normalize(sunDirection.xz) * .16;
          float density = cloudNoise(overhead), detail = cloudNoise(overhead * 4.7 - time * .02);
          float cloud = smoothstep(.47, .72, density + (detail - .5) * .16) * smoothstep(.03, .2, view.y) * clouds;
          float lit = clamp(.55 + (density - cloudNoise(overhead + lightward)) * 3.2 - smoothstep(.6, .95, density) * .35, 0., 1.);
          vec3 bright = mix(horizon, vec3(.97), .5), shaded = mix(skyMiddle, horizon, .45) * .86;
          color = mix(color, mix(shaded, bright, lit) + sunColor * pow(towardSun, 8.) * .04, cloud * .9);
        }

        color += sunColor * (pow(towardSun, 5.) * .07 + pow(towardSun, 32.) * .11 + pow(towardSun, 260.) * .35 + pow(towardSun, 2600.) * 1.2);

        if (ridges > 0.) { // two rows of faraway mountains; whole numbers of waves, so they join up behind you
          float around = atan(view.x, -view.z);
          float farRidge = (.25 + (.5 + .24 * sin(around * 4. + 1.) + .13 * sin(around * 10. + 2.) + .07 * sin(around * 21. + .5) + .035 * sin(around * 47.))) * ridges * 1.25 * (.5 + .5 * smoothstep(.0, .5, abs(around)));
          float nearRidge = (.2 + (.5 + .22 * sin(around * 6. + 4.) + .12 * sin(around * 14. + 1.) + .06 * sin(around * 31.) + .03 * sin(around * 66.))) * ridges * .75 * (.35 + .65 * smoothstep(.0, .35, abs(around)));
          color = mix(color, mix(horizon, skyMiddle * .85, .55) + sunColor * pow(towardSun, 12.) * .12, smoothstep(.002, -.002, view.y - farRidge));
          color = mix(color, mix(horizon, skyMiddle * .75, .28) + sunColor * pow(towardSun, 12.) * .08, smoothstep(.002, -.002, view.y - nearRidge));
        }

        color = mix(color, vec3(1., .98, .92), yearEnd * pow(towardSun, 4.));
        color += (hash(gl_FragCoord.xy) - .5) / 200.; // a little grain hides colour bands
        gl_FragColor = vec4(color, 1.);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), material);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  return sky;
}

const createWaterMaterial = (uniforms) =>
  new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
    varying vec3 worldPosition;
    void main() { vec4 p = modelMatrix * vec4(position, 1.); worldPosition = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `
    varying vec3 worldPosition;
    uniform vec3 skyTop, skyMiddle, horizon, sunColor, sunDirection;
    uniform float time, fogNear, fogFar, yearEnd;
    ${SHADER_NOISE}
    void main() {
      vec3 fromEye = worldPosition - cameraPosition;
      float distanceAway = length(fromEye);
      vec3 view = fromEye / distanceAway;
      float t = time * .6;
      vec2 p = worldPosition.xz;
      float calm = 1. / (1. + distanceAway * .035); // faraway waves are too small to see one by one
      vec2 slope = vec2(0.);
      float crest = 0., size = .42, strength = .3;
      for (int i = 0; i < 4; i++) {
        vec2 q = p * size + vec2(t, t * .6) * (i % 2 == 0 ? .8 : -1.);
        float here = smoothNoise(q);
        slope += (vec2(smoothNoise(q + vec2(.2, 0.)), smoothNoise(q + vec2(0., .2))) - here) * strength * 3.4;
        crest += here * strength;
        p = mat2(.8, .6, -.6, .8) * p;
        size *= 2.1; strength *= .62;
      }
      vec3 surface = normalize(vec3(-slope.x * calm, 1., -slope.y * calm));

      vec3 reflected = reflect(view, surface);
      float up = abs(reflected.y);
      vec3 sky = mix(horizon, skyMiddle, smoothstep(0., .3, up));
      sky = mix(sky, skyTop, smoothstep(.2, .8, up));
      float glancing = pow(1. - max(dot(-view, surface), 0.), 4.);
      vec3 deep = mix(skyTop, vec3(.08, .62, .62), .55);
      vec3 color = mix(deep * (.7 + crest * .75), sky, clamp(.12 + glancing, 0., 1.));

      float towardSun = max(dot(reflected, normalize(sunDirection)), 0.);
      color += sunColor * (pow(towardSun, 40.) * .35 + pow(towardSun, 400.) * 1.1);
      color += smoothstep(.5, .62, crest) * .18 * calm; // foam
      color = mix(color, horizon, smoothstep(fogNear, fogFar, distanceAway));
      gl_FragColor = vec4(color, 1.);
    }`,
  });

/* confetti, petals, rain, dust or fireflies: one cloud of points that follows you around */
const PARTICLE_COUNT = 1500,
  PARTICLE_BOX = { x: 56, y: 26, z: 56 };
function createWeather() {
  const geometry = new THREE.BufferGeometry(),
    random = seededRandom(3);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: PARTICLE_COUNT * 3 }, random), 3));
  geometry.setAttribute(
    'id',
    new THREE.Float32BufferAttribute(
      Array.from({ length: PARTICLE_COUNT }, (_, i) => i / PARTICLE_COUNT),
      1,
    ),
  );
  const uniforms = {
    drift: vectorUniform(),
    eye: vectorUniform(),
    color: vectorUniform(),
    size: numberUniform(0.1),
    amount: numberUniform(1),
    stretch: numberUniform(1),
    blink: numberUniform(),
    pixelsPerUnit: numberUniform(800),
    time: worldClock,
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float id;
      uniform vec3 drift, eye;
      uniform float size, amount, blink, pixelsPerUnit, time, stretch;
      varying float alpha, seed;
      void main() {
        vec3 area = vec3(56., 26., 56.);
        vec3 p = mod(position * area + drift - eye + area * .5, area) - area * .5 + eye;
        float floats = step(stretch, 10.); // everything but rain wanders
        p.x += floats * sin(time * .9 + id * 80.) * .6;
        p.z += floats * cos(time * .7 + id * 50.) * .5;
        vec4 inView = viewMatrix * vec4(p, 1.);
        seed = id * 40.;
        alpha = step(fract(id * 37.), amount) * smoothstep(28., 16., -inView.z) * smoothstep(.6, 2.2, -inView.z);
        alpha *= mix(1., smoothstep(.1, 1., sin(time * 1.6 + id * 200.)), blink);
        gl_PointSize = min(size * (.6 + fract(id * 91.) * .8) * pixelsPerUnit / max(.3, -inView.z), 90.);
        gl_Position = projectionMatrix * inView;
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform float stretch, time, blink;
      varying float alpha, seed;
      void main() {
        if (alpha < .01) discard;
        vec2 p = gl_PointCoord * 2. - 1.;
        float rain = step(10., stretch);
        float angle = seed * 7. + time * (1. + fract(seed) * 2.);
        float c = cos(angle), s = sin(angle);
        if (rain < .5 && stretch > 1.1) p = mat2(c, -s, s, c) * p; // petals tumble
        p.x *= stretch;
        float fromCenter = length(p);
        float softness = mix(smoothstep(1., stretch > 1.1 ? .75 : .1, fromCenter), exp(-fromCenter * fromCenter * 6.), blink);
        vec3 shaded = color * (1. - (1. - blink) * .25 * fract(seed * 3.) * step(1.1, stretch));
        gl_FragColor = vec4(shaded, softness * alpha * mix(.92, .42, rain));
      }`,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 5;
  return { points, uniforms };
}

/* the soft round light drawn around lamps, candles and lanterns */
function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d'),
    gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,.45)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}
