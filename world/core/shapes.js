/* Small helpers for modelling: basic solids, coloured and joined into one shape. */
const toColor = (color) => new THREE.Color(color);

/* gives a solid its colour, each face a little lighter or darker, and moves it into place */
const shape = (geometry, color, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1) => {
  geometry = geometry.index ? geometry.toNonIndexed() : geometry;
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
  for (let i = 0; i < vertexCount; i += 3) {
    const shade = 0.9 + hashNoise(i, vertexCount) * 0.2;
    for (let offset = 0; offset < 9; offset += 3) colors.set([rgb.r * shade, rgb.g * shade, rgb.b * shade], i * 3 + offset);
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
/* a ball with an uneven surface, for leaves and rocks */
const lumpyBall = (radius, seed, detail = 1) => {
  const geometry = facetedBall(radius, detail),
    positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const stretch =
      0.82 +
      0.36 * hashNoise(Math.round(positions.getX(i) * 50) + seed, Math.round((positions.getY(i) * 7 + positions.getZ(i)) * 50));
    positions.setXYZ(i, positions.getX(i) * stretch, positions.getY(i) * stretch, positions.getZ(i) * stretch);
  }
  geometry.computeVertexNormals();
  return geometry;
};
/* a thin rod between two points */
const stick = (from, to, fromRadius, toRadius, color) => {
  const start = new THREE.Vector3(...from),
    end = new THREE.Vector3(...to),
    direction = end.clone().sub(start),
    geometry = cylinder(toRadius, fromRadius, direction.length(), 5),
    rotation = new THREE.Euler().setFromQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.clone().normalize()),
    );
  const middle = start.add(end).multiplyScalar(0.5);
  return shape(geometry, color, middle.toArray(), [rotation.x, rotation.y, rotation.z]);
};
