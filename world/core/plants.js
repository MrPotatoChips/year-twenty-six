/* The pieces plants are made of: blades, fronds, blossoms and leafy crowns. */

/* loose triangles, each corner with its own colour; a leaf's normals point up and outward so it is lit softly */
function createSheet() {
  const positions = [],
    normals = [],
    colors = [];
  return {
    triangle(corners, normal, cornerColors) {
      corners.forEach((corner, i) => {
        positions.push(...corner);
        normals.push(...normal);
        const { r, g, b } = cornerColors[i];
        colors.push(r, g, b);
      });
    },
    finish() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      return geometry;
    },
  };
}
const plus = (a, b, amount = 1) => [a[0] + b[0] * amount, a[1] + b[1] * amount, a[2] + b[2] * amount];
const unit = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((value) => value / length);
};
const darker = (color, amount) => toColor(color).multiplyScalar(amount);

/* a long thin leaf that starts at `from`, leaves at `angle`, rises and then bends over
   lean: how far out it goes; rise: how high; droop: how much the end falls; widest: where it is broadest, 0 root to 1 tip */
function addBlade(
  sheet,
  from,
  { angle, lean, rise, droop = 0, width, color, tipColor = color, steps = 3, widest = 0.25, rootShade = 0.55 },
) {
  const out = [Math.cos(angle), 0, Math.sin(angle)],
    across = [-out[2], 0, out[0]],
    normal = unit([out[0] * 0.35, 1, out[2] * 0.35]),
    root = darker(color, rootShade),
    tip = toColor(tipColor);
  let previous = null;
  for (let step = 0; step <= steps; step++) {
    const t = step / steps,
      center = plus(plus(from, out, lean * t), [0, rise * t - droop * t * t, 0]),
      half = (width / 2) * (t < widest ? lerp(0.55, 1, t / widest) : Math.sqrt(1 - (t - widest) / (1 - widest))),
      shade = root.clone().lerp(tip, Math.min(1, t * 1.3));
    const edge = { left: plus(center, across, -half), right: plus(center, across, half), shade };
    if (previous) {
      sheet.triangle([previous.left, previous.right, edge.left], normal, [previous.shade, previous.shade, shade]);
      if (step < steps) sheet.triangle([previous.right, edge.right, edge.left], normal, [previous.shade, shade, shade]);
    }
    previous = edge;
  }
}

/* a branch with leaflets on both sides, like a palm's */
function addFrond(sheet, from, { angle, length, rise, droop, leaflet, pairs, width, color, hang = 0.35, sweep = 0.6 }) {
  const out = [Math.cos(angle), 0, Math.sin(angle)],
    across = [-out[2], 0, out[0]],
    pointAt = (t) => plus(plus(from, out, length * t), [0, rise * t - droop * t * t, 0]);
  for (let pair = 0; pair < pairs; pair++) {
    const t = (pair + 0.6) / pairs,
      start = pointAt(t),
      forward = unit(plus(pointAt(Math.min(1, t + 0.05)), pointAt(t - 0.05), -1)),
      reach = leaflet * Math.sin(Math.PI * (0.16 + 0.76 * t)) ** 0.7,
      dark = darker(color, 0.5 + t * 0.2),
      light = darker(color, 0.92 + 0.3 * hashNoise(pair, angle * 9));
    for (const side of [-1, 1]) {
      const direction = unit(
          plus(
            across.map((value) => value * side),
            forward,
            sweep,
          ),
        ),
        middle = plus(plus(start, direction, reach * 0.5), [0, -hang * reach * 0.15, 0]),
        end = plus(plus(start, direction, reach), [0, -hang * reach, 0]),
        normal = unit([out[0] * 0.3 + across[0] * side * 0.35, 1, out[2] * 0.3 + across[2] * side * 0.35]);
      sheet.triangle([start, plus(middle, forward, width / 2), plus(middle, forward, -width / 2)], normal, [dark, light, light]);
      sheet.triangle([plus(middle, forward, width / 2), end, plus(middle, forward, -width / 2)], normal, [light, light, light]);
    }
  }
}

/* an open flower facing `facing`, with one ring of petals inside another */
function addBlossom(sheet, center, facing, radius, petalColor, { petals = 6, rings = 2, centerColor = '#f4bc30' } = {}) {
  const up = unit(facing),
    side = unit(Math.abs(up[1]) > 0.9 ? [1, 0, 0] : [up[2], 0, -up[0]]),
    other = [up[1] * side[2] - up[2] * side[1], up[2] * side[0] - up[0] * side[2], up[0] * side[1] - up[1] * side[0]];
  const around = (angle, distance, lift) =>
    plus(plus(plus(center, side, Math.cos(angle) * distance), other, Math.sin(angle) * distance), up, lift);
  for (let ring = 0; ring < rings; ring++) {
    const size = radius * (1 - ring * 0.38),
      lift = radius * (0.22 + ring * 0.2),
      inner = darker(petalColor, 0.62),
      outer = darker(petalColor, 1 + ring * 0.08);
    for (let i = 0; i < petals; i++) {
      const angle = ((i + ring * 0.5) / petals) * Math.PI * 2,
        half = (Math.PI / petals) * 0.95,
        normal = unit(plus(up, plus(around(angle, 1, 0), center, -1), 0.45)),
        left = around(angle - half, size * 0.72, lift),
        right = around(angle + half, size * 0.72, lift);
      sheet.triangle([center, left, right], normal, [inner, outer, outer]);
      const tipLeft = around(angle - half * 0.5, size * 0.97, lift * 0.85),
        tipRight = around(angle + half * 0.5, size * 0.97, lift * 0.85);
      sheet.triangle([left, tipLeft, tipRight], normal, [outer, outer, outer]);
      sheet.triangle([left, tipRight, right], normal, [outer, outer, outer]);
    }
  }
  const middle = toColor(centerColor);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    sheet.triangle(
      [
        around(0, 0, radius * 0.5),
        around(angle, radius * 0.24, radius * 0.3),
        around(angle + Math.PI / 2, radius * 0.24, radius * 0.3),
      ],
      up,
      [middle, middle, middle],
    );
  }
}

/* small leaves all over a ball, so its outline is leafy instead of round */
function addLeaves(sheet, center, radius, count, colors, leafSize, random) {
  for (let i = 0; i < count; i++) {
    const height = 1 - ((i + 0.5) / count) * 1.7, // few leaves underneath
      ring = Math.sqrt(Math.max(0, 1 - height * height)),
      angle = i * 2.39996 + random(),
      out = [Math.cos(angle) * ring, height, Math.sin(angle) * ring],
      spot = plus(center, out, radius * (0.88 + random() * 0.24)),
      along = unit([random() - 0.5 + out[0] * 0.5, random() - 0.6, random() - 0.5 + out[2] * 0.5]),
      across = unit([
        along[1] * out[2] - along[2] * out[1],
        along[2] * out[0] - along[0] * out[2],
        along[0] * out[1] - along[1] * out[0],
      ]),
      size = leafSize * (0.7 + random() * 0.6),
      color = darker(colors[i % colors.length], (0.72 + 0.34 * (height * 0.5 + 0.5)) * (0.88 + random() * 0.26)),
      normal = unit([out[0], out[1] + 0.35, out[2]]);
    const root = plus(spot, along, -size),
      tip = plus(spot, along, size),
      left = plus(spot, across, size * 0.5),
      right = plus(spot, across, -size * 0.5);
    sheet.triangle([root, left, right], normal, [color, color, color]);
    sheet.triangle([left, tip, right], normal, [color, color, color]);
  }
}

/* straw or tiles laid in overlapping rows around a four-sided roof
   bottom and top: [half width, half depth, height] */
function addRoofRows(sheet, bottom, top, { rows, pieceWidth, colors, raggedness = 0, lift = 0.07, seed = 1 }) {
  const random = seededRandom(seed);
  const cornersAt = (t, extra) => {
    const [width, depth, height] = [0, 1, 2].map((i) => lerp(bottom[i], top[i], t));
    return [
      [width + extra, height, depth + extra],
      [-width - extra, height, depth + extra],
      [-width - extra, height, -depth - extra],
      [width + extra, height, -depth - extra],
    ];
  };
  for (let row = 0; row < rows; row++) {
    const low = cornersAt(row / rows, lift),
      high = cornersAt(Math.min(1, (row + 1.15) / rows), 0);
    for (let side = 0; side < 4; side++) {
      const next = (side + 1) % 4,
        between = (corners, t) => corners[side].map((value, i) => lerp(value, corners[next][i], t)),
        count = Math.max(1, Math.round(Math.hypot(low[side][0] - low[next][0], low[side][2] - low[next][2]) / pieceWidth));
      const slope = [
          [0, 1],
          [-1, 0],
          [0, -1],
          [1, 0],
        ][side],
        normal = unit([slope[0], 0.75, slope[1]]);
      for (let i = 0; i < count; i++) {
        const lowerLeft = between(low, i / count),
          lowerRight = between(low, (i + 1) / count),
          color = darker(colors[Math.floor(random() * colors.length)], 0.86 + random() * 0.24),
          shadow = color.clone().multiplyScalar(0.58);
        lowerLeft[1] -= random() * raggedness;
        lowerRight[1] -= random() * raggedness;
        const upperLeft = between(high, i / count),
          upperRight = between(high, (i + 1) / count);
        sheet.triangle([lowerLeft, lowerRight, upperRight], normal, [color, color, shadow]);
        sheet.triangle([lowerLeft, upperRight, upperLeft], normal, [color, shadow, shadow]);
      }
    }
  }
}
