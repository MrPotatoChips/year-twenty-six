/* Small helpers for modelling: basic solids, coloured and joined into one shape. */
const toColor = (color) => new THREE.Color(color);

/* gives a solid its colour, with faint lighter and darker areas, and moves it into place */
const shape = (geometry, color, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1) => {
  // three or four sides make a roof or a box: those keep their hard edges, rounder shapes are smooth
  const hasFlatSides = /Cylinder|Cone/.test(geometry.type) && geometry.parameters.radialSegments <= 4;
  geometry = geometry.index ? geometry.toNonIndexed() : geometry;
  if (hasFlatSides) geometry.computeVertexNormals();
  geometry.applyMatrix4(
    new THREE.Matrix4().compose(
      new THREE.Vector3(...position),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
      Array.isArray(scale) ? new THREE.Vector3(...scale) : new THREE.Vector3(scale, scale, scale),
    ),
  );
  const rgb = toColor(color),
    vertexCount = geometry.attributes.position.count,
    colors = new Float32Array(vertexCount * 3);
  const at = geometry.attributes.position;
  for (let i = 0; i < vertexCount; i++) {
    const shade = 0.95 + 0.1 * noise(at.getX(i) * 1.3 + at.getY(i) * 0.7 + 50, at.getZ(i) * 1.3 + at.getY(i) * 0.9 + 50);
    colors.set([rgb.r * shade, rgb.g * shade, rgb.b * shade], i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
};

const mergeShapes = (parts) => {
  const vertexCount = parts.reduce((total, part) => total + part.attributes.position.count, 0),
    merged = new THREE.BufferGeometry();
  for (const attribute of ['position', 'normal', 'color']) {
    const values = new Float32Array(vertexCount * 3);
    let offset = 0;
    for (const part of parts) {
      values.set(part.attributes[attribute].array, offset);
      offset += part.attributes[attribute].array.length;
    }
    merged.setAttribute(attribute, new THREE.BufferAttribute(values, 3));
  }
  return merged;
};

const cylinder = (topRadius, bottomRadius, height, sides = 6) =>
  new THREE.CylinderGeometry(topRadius, bottomRadius, height, sides);
const cone = (radius, height, sides = 7) => new THREE.ConeGeometry(radius, height, sides);
const facetedBall = (radius, detail = 1) => new THREE.IcosahedronGeometry(radius, detail);
const box = (width, height, depth) => new THREE.BoxGeometry(width, height, depth);
const sphere = (radius, columns = 10, rows = 8) => new THREE.SphereGeometry(radius, columns, rows);
/* corners that share a place share a normal, so the surface looks round */
const smoothNormals = (geometry) => {
  geometry.computeVertexNormals();
  const { position, normal } = geometry.attributes,
    sums = new Map(),
    keyOf = (i) => [position.getX(i), position.getY(i), position.getZ(i)].map((value) => Math.round(value * 500)).join();
  for (let i = 0; i < position.count; i++) {
    const key = keyOf(i),
      sum = sums.get(key) || sums.set(key, new THREE.Vector3()).get(key);
    sum.x += normal.getX(i);
    sum.y += normal.getY(i);
    sum.z += normal.getZ(i);
  }
  for (const sum of sums.values()) sum.normalize();
  for (let i = 0; i < position.count; i++) normal.setXYZ(i, ...sums.get(keyOf(i)).toArray());
  return geometry;
};
/* a ball with an uneven surface, for leaves and rocks */
const lumpyBall = (radius, seed, detail = 1) => {
  const geometry = facetedBall(radius, detail),
    positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const [x, y, z] = [positions.getX(i) / radius, positions.getY(i) / radius, positions.getZ(i) / radius];
    const bumps = (size) => (noise(x * size + seed * 7 + 40, y * size + 40) + noise(y * size + 90, z * size + seed * 3 + 90)) / 2,
      stretch = 0.72 + 0.42 * bumps(1.6) + 0.16 * bumps(4.3);
    positions.setXYZ(i, positions.getX(i) * stretch, positions.getY(i) * stretch, positions.getZ(i) * stretch);
  }
  return smoothNormals(geometry);
};
/* a box with rounded edges; thin ones stay plain */
const softBox = (width, height, depth, roundness = 0.12) => {
  const radius = Math.min(roundness, Math.min(width, height, depth) * 0.35);
  if (radius < 0.045) return box(width, height, depth);
  const geometry = new THREE.BoxGeometry(width, height, depth, 5, 5, 5),
    { position, normal } = geometry.attributes,
    half = [width / 2, height / 2, depth / 2]; // each side has three rows of points: on the edge, on the curve, on the flat
  const point = new THREE.Vector3(),
    inner = new THREE.Vector3(),
    outward = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const place = [position.getX(i), position.getY(i), position.getZ(i)].map((value, axis) => {
      const row = Math.round((1 - Math.abs(value) / half[axis]) * 2.5); // 0 on the edge
      return Math.sign(value) * (row === 0 ? half[axis] : row === 1 ? half[axis] - radius * 0.62 : half[axis] - radius);
    });
    point.set(...place);
    inner.set(...place.map((value, axis) => clamp(value, radius - half[axis], half[axis] - radius)));
    outward.copy(point).sub(inner).normalize();
    point.copy(inner).addScaledVector(outward, radius);
    position.setXYZ(i, point.x, point.y, point.z);
    normal.setXYZ(i, outward.x, outward.y, outward.z);
  }
  return geometry;
};
/* darkens a finished model toward its lower end, where less light gets in */
const shadeByHeight = (geometry, bottom, top, lowest) => {
  const { position, color } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const shade = lerp(lowest, 1, smoothstep(bottom, top, position.getY(i)));
    color.setXYZ(i, color.getX(i) * shade, color.getY(i) * shade, color.getZ(i) * shade);
  }
  return geometry;
};
/* paints light and shade onto things that ignore the real light, so they still look round */
const paintLight = (geometry, strength = 0.35) => {
  const { normal, color } = geometry.attributes;
  for (let i = 0; i < normal.count; i++) {
    const light = 1 - strength + strength * Math.max(0, normal.getX(i) * 0.35 + normal.getY(i) * 0.6 + normal.getZ(i) * 0.72);
    color.setXYZ(i, color.getX(i) * light, color.getY(i) * light, color.getZ(i) * light);
  }
  return geometry;
};
/* a thin rod between two points */
const stick = (from, to, fromRadius, toRadius, color) => {
  const start = new THREE.Vector3(...from),
    end = new THREE.Vector3(...to),
    direction = end.clone().sub(start),
    geometry = cylinder(toRadius, fromRadius, direction.length(), 8),
    rotation = new THREE.Euler().setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize()),
    );
  const middle = start.add(end).multiplyScalar(0.5);
  return shape(geometry, color, middle.toArray(), [rotation.x, rotation.y, rotation.z]);
};
