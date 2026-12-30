/* Trees, grass, houses... thousands of copies of a few models. Only the ones in front of you are handed to the graphics
   card: whatever is behind you, or too small to notice from so far away, is left out until you turn or walk up to it. */
function createCrowds() {
  const CLOSE_BY = 26, // these always stay, because their shadows can fall into view
    FULL_SHAPE_WITHIN = 55, // farther away a simpler model does
    TURNED_ENOUGH = Math.cos(0.12),
    SPARE_ANGLE = 0.2; // how far past the edge of the screen is still drawn: more than you can turn between two sortings
  const crowds = [];
  const lastEye = new THREE.Vector3(1e9, 0, 0),
    lastForward = new THREE.Vector3(),
    forward = new THREE.Vector3(),
    eye = new THREE.Vector3(),
    center = new THREE.Vector3();
  let sorting = 0,
    lastWideView = 0;

  function createMesh(geometry, material, count, castShadow) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false; // sort() below does it, one copy at a time
    mesh.count = 0;
    mesh.visible = false;
    return mesh;
  }

  function sort(crowd, coneAngle, wideView) {
    const { places, shades, matrices, full, simple } = crowd,
      cos = Math.cos(coneAngle),
      sin = Math.sin(coneAngle);
    let fullCount = 0,
      simpleCount = 0;
    for (let i = 0; i < shades.length; i++) {
      const radius = places[i * 4 + 3],
        x = places[i * 4] - eye.x,
        y = places[i * 4 + 1] - eye.y,
        z = places[i * 4 + 2] - eye.z,
        distance = Math.sqrt(x * x + y * y + z * z);
      if (distance > CLOSE_BY + radius) {
        if (distance > (30 + radius * 60) * (1 + wideView * 2)) continue;
        const back = (radius * (crowd.castShadow ? 2 : 1)) / sin, // step back far enough for the whole model to count
          ahead = x * forward.x + y * forward.y + z * forward.z + back,
          fromBack = Math.sqrt(distance * distance + 2 * back * (ahead - back) + back * back);
        if (ahead < cos * fromBack) continue;
      }
      const isSimple = simple && distance > FULL_SHAPE_WITHIN,
        mesh = isSimple ? simple : full,
        slot = isSimple ? simpleCount++ : fullCount++,
        matrix = mesh.instanceMatrix.array,
        color = mesh.instanceColor.array;
      for (let k = 0; k < 16; k++) matrix[slot * 16 + k] = matrices[i * 16 + k];
      color[slot * 3] = color[slot * 3 + 1] = color[slot * 3 + 2] = shades[i];
    }
    fill(full, fullCount);
    if (simple) fill(simple, simpleCount);
  }
  function fill(mesh, count) {
    mesh.count = count;
    mesh.visible = count > 0;
    for (const attribute of [mesh.instanceMatrix, mesh.instanceColor]) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, count * attribute.itemSize);
      attribute.needsUpdate = true;
    }
  }

  return {
    /* copies: [{ matrix, shade }] */
    add(group, geometry, material, copies, castShadow) {
      geometry.computeBoundingSphere();
      const sphere = geometry.boundingSphere,
        crowd = {
          group,
          castShadow,
          sorting: -1,
          places: new Float32Array(copies.length * 4), // the middle and the radius of every copy
          shades: new Float32Array(copies.length),
          matrices: new Float32Array(copies.length * 16),
          full: createMesh(geometry, material, copies.length, castShadow),
          simple: geometry.simpleShape && createMesh(geometry.simpleShape, material, copies.length, castShadow),
        };
      copies.forEach(({ matrix, shade }, i) => {
        center.copy(sphere.center).applyMatrix4(matrix);
        crowd.places.set([center.x, center.y, center.z, sphere.radius * matrix.getMaxScaleOnAxis()], i * 4);
        crowd.shades[i] = shade;
        matrix.toArray(crowd.matrices, i * 16);
      });
      group.add(crowd.full);
      if (crowd.simple) group.add(crowd.simple);
      crowds.push(crowd);
    },

    update(camera, wideView) {
      camera.getWorldDirection(forward);
      eye.copy(camera.position);
      if (
        eye.distanceToSquared(lastEye) > 2.2 ||
        forward.dot(lastForward) < TURNED_ENOUGH ||
        Math.abs(wideView - lastWideView) > 0.02 ||
        (wideView === 0 && lastWideView > 0)
      ) {
        sorting++;
        lastEye.copy(eye);
        lastForward.copy(forward);
        lastWideView = wideView;
      }
      const halfHeight = Math.tan((camera.fov * Math.PI) / 360),
        coneAngle = Math.min(1.5, Math.atan(halfHeight * Math.hypot(1, camera.aspect)) + SPARE_ANGLE);
      for (const crowd of crowds)
        if (crowd.group.visible && crowd.sorting !== sorting) {
          crowd.sorting = sorting;
          sort(crowd, coneAngle, wideView);
        }
    },
  };
}
