/* Puts the world together: camera, light, sky and weather, and draws every frame. Load this after the twelve months. */
const MONTH_NAMES = WORLD_MONTHS.map((settings) => settings.name);

/* the months write colours as '#rrggbb'; the shaders and the blending need numbers */
for (const settings of WORLD_MONTHS) {
  for (const key of ['skyTop', 'skyMiddle', 'horizon', 'sunColor', 'lightColor', 'ambientColor', 'particleColor'])
    settings[key] = hexToRgb(settings[key]);
  for (const key of ['groundColor', 'patchColor']) settings[key] = toColor(settings[key]).toArray();
}

function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let pixelRatio = Math.min(devicePixelRatio, 1.75);
  renderer.setPixelRatio(pixelRatio);

  const scene = new THREE.Scene(),
    camera = new THREE.PerspectiveCamera(62, 1, 0.1, 900);
  scene.fog = new THREE.Fog('#fff', 20, 150);
  scene.add(camera);

  const sunlight = new THREE.DirectionalLight('#fff', 2);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(2048, 2048);
  Object.assign(sunlight.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 5, far: 170 });
  sunlight.shadow.bias = -0.0006;
  sunlight.shadow.normalBias = 0.06;
  scene.add(sunlight, sunlight.target);
  const ambientLight = new THREE.HemisphereLight('#fff', '#888', 1.5);
  scene.add(ambientLight);

  const skyUniforms = createSkyUniforms(),
    sky = createSky(skyUniforms),
    weather = createWeather(),
    glowTexture = createGlowTexture();
  scene.add(sky, weather.points);

  const months = [],
    frames = [],
    frameUpdates = [];
  const traffic = createTraffic(scene, glowTexture);
  const buildScenery = createMonthBuilder({
    scene,
    frames,
    frameUpdates,
    waterMaterial: createWaterMaterial(skyUniforms),
    glowTexture,
  });
  function buildMonth(monthNumber) {
    if (monthNumber === 0) traffic.build(); // not earlier: the signs on the vehicles need the font to have loaded
    months[monthNumber] = buildScenery(monthNumber);
  }

  /* sky, fog, light and weather for where you are */
  const mixedColor = new THREE.Color();
  function updateAtmosphere(z, wideView, seconds) {
    const blend = monthBlendAt(z),
      current = (setting) => blended(blend, setting),
      sRGB = THREE.SRGBColorSpace;
    for (const name of ['skyTop', 'skyMiddle', 'horizon', 'sunColor']) skyUniforms[name].value.fromArray(current(name));
    for (const name of ['stars', 'mayon', 'clouds', 'ridges']) skyUniforms[name].value = current(name);
    skyUniforms.sunDirection.value.set((roadX(z - 90) - roadX(z)) / 90, current('sunHeight'), -1).normalize();
    skyUniforms.yearEnd.value = smoothstep(10.9, 12, -z / MONTH_LENGTH);
    skyUniforms.fogNear.value = scene.fog.near = lerp(14, 60, wideView);
    skyUniforms.fogFar.value = scene.fog.far = current('fogDistance') * lerp(1, 1.9, wideView);
    scene.fog.color.setRGB(...current('horizon'), sRGB);

    sunlight.color.setRGB(...current('lightColor'), sRGB);
    sunlight.intensity = current('lightStrength');
    ambientLight.color.setRGB(...current('ambientColor'), sRGB);
    ambientLight.groundColor.setRGB(...current('groundColor')).lerp(mixedColor.setRGB(...current('ambientColor'), sRGB), 0.4);
    ambientLight.intensity = current('ambientStrength');

    const wind = current('wind'),
      { drift, color, size, amount, blink, stretch } = weather.uniforms;
    ['x', 'y', 'z'].forEach((axis, i) => (drift.value[axis] = (drift.value[axis] + wind[i] * seconds) % PARTICLE_BOX[axis]));
    color.value.fromArray(current('particleColor'));
    size.value = current('particleSize');
    amount.value = current('particleAmount');
    blink.value = current('particleBlink');
    stretch.value = current('particleStretch');
    if (stretch.value > 3 && stretch.value < 12) amount.value *= 0.15; // halfway between petals and rain looks odd
  }

  /* the shadows follow you in steps, so their edges do not shimmer */
  function moveSunlight(x, z) {
    const step = 2;
    x = Math.round(x / step) * step;
    z = Math.round((z - 18) / step) * step;
    sunlight.target.position.set(x, 0, z);
    sunlight.position.set(x + 38, 62, z + 34);
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = innerWidth < innerHeight ? 76 : 60;
    camera.updateProjectionMatrix();
    weather.uniforms.pixelsPerUnit.value = innerHeight * pixelRatio * 0.9;
  }
  addEventListener('resize', resize);
  resize();

  /* a slow computer gets a softer picture instead of a jerky walk */
  let slowFrames = 0;
  function keepSmooth(seconds) {
    slowFrames = seconds > 0.03 ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
    if (slowFrames <= 60 || pixelRatio <= 0.8) return;
    pixelRatio *= 0.8;
    slowFrames = 0;
    renderer.setPixelRatio(pixelRatio);
    resize();
  }

  /* z: where you stand. wideView: 1 in the opening view from above, 0 when walking. seconds: since the last frame. */
  function render(z, wideView, seconds) {
    worldClock.value += seconds;
    updateAtmosphere(z, wideView, seconds);
    sky.position.copy(camera.position);
    weather.uniforms.eye.value.copy(camera.position);
    moveSunlight(roadX(z), z);
    const here = clamp(-z / MONTH_LENGTH, 0, 11.99);
    months.forEach((group, i) => (group.visible = i > here - 1.3 && i < here + 1.25 + wideView * 1.6));
    for (const { group, update } of frameUpdates) if (group.visible) update(worldClock.value);
    traffic.drive(-z, wideView);
    renderer.render(scene, camera);
    keepSmooth(seconds);
  }

  return { renderer, scene, camera, frames, buildMonth, render };
}
