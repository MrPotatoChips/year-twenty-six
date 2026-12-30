/* The last touch on every picture: soft shade where things meet, light spilling out of bright spots, and darker corners.
   The world is drawn into memory first, and these effects are added as it goes to the screen. */
function createFinish(renderer) {
  const corners = new THREE.BufferGeometry(); // one triangle that covers the whole screen
  corners.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const flatCamera = new THREE.Camera(),
    screen = new THREE.Mesh(corners),
    flatScene = new THREE.Scene();
  screen.frustumCulled = false;
  flatScene.add(screen);

  const pass = (uniforms, fragmentShader) =>
    new THREE.ShaderMaterial({
      uniforms,
      fragmentShader: `varying vec2 at;\n${fragmentShader}`,
      vertexShader: 'varying vec2 at; void main() { at = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
  const createTarget = (options) =>
    new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, ...options });

  const picture = createTarget({
    type: THREE.UnsignedByteType,
    depthBuffer: true,
    samples: 4,
    depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType),
  });
  // makes three.js finish the colours exactly as it would for the screen, so photos keep their own colours
  picture.isXRRenderTarget = true;
  picture.texture.colorSpace = THREE.SRGBColorSpace;
  picture.texture.internalFormat = 'RGBA8';
  const shade = createTarget(),
    smoothShade = createTarget(),
    BLOOM_LEVELS = 5,
    bloom = Array.from({ length: BLOOM_LEVELS }, () => createTarget());

  const shadePass = pass(
    {
      depth: { value: picture.depthTexture },
      projection: { value: new THREE.Matrix4() },
      unprojection: { value: new THREE.Matrix4() },
    },
    `uniform sampler2D depth;
    uniform mat4 projection, unprojection;
    vec3 placeAt(vec2 uv) {
      vec4 p = unprojection * vec4(vec3(uv, textureLod(depth, uv, 0.).r) * 2. - 1., 1.);
      return p.xyz / p.w;
    }
    void main() {
      vec3 here = placeAt(at);
      if (here.z < -70.) { gl_FragColor = vec4(1.); return; }
      vec2 pixel = 1. / vec2(textureSize(depth, 0));
      vec3 left = here - placeAt(at - vec2(pixel.x, 0.)), right = placeAt(at + vec2(pixel.x, 0.)) - here;
      vec3 down = here - placeAt(at - vec2(0., pixel.y)), up = placeAt(at + vec2(0., pixel.y)) - here;
      vec3 normal = normalize(cross(abs(left.z) < abs(right.z) ? left : right, abs(down.z) < abs(up.z) ? down : up));
      float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832;
      float reach = .75, hidden = 0.;
      for (int i = 0; i < 8; i++) {
        float ring = (float(i) + .5) / 8., angle = float(i) * 2.39996 + spin;
        vec2 offset = vec2(cos(angle), sin(angle)) * sqrt(ring) * reach * vec2(projection[0][0], projection[1][1]) * .5 / -here.z;
        vec3 toOther = placeAt(at + offset) - here;
        float far = dot(toOther, toOther);
        hidden += max(dot(toOther, normal) - .02 - .002 * -here.z, 0.) / (far + .03) * max(1. - far / (reach * reach * 1.6), 0.);
      }
      float open = clamp(1. - hidden * .21, 0., 1.);
      gl_FragColor = vec4(mix(open, 1., smoothstep(35., 70., -here.z)));
    }`,
  );
  const DISTANCE_FUNCTION = `float distanceAt(vec2 uv) { return .1 * 900. / (900. - textureLod(depth, uv, 0.).r * 899.9); } // the camera sees from .1 to 900`;
  /* evens out the grainy shade, but only among points at the same distance, so it stays off the edges of nearer things */
  const smoothPass = pass(
    { shade: { value: shade.texture }, depth: { value: picture.depthTexture } },
    `uniform sampler2D shade, depth;
    ${DISTANCE_FUNCTION}
    void main() {
      vec2 pixel = 1. / vec2(textureSize(shade, 0));
      float open = 0., total = 0., here = distanceAt(at);
      for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) {
        vec2 near = at + (vec2(x, y) - 1.5) * pixel;
        float weight = 1. / (.02 + abs(distanceAt(near) - here) / here * 8.);
        open += texture2D(shade, near).r * weight;
        total += weight;
      }
      gl_FragColor = vec4(open / total);
    }`,
  );
  const shrinkPass = pass(
    { source: { value: null }, isFirst: { value: 0 } },
    `uniform sampler2D source;
    uniform float isFirst;
    vec3 look(vec2 offset) {
      vec3 color = min(texture2D(source, at + offset / vec2(textureSize(source, 0))).rgb, 4.);
      float brightness = max(color.r, max(color.g, color.b));
      return isFirst > .5 ? color * smoothstep(.72, 1., brightness) : color;
    }
    void main() {
      gl_FragColor = vec4(look(vec2(0.)) * .25 + (look(vec2(1.5, .5)) + look(vec2(-.5, 1.5)) + look(vec2(-1.5, -.5)) + look(vec2(.5, -1.5))) * .1875, 1.);
    }`,
  );
  const growPass = pass(
    { source: { value: null } },
    `uniform sampler2D source;
    void main() {
      vec2 pixel = 1. / vec2(textureSize(source, 0));
      vec3 color = texture2D(source, at).rgb * 4.;
      for (int x = -1; x <= 1; x += 2) for (int y = -1; y <= 1; y += 2) color += texture2D(source, at + vec2(x, y) * pixel).rgb * 2.;
      for (int i = -1; i <= 1; i += 2) color += texture2D(source, at + vec2(i, 0) * pixel * 2.).rgb + texture2D(source, at + vec2(0, i) * pixel * 2.).rgb;
      gl_FragColor = vec4(color / 16. * .8, 1.);
    }`,
  );
  growPass.blending = THREE.AdditiveBlending;
  growPass.transparent = true;
  const lastPass = pass(
    {
      picture: { value: picture.texture },
      shade: { value: smoothShade.texture },
      depth: { value: picture.depthTexture },
      bloom: { value: bloom[0].texture },
      bloomStrength: { value: 0 },
      shadeStrength: { value: 1 },
    },
    `uniform sampler2D picture, shade, bloom, depth;
    uniform float bloomStrength, shadeStrength;
    ${DISTANCE_FUNCTION}
    void main() {
      vec3 color = texture2D(picture, at).rgb;
      vec2 pixel = 1. / vec2(textureSize(shade, 0));
      float open = 0., total = 0., here = distanceAt(at);
      for (int x = 0; x < 2; x++) for (int y = 0; y < 2; y++) {
        vec2 near = at + (vec2(x, y) - .5) * pixel;
        float weight = 1. / (.02 + abs(distanceAt(near) - here) / here * 8.);
        open += texture2D(shade, near).r * weight;
        total += weight;
      }
      color *= mix(1., open / total, shadeStrength);
      vec3 spill = texture2D(bloom, at).rgb * bloomStrength;
      color = color + spill * (1. - clamp(color, 0., 1.) * .8);
      vec2 fromCenter = at - .5;
      color *= 1. - dot(fromCenter, fromCenter) * .32;
      gl_FragColor = vec4(color, 1.);
    }`,
  );

  const draw = (material, target) => {
    screen.material = material;
    renderer.setRenderTarget(target);
    renderer.render(flatScene, flatCamera);
  };

  const size = new THREE.Vector2();
  let level = 2; // 2: everything, 1: without the soft shade, 0: straight to the screen
  if (!renderer.extensions.has('EXT_color_buffer_float') && !renderer.extensions.has('EXT_color_buffer_half_float')) level = 0;
  else if (matchMedia('(pointer: coarse)').matches) level = 1; // phones

  return {
    night: 0, // 0 by day, 1 at night, when lights spill further
    resize() {
      renderer.getDrawingBufferSize(size);
      picture.setSize(size.x, size.y);
      const part = (divisor) => [Math.max(2, Math.round(size.x / divisor)), Math.max(2, Math.round(size.y / divisor))];
      shade.setSize(...part(2));
      smoothShade.setSize(...part(2));
      bloom.forEach((target, i) => target.setSize(...part(2 ** (i + 1))));
    },
    /* one step cheaper; false when there is nothing left to drop */
    simplify() {
      if (level === 0) return false;
      level--;
      return true;
    },
    render(scene, camera) {
      if (level === 0) return renderer.render(scene, camera);
      renderer.setRenderTarget(picture);
      renderer.render(scene, camera);

      if (level === 2) {
        shadePass.uniforms.projection.value.copy(camera.projectionMatrix);
        shadePass.uniforms.unprojection.value.copy(camera.projectionMatrixInverse);
        draw(shadePass, shade);
        draw(smoothPass, smoothShade);
      }
      bloom.forEach((target, i) => {
        shrinkPass.uniforms.source.value = i ? bloom[i - 1].texture : picture.texture;
        shrinkPass.uniforms.isFirst.value = i ? 0 : 1;
        draw(shrinkPass, target);
      });
      const clears = renderer.autoClear;
      renderer.autoClear = false; // each size is added on top of the next bigger one
      for (let i = BLOOM_LEVELS - 1; i > 0; i--) {
        growPass.uniforms.source.value = bloom[i].texture;
        draw(growPass, bloom[i - 1]);
      }
      renderer.autoClear = clears;
      lastPass.uniforms.bloomStrength.value = lerp(0.05, 0.17, this.night);
      lastPass.uniforms.shadeStrength.value = level === 2 ? 1 : 0;
      draw(lastPass, null);
    },
  };
}
