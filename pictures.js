/* Paints the sample pictures. A picture is a line such as "dusk sun hills lake boat":
   a time of day, then layers from back to front. */
const seededRandom = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
};
const hexToRgb = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
const mixColors = (from, to, amount) => {
  const fromRgb = hexToRgb(from),
    toRgb = hexToRgb(to);
  return (
    '#' +
    fromRgb
      .map((channel, i) =>
        Math.round((channel + (toRgb[i] - channel) * amount) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};
const TIMES_OF_DAY = {
  dawn: { skyTop: '#6f8fc4', skyLow: '#ffd3b8', glow: '#fff0cf', shade: '#8f86ab', shadeAmount: 0.22 },
  day: { skyTop: '#3f8fd2', skyLow: '#cfeaf3', glow: '#fffbe6', shade: '#9fc4d6', shadeAmount: 0.04 },
  gold: { skyTop: '#7fa9c0', skyLow: '#ffd98a', glow: '#fff2b8', shade: '#c98a3c', shadeAmount: 0.2 },
  dusk: { skyTop: '#4a3f86', skyLow: '#ff9d7e', glow: '#ffe0a3', shade: '#4b356f', shadeAmount: 0.42 },
  night: { skyTop: '#0b1436', skyLow: '#2d4577', glow: '#fdf3cf', shade: '#0c1534', shadeAmount: 0.68 },
  grey: { skyTop: '#7d929d', skyLow: '#d3dcdb', glow: '#f3f4ea', shade: '#84969c', shadeAmount: 0.4 },
};
const MONTH_PALETTES = [
  { farHills: '#8dbf86', ground: '#8fc05a', leaves: '#3f9a4a', accent: '#e8352e', secondAccent: '#ffcb2e' }, // Enero
  { farHills: '#8fb0a0', ground: '#69a550', leaves: '#2f6b52', accent: '#f0528a', secondAccent: '#ffd84f' }, // Pebrero
  { farHills: '#a89a62', ground: '#a9a552', leaves: '#5c9445', accent: '#e85a3a', secondAccent: '#ffcf4a' }, // Marso
  { farHills: '#6fae8c', ground: '#f6e6c0', leaves: '#2f9a58', accent: '#ff5f4a', secondAccent: '#2f8fd8' }, // Abril
  { farHills: '#86bd7c', ground: '#7dbb4c', leaves: '#4a9a40', accent: '#f04a8c', secondAccent: '#ffd23c' }, // Mayo
  { farHills: '#6f9f86', ground: '#6aa850', leaves: '#3a8a48', accent: '#2f6fd0', secondAccent: '#ffd23c' }, // Hunyo
  { farHills: '#6f7c92', ground: '#5f7a5c', leaves: '#3f7a52', accent: '#e8402f', secondAccent: '#ffcf3f' }, // Hulyo
  { farHills: '#7fae78', ground: '#8ab84a', leaves: '#3f7f45', accent: '#c8432f', secondAccent: '#f2c53c' }, // Agosto
  { farHills: '#c9a866', ground: '#dcae48', leaves: '#6f9440', accent: '#e0452f', secondAccent: '#ffd257' }, // Setyembre
  { farHills: '#a88a9a', ground: '#8fae4a', leaves: '#5f9a48', accent: '#ff3f9a', secondAccent: '#ffd23c' }, // Oktubre
  { farHills: '#6a7a92', ground: '#587a55', leaves: '#3a6a4c', accent: '#f08a2c', secondAccent: '#ffe08a' }, // Nobyembre
  { farHills: '#5f7fa0', ground: '#5c8a52', leaves: '#2f7050', accent: '#ef3f35', secondAccent: '#ffcd45' }, // Disyembre
];
function paintPicture(canvas, description, month, seed) {
  const ctx = canvas.getContext('2d'),
    WIDTH = 1200,
    HEIGHT = 800,
    random = seededRandom(seed),
    palette = MONTH_PALETTES[month],
    TAU = Math.PI * 2;
  ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  const [time, ...layers] = description.split(' '),
    light = TIMES_OF_DAY[time];
  const shaded = (color, strength = 1) => mixColors(color, light.shade, Math.min(0.92, light.shadeAmount * strength)),
    between = (min, max) => min + random() * (max - min);
  const blob = (x, y, radiusX, radiusY, color, rotation = 0) => {
    radiusY = radiusY || radiusX;
    if (color) ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, rotation, 0, TAU);
    ctx.fill();
  };
  const poly = (color, ...points) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach((point, i) => (i ? ctx.lineTo(...point) : ctx.moveTo(...point)));
    ctx.fill();
  };
  const line = (color, width, ...points) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    points.forEach((point, i) => (i ? ctx.lineTo(...point) : ctx.moveTo(...point)));
    ctx.stroke();
  };
  const box = (x, y, width, height, radius, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  };
  const glow = (x, y, radius, color, alpha = 0.8) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  };
  const ridge = (y, amplitude, roughness, color, bottomColor) => {
    const phaseA = between(0, 9),
      phaseB = between(0, 9);
    const gradient = ctx.createLinearGradient(0, y - amplitude, 0, HEIGHT);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, bottomColor || color);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT);
    for (let x = 0; x <= WIDTH; x += 8)
      ctx.lineTo(
        x,
        y - amplitude * (0.5 + 0.32 * Math.sin(x * 0.004 * roughness + phaseA) + 0.18 * Math.sin(x * 0.011 * roughness + phaseB)),
      );
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.fill();
  };
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT * 0.72);
  sky.addColorStop(0, light.skyTop);
  sky.addColorStop(1, light.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const sunX = between(380, 820),
    night = time === 'night',
    near = shaded(palette.ground);
  const scattered = (count, draw, minY, maxY) =>
    Array.from(
      {
        length: count,
      },
      () => [between(40, WIDTH - 40), between(minY, maxY)],
    )
      .sort((first, second) => first[1] - second[1])
      .forEach((spot) => draw(spot[0], spot[1], 0.55 + ((spot[1] - minY) / (maxY - minY + 1)) * 0.9));
  const stalks = (draw, count = 1100) => {
    for (let i = 0; i < count; i++) {
      const nearness = (i / count) ** 0.8,
        y = 520 + nearness * 330,
        scale = 0.25 + nearness * 1.5;
      draw(between(-20, WIDTH + 20), y, scale, nearness);
    }
  };
  const pine = (x, y, scale) => {
    const color = shaded(palette.leaves),
      height = 190 * scale;
    box(x - 6 * scale, y - 20 * scale, 12 * scale, 24 * scale, 2, shaded('#5b4234'));
    for (let i = 0; i < 4; i++) {
      const halfWidth = (72 - i * 14) * scale,
        baseY = y - 14 * scale - i * height * 0.19;
      poly(mixColors(color, '#ffffff', i * 0.04), [x - halfWidth, baseY], [x, baseY - height * 0.42], [x + halfWidth, baseY]);
    }
  };
  const tree = (x, y, scale) => {
    line(shaded('#5a4030'), 14 * scale, [x, y], [x + 4 * scale, y - 90 * scale]);
    line(shaded('#5a4030'), 7 * scale, [x + 2 * scale, y - 60 * scale], [x - 34 * scale, y - 110 * scale]);
    for (let i = 0; i < 16; i++) {
      const size = between(24, 44) * scale;
      blob(
        x + between(-68, 68) * scale,
        y - between(90, 185) * scale,
        size,
        size * 0.85,
        mixColors(shaded(palette.leaves), i > 8 ? '#ffffff' : '#201830', between(0, 0.2)),
      );
    }
  };
  const human = (x, y, scale, shirtColor) => {
    const shirt = shaded(shirtColor),
      trousers = shaded('#2b2c3c');
    line(trousers, 11 * scale, [x - 8 * scale, y - 42 * scale], [x - 9 * scale, y]);
    line(trousers, 11 * scale, [x + 8 * scale, y - 42 * scale], [x + 10 * scale, y]);
    box(x - 19 * scale, y - 98 * scale, 38 * scale, 64 * scale, 15 * scale, shirt);
    line(shirt, 10 * scale, [x - 17 * scale, y - 86 * scale], [x - 26 * scale, y - 50 * scale]);
    line(shirt, 10 * scale, [x + 17 * scale, y - 86 * scale], [x + 27 * scale, y - 52 * scale]);
    blob(x, y - 114 * scale, 14 * scale, 15 * scale, shaded('#c98f6d'));
    blob(x, y - 118 * scale, 15 * scale, 13 * scale, shaded(['#3a2620', '#1d1a22', '#7a4a2a'][Math.floor(random() * 3)]));
  };
  const mix = (from, to, amount) => from + (to - from) * amount;
  const star = (x, y, size, color) =>
    poly(
      color,
      ...Array.from(
        {
          length: 10,
        },
        (_, i) => {
          const angle = (i * Math.PI) / 5 - Math.PI / 2,
            radius = i % 2 ? size * 0.42 : size;
          return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
        },
      ),
    );
  const parolStar = (x, y, size, color, trimColor, plain) => {
    if (!plain) glow(x, y, size * 2.3, color, 0.5);
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = size * 0.07;
    ctx.beginPath();
    ctx.arc(x, y, size * 1.02, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const pointAt = (radius, angle) => [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius],
        angle = (i * TAU) / 5 - Math.PI / 2;
      poly(mixColors(color, '#ffffff', 0.2), [x, y], pointAt(size, angle), pointAt(size * 0.42, angle - Math.PI / 5));
      poly(mixColors(color, '#401020', 0.15), [x, y], pointAt(size, angle), pointAt(size * 0.42, angle + Math.PI / 5));
    }
    star(x, y, size * 0.4, trimColor);
    for (const side of [-1, 1])
      for (let i = 0; i < 6; i++)
        line(
          i % 2 ? trimColor : color,
          size * 0.06,
          [x + side * size * 0.62, y + size * 0.82],
          [x + side * size * (0.5 + i * 0.07), y + size * 1.5],
        );
  };
  const painters = {
    banderitas() {
      const colors = [palette.accent, palette.secondAccent, '#2f8fd8', '#3fb56a', '#ffffff', '#ff8426'];
      for (const [leftY, rightY, sag] of [
        [40, 90, 110],
        [120, 30, 130],
        [190, 150, 90],
      ]) {
        const points = [];
        for (let i = 0; i <= 30; i++) {
          const progress = i / 30;
          points.push([progress * WIDTH, mix(leftY, rightY, progress) + Math.sin(progress * Math.PI) * sag]);
        }
        line('#f4ead6', 3, ...points);
        for (let i = 0; i < 30; i++) {
          const [x, y] = points[i];
          poly(shaded(colors[i % 6], 0.4), [x + 3, y + 2], [x + 37, points[i + 1][1] + 2], [x + 20, y + 50]);
        }
      }
    },
    confetti() {
      for (let i = 0; i < 170; i++) {
        const x = between(0, WIDTH),
          y = between(0, HEIGHT),
          angle = between(0, 3),
          size = between(5, 11);
        poly(
          [palette.accent, palette.secondAccent, '#3fa0e8', '#4fc47a', '#ffffff'][i % 5],
          [x, y],
          [x + Math.cos(angle) * size, y + Math.sin(angle) * size],
          [x + Math.cos(angle) * size - Math.sin(angle) * 6, y + Math.sin(angle) * size + Math.cos(angle) * 6],
          [x - Math.sin(angle) * 6, y + Math.cos(angle) * 6],
        );
      }
    },
    church() {
      const x = 600,
        y = 690,
        wall = shaded('#dcc49a', 0.8),
        trim = shaded('#b89a70', 0.8),
        windowColor = light.shadeAmount > 0.3 ? '#ffd67a' : shaded('#4a3a30');
      ctx.fillStyle = near;
      ctx.fillRect(0, 640, WIDTH, 160);
      box(x - 190, y - 250, 380, 250, 0, wall);
      ctx.fillStyle = wall;
      ctx.beginPath();
      ctx.moveTo(x - 190, y - 250);
      ctx.quadraticCurveTo(x - 120, y - 270, x - 100, y - 335);
      ctx.quadraticCurveTo(x, y - 440, x + 100, y - 335);
      ctx.quadraticCurveTo(x + 120, y - 270, x + 190, y - 250);
      ctx.fill();
      for (const offset of [-190, -95, 75, 170]) box(x + offset, y - 250, 20, 250, 0, trim);
      box(x - 200, y - 258, 400, 14, 0, trim);
      box(x - 200, y - 130, 400, 10, 0, trim);
      box(x + 215, y - 340, 120, 340, 0, wall);
      for (const offset of [340, 230, 120]) box(x + 207, y - offset, 136, 12, 0, trim);
      poly(shaded('#8a4a38', 0.8), [x + 207, y - 340], [x + 275, y - 430], [x + 343, y - 340]);
      for (const [openingX, openingY, width, height] of [
        [-45, 0, 90, 110],
        [-140, 0, 44, 80],
        [96, 0, 44, 80],
        [-26, -160, 52, 70],
        [250, -255, 50, 66],
        [250, -145, 50, 60],
      ]) {
        ctx.fillStyle = windowColor;
        ctx.beginPath();
        ctx.moveTo(x + openingX, y + openingY);
        ctx.lineTo(x + openingX, y + openingY - height + width / 2);
        ctx.arc(x + openingX + width / 2, y + openingY - height + width / 2, width / 2, Math.PI, 0);
        ctx.lineTo(x + openingX + width, y + openingY);
        ctx.fill();
        if (light.shadeAmount > 0.3) glow(x + openingX + width / 2, y + openingY - height / 2, width * 1.6, '#ff9d3c', 0.4);
      }
      for (const [crossX, crossY] of [
        [x, y - 385],
        [x + 275, y - 430],
      ]) {
        line(trim, 7, [crossX, crossY], [crossX, crossY - 58]);
        line(trim, 7, [crossX - 17, crossY - 38], [crossX + 17, crossY - 38]);
      }
    },
    kubo(count) {
      scattered(
        count,
        (x, y, scale) => {
          x = Math.min(980, Math.max(200, x));
          scale *= count < 2 ? 1.75 : 1.25;
          const halfWidth = 84 * scale,
            roofColor = '#b0884a';
          for (const offset of [-72, -24, 24, 72])
            box(x + offset * scale - 4 * scale, y - 46 * scale, 8 * scale, 48 * scale, 0, shaded('#6b4a2c'));
          box(x - halfWidth, y - 108 * scale, halfWidth * 2, 64 * scale, 0, shaded('#d8b272'));
          for (let i = 0; i < 9; i++)
            line(
              shaded('#b88f50'),
              1.5 * scale,
              [x - halfWidth + i * 21 * scale, y - 108 * scale],
              [x - halfWidth + i * 21 * scale, y - 45 * scale],
            );
          poly(
            shaded(roofColor),
            [x - halfWidth * 1.32, y - 98 * scale],
            [x - halfWidth * 0.55, y - 190 * scale],
            [x + halfWidth * 0.55, y - 190 * scale],
            [x + halfWidth * 1.32, y - 98 * scale],
          );
          for (let i = 0; i < 12; i++) {
            const across = (i / 11) * 2 - 1;
            line(
              shaded('#8a6632'),
              2 * scale,
              [x + across * halfWidth * 0.53, y - 188 * scale],
              [x + across * halfWidth * 1.28, y - 100 * scale],
            );
          }
          line(shaded('#7a5628'), 9 * scale, [x - halfWidth * 0.57, y - 190 * scale], [x + halfWidth * 0.57, y - 190 * scale]);
          const lit = light.shadeAmount > 0.3;
          for (const offset of [-52, 24]) {
            box(x + offset * scale, y - 94 * scale, 30 * scale, 32 * scale, 0, lit ? '#ffd67a' : shaded('#4a3422'));
            if (lit) glow(x + (offset + 15) * scale, y - 78 * scale, 90 * scale, '#ff9d3c', 0.45);
          }
          box(x - 13 * scale, y - 92 * scale, 28 * scale, 48 * scale, 0, shaded('#5b3c22'));
          for (let i = 0; i < 4; i++) box(x - 15 * scale, y - (40 - i * 11) * scale, 32 * scale, 4 * scale, 0, shaded('#8a6038'));
        },
        650,
        760,
      );
    },
    hoop() {
      const x = 790,
        y = 745;
      line(shaded('#6b7078'), 14, [x, y], [x, y - 330], [x - 70, y - 380]);
      box(x - 160, y - 490, 170, 118, 5, shaded('#fff8ec', 0.4));
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 7;
      ctx.strokeRect(x - 152, y - 482, 154, 102);
      ctx.strokeRect(x - 100, y - 430, 50, 42);
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#f0642c';
      ctx.beginPath();
      ctx.ellipse(x - 76, y - 364, 42, 11, 0, 0, TAU);
      ctx.stroke();
      for (let i = -4; i <= 4; i++) line('rgba(255,255,255,.8)', 2.5, [x - 76 + i * 10, y - 356], [x - 76 + i * 5, y - 304]);
      blob(x - 190, y - 440, 32, 32, '#e8752c');
      line('#5a2a10', 3, [x - 222, y - 440], [x - 158, y - 440]);
      line('#5a2a10', 3, [x - 190, y - 472], [x - 190, y - 408]);
    },
    plate(x, y, width, color = '#fff8ec') {
      ctx.globalAlpha = 0.28;
      blob(x, y + 12, width * 1.04, width * 0.24, '#2a140a');
      ctx.globalAlpha = 1;
      blob(x, y, width, width * 0.25, shaded(color, 0.5));
      blob(x, y - 3, width * 0.8, width * 0.18, shaded('#eadfcb', 0.5));
    },
    leaf(x, y, width) {
      ctx.globalAlpha = 0.28;
      blob(x, y + 12, width, width * 0.24, '#2a140a');
      ctx.globalAlpha = 1;
      blob(x, y, width, width * 0.24, shaded('#4f9a3f', 0.5));
      line(shaded('#8cc458', 0.5), 5, [x - width * 0.95, y], [x + width * 0.95, y]);
      for (let i = -7; i < 8; i++)
        line(shaded('#3c8232', 0.5), 2, [x + (i * width) / 9, y], [x + ((i + 0.7) * width) / 9, y - width * 0.15]);
    },
    silog() {
      const x = 690,
        y = 700;
      painters.plate(x, y, 230);
      for (let i = 0; i < 90; i++)
        blob(
          x - 80 + between(-70, 70),
          y - 14 - between(0, 62) * (1 - i / 140),
          9,
          6,
          shaded(['#fff3d6', '#f2dca6', '#ffe9b8'][i % 3], 0.3),
          between(0, 3),
        );
      blob(x + 70, y - 20, 74, 26, shaded('#ffffff', 0.3));
      blob(x + 74, y - 29, 27, 17, '#ffb01f');
      for (let i = 0; i < 3; i++) {
        blob(x + 40 + i * 42, y + 16 - i * 7, 54, 10, shaded('#b8793a', 0.3), -0.2);
        poly(
          shaded('#96602c', 0.3),
          [x + 85 + i * 42, y + 5 - i * 7],
          [x + 112 + i * 42, y - 10 - i * 7],
          [x + 110 + i * 42, y + 14 - i * 7],
        );
      }
    },
    lechon() {
      const x = 620,
        y = 690;
      painters.leaf(x, y + 10, 400);
      ctx.globalAlpha = 1;
      const skin = shaded('#b8501f', 0.4),
        highlight = shaded('#e08a3c', 0.4);
      blob(x, y - 74, 230, 78, skin);
      blob(x - 14, y - 100, 180, 34, highlight);
      blob(x + 240, y - 92, 78, 60, skin);
      blob(x + 310, y - 78, 30, 26, highlight);
      blob(x + 318, y - 82, 5, 6, '#5a200c');
      poly(skin, [x + 196, y - 128], [x + 214, y - 188], [x + 250, y - 138]);
      blob(x + 256, y - 104, 6, 6, '#3a1408');
      for (const legX of [-150, -92, 100, 154]) box(x + legX - 16, y - 40, 34, 52, 14, skin);
      ctx.strokeStyle = skin;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(x - 244, y - 96, 20, 0, 4.6);
      ctx.stroke();
      blob(x + 338, y - 52, 24, 24, shaded('#d8262a', 0.3));
      for (let i = 0; i < 9; i++) blob(x - 300 + i * 74, y + 34, 20, 20, shaded(['#ffd23c', '#7fc24a', '#ff8a2c'][i % 3], 0.3));
    },
    strawberries() {
      for (let i = -11; i < 11; i++)
        poly(
          shaded(i % 2 ? '#7a5236' : '#4f9440'),
          [600 + i * 20, 545],
          [620 + i * 20, 545],
          [600 + (i + 1) * 150, 800],
          [600 + i * 150, 800],
        );
      stalks((x, y, scale) => {
        const lane = Math.floor((x - 600) / (20 + ((y - 545) / 255) * 130));
        if (lane % 2) return;
        for (const offset of [-9, 0, 9])
          blob(x + offset * scale, y - 6 * scale, 9 * scale, 7 * scale, shaded(offset ? '#4a9a3c' : '#69b44e'));
        if (random() < 0.42) {
          blob(x + 6 * scale, y + 4 * scale, 7 * scale, 9 * scale, shaded('#e8283a', 0.5));
          blob(x + 4 * scale, y + 1 * scale, 2 * scale, 2 * scale, '#ffd8d0');
        }
      }, 1000);
    },
    strawberrycup() {
      const x = 610,
        y = 735;
      painters.plate(x, y, 230);
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 6 - row; i++) {
          const berryX = x - (5 - row) * 32 + i * 64,
            berryY = y - 34 - row * 52;
          ctx.fillStyle = shaded('#e3263a', 0.3);
          ctx.beginPath();
          ctx.moveTo(berryX - 36, berryY - 22);
          ctx.quadraticCurveTo(berryX, berryY - 44, berryX + 36, berryY - 22);
          ctx.quadraticCurveTo(berryX + 26, berryY + 24, berryX, berryY + 38);
          ctx.quadraticCurveTo(berryX - 26, berryY + 24, berryX - 36, berryY - 22);
          ctx.fill();
          for (let dot = 0; dot < 8; dot++) blob(berryX + between(-20, 20), berryY + between(-16, 18), 2, 3, '#ffe08a');
          for (const offset of [-20, 0, 20])
            poly(
              '#4f9a3f',
              [berryX + offset - 9, berryY - 28],
              [berryX + offset, berryY - 50],
              [berryX + offset + 9, berryY - 26],
            );
        }
    },
    chocohills() {
      for (let row = 0; row < 4; row++) {
        const y = 540 + row * 42,
          color = shaded(mixColors('#b08a5a', ['#c9b48c', '#a87a48', '#96683a', '#8a6236'][row], 0.8));
        for (let i = 0; i < 9 - row; i++) {
          const x = ((i + between(0.1, 0.9)) * WIDTH) / (8 - row),
            height = between(90, 150) * (0.7 + row * 0.22),
            halfWidth = height * 1.35,
            gradient = ctx.createLinearGradient(x - halfWidth, 0, x + halfWidth, 0);
          gradient.addColorStop(0, mixColors(color, '#ffe0a8', 0.22));
          gradient.addColorStop(1, mixColors(color, '#3a2a2a', 0.22));
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.moveTo(x - halfWidth, y + 20);
          ctx.bezierCurveTo(x - halfWidth * 0.5, y, x - halfWidth * 0.38, y - height, x, y - height);
          ctx.bezierCurveTo(x + halfWidth * 0.38, y - height, x + halfWidth * 0.5, y, x + halfWidth, y + 20);
          ctx.fill();
        }
        for (let i = 0; i < 60; i++)
          blob(
            between(0, WIDTH),
            y + 18 + between(-5, 12),
            between(16, 34),
            between(9, 17),
            shaded(mixColors('#5c9445', '#2f6a3c', random())),
          );
      }
      ctx.fillStyle = near;
      ctx.fillRect(0, 690, WIDTH, 110);
    },
    halohalo() {
      const glasses = layers.filter((layer) => layer === 'halohalo').length,
        x = glasses > 1 ? ((painters.onSecondGlass = !painters.onSecondGlass) ? 440 : 780) : 600,
        y = 745;
      ctx.globalAlpha = 0.3;
      blob(x, y + 4, 120, 18, '#2a140a');
      ctx.globalAlpha = 1;
      box(x - 12, y - 60, 24, 60, 4, 'rgba(230,245,255,.8)');
      blob(x, y, 72, 14, 'rgba(230,245,255,.85)');
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x - 118, y - 330);
      ctx.lineTo(x + 118, y - 330);
      ctx.quadraticCurveTo(x + 100, y - 90, x + 24, y - 54);
      ctx.lineTo(x - 24, y - 54);
      ctx.quadraticCurveTo(x - 100, y - 90, x - 118, y - 330);
      ctx.clip();
      ['#7a2e24', '#e8a53c', '#3f9a52', '#d83a4a', '#f4e6c8', '#f7fbff', '#ffffff'].forEach((fill, i) =>
        box(x - 130, y - 92 - i * 40, 260, 42, 0, fill),
      );
      for (let i = 0; i < 70; i++)
        blob(
          x + between(-110, 110),
          y - between(60, 220),
          between(8, 15),
          between(7, 12),
          ['#c8432f', '#f2c53c', '#4fb56a', '#7a3a9a', '#fff3dc'][i % 5],
        );
      ctx.restore();
      for (let i = 0; i < 40; i++)
        blob(x + between(-100, 100), y - 330 - between(0, 50), between(16, 30), between(12, 22), ['#ffffff', '#eef8ff'][i % 2]);
      blob(x - 26, y - 392, 56, 50, '#8a4fb8');
      blob(x - 40, y - 406, 18, 12, '#a873d0');
      box(x + 22, y - 404, 72, 36, 7, '#ffc23c');
      box(x + 22, y - 404, 72, 11, 5, '#a8581c');
      line('#d9e2ea', 9, [x + 70, y - 350], [x + 128, y - 500]);
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      ctx.beginPath();
      ctx.moveTo(x - 100, y - 315);
      ctx.lineTo(x - 74, y - 315);
      ctx.lineTo(x - 52, y - 110);
      ctx.lineTo(x - 66, y - 118);
      ctx.fill();
    },
    store() {
      const x = 610,
        y = 745,
        lit = light.shadeAmount > 0.3;
      ctx.fillStyle = near;
      ctx.fillRect(0, 660, WIDTH, 140);
      box(x - 260, y - 290, 520, 290, 0, shaded('#5fb0a8'));
      box(x - 232, y - 212, 464, 134, 0, lit ? '#ffdf9a' : shaded('#6b4a34'));
      for (let shelf = 0; shelf < 2; shelf++)
        for (let i = 0; i < 17; i++)
          box(
            x - 222 + i * 27,
            y - 204 + shelf * 64,
            19,
            shelf ? 44 : 38,
            2,
            shaded([palette.accent, palette.secondAccent, '#3f8fd0', '#4fb56a', '#ff8a3c', '#ffffff'][(i * 5 + shelf) % 6], 0.4),
          );
      for (let i = 0; i < 11; i++) line('rgba(60,50,50,.6)', 3, [x - 232 + i * 46, y - 212], [x - 232 + i * 46, y - 78]);
      box(x - 250, y - 80, 500, 18, 0, shaded('#c99a5c'));
      for (let i = 0; i < 21; i++) box(x - 300 + i * 29, y - 318, 27, 40, 0, shaded(i % 2 ? '#c8543a' : '#a8432c'));
      box(x - 180, y - 394, 360, 70, 6, shaded(palette.accent, 0.3));
      ctx.fillStyle = '#fff';
      ctx.font = '800 38px Overpass, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SARI-SARI STORE', x, y - 345);
      ctx.textAlign = 'left';
      if (lit) glow(x, y - 140, 420, '#ff9d3c', 0.4);
    },
    jeep() {
      const jeeps = layers.filter((layer) => layer === 'jeep').length,
        x = jeeps > 1 ? ((painters.onFirstJeep = !painters.onFirstJeep) ? 370 : 860) : 610,
        y = 750,
        scale = jeeps > 1 ? 0.78 : 1.1,
        color = shaded(painters.onFirstJeep ? '#2f7fc8' : palette.accent, 0.6),
        bodyBox = (left, top, width, height, radius, fill) =>
          box(x + left * scale, y + top * scale, width * scale, height * scale, radius * scale, fill);
      ctx.globalAlpha = 0.3;
      blob(x, y + 4, 290 * scale, 18 * scale, '#141420');
      ctx.globalAlpha = 1;
      bodyBox(-250, -210, 400, 170, 14, color);
      bodyBox(140, -130, 130, 90, 14, shaded('#d9dee4', 0.6));
      bodyBox(-262, -226, 424, 26, 10, shaded('#e8ecf0', 0.6));
      bodyBox(-250, -108, 520, 12, 0, shaded(palette.secondAccent, 0.5));
      bodyBox(-250, -92, 520, 9, 0, shaded('#ffffff', 0.5));
      for (let i = 0; i < 5; i++)
        bodyBox(-234 + i * 62, -190, 52, 62, 6, light.shadeAmount > 0.3 ? '#ffe2a0' : shaded('#cfe6ee'));
      bodyBox(82, -190, 58, 62, 6, shaded('#bfe0ee'));
      for (let i = 0; i < 9; i++)
        bodyBox(-240 + i * 58, -72, 34, 16, 3, shaded([palette.secondAccent, '#3fb56a', '#ffffff', '#ff8a3c'][i % 4], 0.4));
      bodyBox(-90, -262, 200, 36, 6, shaded('#fff3d0', 0.3));
      ctx.fillStyle = '#1c2a5a';
      ctx.font = `800 ${26 * scale}px Overpass, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('QUIAPO', x + 10 * scale, y - 235 * scale);
      ctx.textAlign = 'left';
      for (const wheelX of [-160, 170]) {
        blob(x + wheelX * scale, y - 34 * scale, 46 * scale, 46 * scale, '#22242c');
        blob(x + wheelX * scale, y - 34 * scale, 21 * scale, 21 * scale, '#c9d0d6');
      }
      blob(x + 262 * scale, y - 96 * scale, 15 * scale, 15 * scale, '#fff0b0');
      if (light.shadeAmount > 0.3) glow(x + 270 * scale, y - 96 * scale, 200 * scale, '#ffd98a', 0.7);
      poly(
        shaded('#c9d0d6', 0.5),
        [x + 200 * scale, y - 130 * scale],
        [x + 222 * scale, y - 166 * scale],
        [x + 236 * scale, y - 130 * scale],
      );
    },
    karst() {
      for (let i = 0; i < 6; i++) {
        const x = 90 + i * 210 + between(-60, 60),
          height = between(150, 320),
          halfWidth = between(70, 130),
          color = shaded('#8f9a94', 1.2);
        const outline = [[x - halfWidth, 485]];
        for (let step = 0; step <= 8; step++) {
          const across = (step / 8) * 2 - 1;
          outline.push([x + across * halfWidth * 0.92, 480 - height * (1 - Math.abs(across) ** 3) * between(0.86, 1.06)]);
        }
        outline.push([x + halfWidth, 485]);
        poly(color, ...outline);
        for (let crack = 0; crack < 9; crack++)
          line(
            mixColors(color, crack % 2 ? '#ffffff' : '#3a4a4a', 0.22),
            5,
            [x + between(-halfWidth * 0.8, halfWidth * 0.8), 480 - between(height * 0.3, height * 0.62)],
            [x + between(-halfWidth * 0.8, halfWidth * 0.8), 478],
          );
        for (let bush = 0; bush < 44; bush++) {
          const across = between(-0.85, 0.85);
          blob(
            x + across * halfWidth,
            482 - height * (1 - Math.abs(across) ** 3) * between(0.72, 1),
            between(13, 27),
            between(10, 18),
            shaded(mixColors('#3f8a4a', '#8fc45a', random() * 0.6)),
          );
        }
      }
    },
    bangka() {
      const x = between(480, 720),
        y = 650,
        stripeColor = shaded(palette.secondAccent, 0.5);
      ctx.globalAlpha = 0.25;
      blob(x, y + 22, 210, 12, '#0c3040');
      ctx.globalAlpha = 1;
      for (const offset of [-90, 70]) {
        ctx.strokeStyle = shaded('#e9d2a0');
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x + offset - 10, y - 22);
        ctx.quadraticCurveTo(x + offset + 10, y - 40, x + offset + 34, y + 34);
        ctx.stroke();
      }
      ctx.fillStyle = shaded('#ffffff', 0.5);
      ctx.beginPath();
      ctx.moveTo(x - 235, y - 52);
      ctx.quadraticCurveTo(x - 150, y - 16, x, y - 18);
      ctx.quadraticCurveTo(x + 150, y - 16, x + 235, y - 58);
      ctx.quadraticCurveTo(x + 150, y + 18, x, y + 18);
      ctx.quadraticCurveTo(x - 150, y + 18, x - 235, y - 52);
      ctx.fill();
      line(stripeColor, 8, [x - 165, y - 6], [x + 165, y - 6]);
      line(shaded('#e9d2a0'), 9, [x - 170, y + 36], [x + 190, y + 32]);
      for (const offset of [-80, 80]) line(shaded('#8a6038'), 5, [x + offset, y - 16], [x + offset, y - 92]);
      poly(shaded(palette.accent, 0.4), [x - 112, y - 88], [x - 84, y - 116], [x + 84, y - 116], [x + 112, y - 88]);
    },
    paraw() {
      const x = between(420, 760),
        y = 640;
      line(shaded('#5b4030', 1.4), 7, [x, y], [x, y - 330]);
      poly(shaded('#2f6fd0', 0.8), [x + 6, y - 322], [x + 160, y - 40], [x + 6, y - 32]);
      poly(shaded('#4f8fe0', 0.8), [x - 6, y - 290], [x - 130, y - 40], [x - 6, y - 32]);
      ctx.fillStyle = shaded('#3a2a30', 1.2);
      ctx.beginPath();
      ctx.moveTo(x - 170, y - 26);
      ctx.quadraticCurveTo(x, y + 6, x + 180, y - 30);
      ctx.quadraticCurveTo(x + 100, y + 22, x, y + 22);
      ctx.quadraticCurveTo(x - 110, y + 22, x - 170, y - 26);
      ctx.fill();
      line(shaded('#5b4030', 1.4), 6, [x - 150, y + 32], [x + 160, y + 30]);
    },
    boodle() {
      const y = 720;
      for (let i = 0; i < 6; i++) painters.leaf(180 + i * 170, y, 190);
      for (let i = 0; i < 300; i++)
        blob(between(140, 1060), y - 12 - between(0, 34), 10, 6, i % 4 ? '#fffaf0' : '#f2e8d2', between(0, 3));
      for (let i = 0; i < 9; i++) {
        const x = 170 + i * 108;
        if (i % 3 === 0) {
          ctx.strokeStyle = '#f0642c';
          ctx.lineWidth = 17;
          ctx.beginPath();
          ctx.arc(x, y - 44, 26, 2, 6);
          ctx.stroke();
        } else if (i % 3 === 1) {
          blob(x, y - 46, 56, 18, '#b8793a', -0.1);
          poly('#96602c', [x + 48, y - 50], [x + 82, y - 72], [x + 80, y - 32]);
          blob(x - 38, y - 49, 4, 4, '#22120a');
        } else
          for (const offset of [-20, 14]) {
            blob(x + offset, y - 46, 26, 16, '#ffb52e');
            blob(x + offset, y - 50, 12, 6, '#ffd87a');
          }
      }
      for (let i = 0; i < 14; i++) blob(between(150, 1050), y - between(16, 50), 13, 13, ['#e0322e', '#7fc24a'][i % 2]);
    },
    candles() {
      const topY = 640;
      if (!layers.some((layer) => /church|hills|trees/.test(layer))) {
        ctx.fillStyle = near;
        ctx.fillRect(0, 600, WIDTH, 200);
      }
      for (let i = 0; i < 46; i++) {
        const nearness = i / 46,
          x = between(40, 1160),
          y = topY + nearness * 150,
          scale = 0.45 + nearness * 0.9;
        box(x - 6 * scale, y - 40 * scale, 12 * scale, 42 * scale, 2, '#fff6e0');
        glow(x, y - 54 * scale, 78 * scale, '#ff9d3c', 0.6);
        blob(x, y - 53 * scale, 5 * scale, 12 * scale, '#fff0b0');
      }
    },
    pahiyas() {
      ctx.fillStyle = near;
      ctx.fillRect(0, 640, WIDTH, 160);
      const colors = ['#f04a8c', '#ffd23c', '#4fc45a', '#ff7a2c', '#ff3f3f', '#b45ae0'];
      for (let house = 0; house < 3; house++) {
        const x = 40 + house * 385,
          width = 350,
          y = 740;
        box(x, y - 330, width, 330, 0, shaded(['#f2d9a8', '#cfe6d4', '#f4c8b0'][house]));
        poly(shaded('#9a4a34'), [x - 20, y - 330], [x + 50, y - 440], [x + width - 50, y - 440], [x + width + 20, y - 330]);
        for (const [windowX, windowY] of [
          [40, 290],
          [210, 290],
          [40, 130],
        ])
          box(x + windowX, y - windowY, 96, 90, 0, shaded('#5b3c28'));
        box(x + 215, y - 150, 90, 150, 0, shaded('#6b4428'));
        for (let i = 0; i < 90; i++) {
          const onRoof = i < 60,
            leafX = onRoof ? x + ((i % 20) * width) / 19 : x + (i % 2 ? 180 : 10) + between(-14, 14),
            leafY = onRoof ? y - 334 + Math.floor(i / 20) * 26 - Math.abs(Math.sin(i * 0.5)) * 20 : y - between(20, 300);
          ctx.fillStyle = shaded(colors[(i * 5 + house) % 6], 0.4);
          ctx.beginPath();
          ctx.moveTo(leafX, leafY - 24);
          ctx.quadraticCurveTo(leafX + 17, leafY, leafX, leafY + 24);
          ctx.quadraticCurveTo(leafX - 17, leafY, leafX, leafY - 24);
          ctx.fill();
        }
      }
    },
    kiping() {
      for (let i = 0; i < 44; i++) {
        const angle = between(0, TAU),
          distance = between(0, 230),
          x = 600 + Math.cos(angle) * distance * 1.5,
          y = 450 + Math.sin(angle) * distance * 0.8,
          color = ['#f04a8c', '#ffd23c', '#4fc45a', '#ff7a2c', '#ff3f3f'][i % 5];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, -78);
        ctx.quadraticCurveTo(58, 0, 0, 78);
        ctx.quadraticCurveTo(-58, 0, 0, -78);
        ctx.fill();
        line('rgba(255,255,255,.5)', 3, [0, -70], [0, 70]);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    mayon() {
      const x = 600,
        y = 590,
        gradient = ctx.createLinearGradient(0, 170, 0, y);
      gradient.addColorStop(0, shaded('#6f7f9a'));
      gradient.addColorStop(1, mixColors(shaded(palette.farHills), light.skyLow, 0.25));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(x - 560, y);
      ctx.quadraticCurveTo(x - 150, y - 60, x - 26, 190);
      ctx.lineTo(x + 24, 190);
      ctx.quadraticCurveTo(x + 150, y - 60, x + 560, y);
      ctx.fill();
      for (let i = -3; i < 4; i++) line('rgba(40,50,80,.16)', 5, [x + i * 7, 200], [x + i * 34, 330], [x + i * 88, 480]);
      for (let i = 0; i < 12; i++) {
        ctx.globalAlpha = 0.5;
        blob(x + 20 + i * 24, 176 - i * 9 + between(-8, 8), 20 + i * 5, 13 + i * 2.4, mixColors(light.skyLow, '#ffffff', 0.6));
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = near;
      ctx.fillRect(0, y - 2, WIDTH, 220);
    },
    palay() {
      const gradient = ctx.createLinearGradient(0, 580, 0, HEIGHT);
      gradient.addColorStop(0, light.skyLow);
      gradient.addColorStop(1, mixColors(light.skyTop, '#5a7a7a', 0.4));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 585, WIDTH, 220);
      stalks((x, y, scale) => {
        y += 40;
        for (const blade of [-7, -2, 3, 8])
          line(shaded(blade > 0 ? '#7cc24a' : '#4fa03c'), 3 * scale, [x, y + 10 * scale], [x + blade * scale, y - 22 * scale]);
      }, 900);
      for (const [topX, onRight] of [
        [600, 0],
        [600, 1],
      ])
        poly(shaded('#7a5a38'), [topX - 6, 585], [topX + 6, 585], [onRight ? 1180 : 60, 800], [onRight ? 1090 : -30, 800]);
    },
    carabao() {
      const x = between(440, 720),
        y = 730,
        hide = shaded('#5a5560', 0.7),
        darkHide = shaded('#403c46', 0.7);
      ctx.globalAlpha = 0.3;
      blob(x, y + 4, 190, 14, '#1a2018');
      ctx.globalAlpha = 1;
      for (const legX of [-105, -66, 64, 104]) box(x + legX - 13, y - 70, 27, 74, 8, legX % 4 ? hide : darkHide);
      blob(x, y - 104, 150, 62, hide);
      blob(x - 40, y - 132, 90, 32, mixColors(hide, '#ffffff', 0.08));
      blob(x + 158, y - 112, 55, 36, hide, 0.5);
      blob(x + 188, y - 88, 25, 20, darkHide, 0.4);
      ctx.strokeStyle = shaded('#d9ccb4', 0.7);
      ctx.lineWidth = 13;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + 148, y - 144);
        ctx.quadraticCurveTo(x + 148 + side * 68, y - 162, x + 148 + side * 78, y - 218);
        ctx.stroke();
      }
      blob(x + 170, y - 118, 5, 5, '#14141a');
      line(darkHide, 7, [x - 146, y - 116], [x - 172, y - 50]);
    },
    flag() {
      const x = 480,
        y = 750;
      line(shaded('#d0d4d8', 0.5), 12, [x, y], [x, 110]);
      blob(x, 104, 12, 12, '#ffcf3f');
      ctx.save();
      ctx.translate(x + 6, 124);
      const width = 420,
        height = 210,
        wave = (topY, color, stripeHeight) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(0, topY);
          for (let i = 0; i <= 20; i++) ctx.lineTo((i * width) / 20, topY + (Math.sin(i * 0.5) * 10 * i) / 20);
          for (let i = 20; i >= 0; i--) ctx.lineTo((i * width) / 20, topY + stripeHeight + (Math.sin(i * 0.5) * 10 * i) / 20);
          ctx.fill();
        };
      wave(0, '#0f4cb8', height / 2);
      wave(height / 2, '#d8212f', height / 2);
      poly('#ffffff', [0, 0], [182, height / 2], [0, height]);
      blob(62, height / 2, 19, 19, '#ffc91f');
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        line(
          '#ffc91f',
          6,
          [62 + Math.cos(angle) * 26, height / 2 + Math.sin(angle) * 26],
          [62 + Math.cos(angle) * 41, height / 2 + Math.sin(angle) * 41],
        );
      }
      for (const [starX, starY] of [
        [15, 24],
        [15, height - 24],
        [157, height / 2],
      ])
        star(starX, starY, 11, '#ffc91f');
      ctx.restore();
    },
    street() {
      ctx.fillStyle = shaded('#4a4d58', 0.7);
      ctx.fillRect(0, 640, WIDTH, 160);
      for (let i = 0; i < 70; i++) {
        ctx.globalAlpha = between(0.1, 0.35);
        box(between(0, WIDTH), 645 + random() * 150, between(30, 140), 4, 2, ['#ffd98a', '#ff7a5a', '#8fc4ff'][i % 3]);
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 7; i++) box(30 + i * 180, 775, 90, 8, 2, shaded('#fff4cc', 0.5));
      line(shaded('#33343c'), 12, [150, 700], [150, 200]);
      for (let wire = 0; wire < 4; wire++) {
        ctx.strokeStyle = 'rgba(20,20,30,.75)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, 230 + wire * 17);
        ctx.quadraticCurveTo(80, 270 + wire * 16, 150, 220 + wire * 15);
        ctx.quadraticCurveTo(620, 350 + wire * 22, 1210, 190 + wire * 18);
        ctx.stroke();
      }
    },
    lugaw() {
      const x = 600,
        y = 720;
      ctx.globalAlpha = 0.3;
      blob(x, y + 18, 200, 24, '#2a140a');
      ctx.globalAlpha = 1;
      ctx.fillStyle = shaded('#e9f0f0', 0.4);
      ctx.beginPath();
      ctx.moveTo(x - 215, y - 130);
      ctx.quadraticCurveTo(x - 170, y + 20, x - 70, y + 20);
      ctx.lineTo(x + 70, y + 20);
      ctx.quadraticCurveTo(x + 170, y + 20, x + 215, y - 130);
      ctx.fill();
      line(palette.accent, 10, [x - 190, y - 82], [x + 190, y - 82]);
      blob(x, y - 130, 215, 48, shaded('#ffffff', 0.4));
      blob(x, y - 126, 192, 38, shaded('#f6e3b0', 0.3));
      blob(x - 58, y - 134, 48, 22, '#fffdf6');
      blob(x - 58, y - 136, 22, 11, '#ffab1f');
      for (let i = 0; i < 44; i++)
        blob(x + between(-150, 160), y - 126 + between(-22, 22), 8, 4, ['#4fa03c', '#b87a2c', '#8cc458'][i % 3], between(0, 3));
      for (const steamX of [-60, 10, 76]) {
        ctx.strokeStyle = 'rgba(255,255,255,.4)';
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(x + steamX, y - 180);
        ctx.bezierCurveTo(x + steamX - 40, y - 240, x + steamX + 40, y - 290, x + steamX, y - 360);
        ctx.stroke();
      }
    },
    videoke() {
      const x = 850,
        y = 745;
      if (layers.length < 3 && !layers.includes('store')) {
        ctx.fillStyle = near;
        ctx.fillRect(0, 640, WIDTH, 160);
      }
      for (let i = 0; i < 9; i++) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.16;
        poly(['#ff3f9a', '#3fa0ff', '#ffd23c'][i % 3], [x - 20, 90], [i * 160 - 120, 800], [i * 160, 800]);
        ctx.restore();
      }
      box(x - 120, y - 400, 240, 400, 16, '#2a2440');
      box(x - 100, y - 372, 200, 150, 8, '#3f7fe0');
      blob(x, y - 300, 60, 38, '#7fd0ff');
      ctx.fillStyle = '#fff';
      ctx.font = '800 27px Overpass, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LA LA LA…', x, y - 236);
      ctx.textAlign = 'left';
      box(x - 100, y - 206, 200, 34, 6, '#ffd23c');
      for (const speakerX of [-48, 48]) {
        blob(x + speakerX, y - 92, 42, 42, '#14121f');
        blob(x + speakerX, y - 92, 24, 24, '#4a4468');
      }
      glow(x, y - 300, 260, '#4f8fff', 0.6);
      blob(x - 20, 80, 44, 44, '#cfd6ea');
      for (let i = 0; i < 20; i++)
        box(x - 58 + (i % 5) * 17, 48 + Math.floor(i / 5) * 17, 13, 13, 1, ['#ffffff', '#ff8ad0', '#8fd0ff'][i % 3]);
    },
    terraces() {
      for (let step = 0; step < 13; step++) {
        const y = 330 + step * 37,
          phase = between(0, 6),
          color = shaded(mixColors('#a9c25a', step % 3 === 1 ? '#d9c04e' : '#5f9f42', between(0.3, 0.9)));
        const edgeY = (x) =>
          y +
          Math.sin(x * 0.0046 + phase * 0.25) * 46 +
          Math.sin(x * 0.012 + phase) * 11 +
          Math.abs(x - 600) * (step < 7 ? -0.16 + step * 0.022 : 0);
        ctx.fillStyle = mixColors(shaded('#6f5a38'), '#241a18', 0.2);
        ctx.beginPath();
        ctx.moveTo(0, HEIGHT);
        for (let x = 0; x <= WIDTH; x += 10) ctx.lineTo(x, edgeY(x));
        ctx.lineTo(WIDTH, HEIGHT);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, HEIGHT);
        for (let x = 0; x <= WIDTH; x += 10) ctx.lineTo(x, edgeY(x) - 7);
        ctx.lineTo(WIDTH, HEIGHT);
        ctx.fill();
        ctx.fillStyle = mixColors(color, '#3a4a20', 0.32);
        ctx.beginPath();
        for (let x = 0; x <= WIDTH; x += 10) ctx.lineTo(x, edgeY(x) + 20);
        for (let x = WIDTH; x >= 0; x -= 10) ctx.lineTo(x, edgeY(x) + 34);
        ctx.fill();
      }
    },
    parol(count) {
      scattered(
        count,
        (x, y, scale) => {
          scale *= count < 4 ? 1.5 : 1;
          line('rgba(240,220,180,.6)', 2, [x, -10], [x, y - 60 * scale]);
          parolStar(
            x,
            y,
            62 * scale,
            [palette.accent, '#3fb56a', '#ff8a2c', '#f04a8c'][Math.floor(random() * 4)],
            palette.secondAccent,
          );
        },
        130,
        370,
      );
    },
    giantparol() {
      const x = 600,
        y = 370;
      glow(x, y, 460, '#ff9a4a', 0.5);
      for (let ring = 9; ring > 0; ring--)
        for (let i = 0; i < 40; i++) {
          const angle = (i / 40) * TAU + ring * 0.08;
          blob(
            x + Math.cos(angle) * ring * 33,
            y + Math.sin(angle) * ring * 33,
            6 + ring * 1.5,
            0,
            ['#ff3f4f', '#ffd23c', '#3fd07a', '#3fa0ff', '#ff5ac8', '#ffffff'][(ring + (i % 8 < 4 ? 0 : 2)) % 6],
          );
        }
      parolStar(x, y, 175, '#ff3f4f', '#ffe27a');
      ctx.fillStyle = shaded('#2a3a30');
      ctx.fillRect(0, 700, WIDTH, 100);
      line('#3a2c28', 16, [x - 160, 740], [x - 90, 640]);
      line('#3a2c28', 16, [x + 160, 740], [x + 90, 640]);
    },
    turon() {
      const x = layers.includes('bibingka') ? 880 : 700,
        y = 710;
      painters.plate(x, y, 190);
      for (let i = 0; i < 5; i++) {
        const rollX = x - 100 + (i % 3) * 78 + (i > 2 ? 38 : 0),
          rollY = y - 22 - (i > 2 ? 44 : 0);
        ctx.save();
        ctx.translate(rollX, rollY);
        ctx.rotate(-0.12);
        box(-74, -20, 148, 42, 18, shaded('#b8611f', 0.3));
        box(-64, -16, 128, 13, 7, shaded('#eda03c', 0.3));
        for (let bubble = 0; bubble < 5; bubble++) blob(-48 + bubble * 24, 6, 5, 3, '#ffe6b0');
        ctx.restore();
      }
    },
    masks(count) {
      for (let i = 0; i < count; i++) {
        const scale = count < 4 ? 1.25 : 0.85,
          x = 600 + (i - (count - 1) / 2) * (count < 4 ? 330 : 225),
          y = 440 + (i % 2 ? -26 : 20),
          colors = ['#ff3f9a', '#ffd23c', '#3fa0ff', '#4fd07a', '#ff7a2c', '#b45ae0'];
        for (let feather = 0; feather < 17; feather++) {
          const angle = Math.PI + (feather / 16) * Math.PI;
          ctx.save();
          ctx.translate(x + Math.cos(angle) * 82 * scale, y - 24 * scale + Math.sin(angle) * 92 * scale);
          ctx.rotate(angle + Math.PI / 2);
          blob(0, -46 * scale, 17 * scale, 66 * scale, colors[(feather + i) % 6]);
          blob(0, -86 * scale, 8 * scale, 14 * scale, '#fff');
          ctx.restore();
        }
        blob(x, y, 100 * scale, 124 * scale, ['#fff3e2', '#ffe08a', '#ffd0dc'][i % 3]);
        for (const side of [-1, 1]) {
          ctx.strokeStyle = '#2a1a3a';
          ctx.lineWidth = 9 * scale;
          ctx.beginPath();
          ctx.arc(x + side * 40 * scale, y - 14 * scale, 21 * scale, Math.PI, TAU);
          ctx.stroke();
          blob(x + side * 60 * scale, y + 24 * scale, 19 * scale, 15 * scale, '#ff6a8a');
          poly(
            colors[(i + 2) % 6],
            [x + side * 18 * scale, y - 52 * scale],
            [x + side * 78 * scale, y - 72 * scale],
            [x + side * 64 * scale, y - 42 * scale],
          );
        }
        ctx.fillStyle = '#c8203a';
        ctx.beginPath();
        ctx.arc(x, y + 34 * scale, 50 * scale, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x, y + 35 * scale, 42 * scale, 0.1, Math.PI - 0.1);
        ctx.fill();
        star(x, y - 78 * scale, 15 * scale, '#ffb01f');
      }
    },
    inasal() {
      const x = 660,
        y = 710;
      painters.leaf(x, y, 300);
      for (let i = 0; i < 90; i++)
        blob(
          x - 150 + between(-58, 58),
          y - 16 - between(0, 70) * (1 - i / 130),
          9,
          6,
          i % 3 ? '#fffaf0' : '#f4d880',
          between(0, 3),
        );
      line(shaded('#d9b478', 0.3), 8, [x - 40, y - 20], [x + 260, y - 74]);
      blob(x + 72, y - 48, 100, 44, shaded('#d9741f', 0.3), -0.18);
      blob(x + 158, y - 66, 52, 32, shaded('#c25a18', 0.3), -0.2);
      for (let i = 0; i < 5; i++)
        line('rgba(70,24,8,.65)', 8, [x + 4 + i * 36, y - 14 - i * 7], [x + 34 + i * 36, y - 82 - i * 6]);
      for (const offset of [0, 34]) blob(x + 180 + offset, y + 6, 15, 15, '#8fcf4a');
    },
    cane() {
      ridge(560, 60, 1, shaded(palette.farHills));
      for (let i = 0; i < 420; i++) {
        const nearness = (i / 420) ** 0.8,
          x = between(-20, WIDTH + 20),
          y = 620 + nearness * 260,
          scale = 0.35 + nearness * 1.3;
        if (layers.includes('road') && Math.abs(x - 600) < 50 + nearness * 330) continue;
        line(shaded(i % 2 ? '#8fa844' : '#a8903c'), 7 * scale, [x, y], [x + 5 * scale, y - 130 * scale]);
        for (const lean of [-1, 1, -0.5]) {
          ctx.strokeStyle = shaded(['#7cb04a', '#9cc456', '#5f9a3c'][i % 3]);
          ctx.lineWidth = 5 * scale;
          ctx.beginPath();
          ctx.moveTo(x + 5 * scale, y - 120 * scale);
          ctx.quadraticCurveTo(x + lean * 30 * scale, y - 190 * scale, x + lean * 74 * scale, y - 130 * scale);
          ctx.stroke();
        }
      }
      if (layers.includes('road')) painters.road();
    },
    parolcraft() {
      const x = 600,
        y = 500;
      for (let i = 0; i < 9; i++) {
        ctx.save();
        ctx.translate(between(120, 1080), between(610, 760));
        ctx.rotate(between(-0.6, 0.6));
        box(-60, -36, 120, 72, 2, [palette.accent, palette.secondAccent, '#3fb56a', '#f04a8c', '#3f8fd0'][i % 5]);
        ctx.restore();
      }
      parolStar(x, y, 205, '#ef3f35', '#ffcd45', true);
      box(860, 640, 54, 92, 8, '#fff8ea');
      poly('#ff7a2c', [868, 640], [887, 596], [906, 640]);
    },
    bibingka() {
      const x = layers.includes('turon') ? 360 : 650,
        y = 712;
      painters.leaf(x, y, 235);
      blob(x, y - 26, 172, 48, shaded('#8a4a1c', 0.3));
      blob(x, y - 40, 170, 45, shaded('#f2b84a', 0.3));
      for (let i = 0; i < 16; i++)
        blob(x + between(-110, 110), y - 42 + between(-22, 22), between(12, 28), between(5, 11), 'rgba(130,60,16,.5)');
      for (const offset of [-60, 46]) {
        blob(x + offset, y - 48, 34, 14, '#fffaf0');
        blob(x + offset, y - 50, 14, 6, '#ffa52e');
      }
      for (let i = 0; i < 40; i++)
        line(
          '#fffdf4',
          4,
          [x + between(-90, 90), y - 46 + between(-16, 16)],
          [x + between(-90, 90) * 0.2 + between(-80, 80), y - 48 + between(-16, 16)],
        );
    },
    sun() {
      glow(sunX, 400, 420, light.glow, 0.75);
      blob(sunX, 400, 46, 46, light.glow);
    },
    moon() {
      glow(860, 170, 230, '#9db4e6', 0.5);
      blob(860, 170, 52, 52, '#fdf6dc');
      blob(845, 160, 10, 8, '#e8dfc0');
      blob(876, 185, 13, 10, '#e8dfc0');
    },
    stars() {
      for (let i = 0; i < 260; i++) {
        ctx.globalAlpha = between(0.3, 1);
        blob(between(0, WIDTH), between(0, 520) * random() ** 0.4, between(0.8, 2.6), 0, '#fff');
      }
      ctx.globalAlpha = 1;
    },
    clouds() {
      for (let i = 0; i < 6; i++) {
        const x = between(0, WIDTH),
          y = between(60, 290),
          scale = between(0.6, 1.5);
        ctx.globalAlpha = 0.5;
        for (let puff = 0; puff < 9; puff++)
          blob(
            x + (puff - 4) * 34 * scale,
            y - Math.sin((puff / 8) * Math.PI) * 34 * scale * between(0.5, 1),
            42 * scale,
            26 * scale,
            mixColors(light.skyLow, '#ffffff', 0.7),
          );
      }
      ctx.globalAlpha = 1;
    },
    peaks() {
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 5; i++) {
          const x = i * 290 + between(-60, 60),
            height = between(190, 330) * (1 - row * 0.3),
            halfWidth = height * between(0.8, 1.05),
            y = 560,
            color = shaded(mixColors(palette.farHills, '#2f5560', 0.3 + row * 0.15));
          poly(color, [x - halfWidth, y], [x, y - height], [x + halfWidth, y]);
          poly(mixColors(color, '#1d2440', 0.18), [x, y - height], [x + halfWidth, y], [x + halfWidth * 0.15, y]);
        }
      ctx.fillStyle = near;
      ctx.fillRect(0, 558, WIDTH, HEIGHT);
    },
    hills() {
      ridge(500, 110, 1, mixColors(shaded(palette.farHills), light.skyLow, 0.45));
      ridge(550, 90, 1.4, shaded(palette.farHills), near);
      ridge(625, 60, 1, mixColors(near, shaded(palette.farHills), 0.3), near);
    },
    ground() {
      ridge(650, 40, 0.8, near, mixColors(near, '#1c2030', 0.22));
    },
    road() {
      poly(shaded('#c9b79a'), [585, 560], [615, 560], [900, 800], [330, 800]);
      for (let i = 0; i < 7; i++) {
        const nearness = (i / 7) ** 2,
          y = 565 + nearness * 235;
        box(601 + nearness * 12 - 2 - nearness * 7, y, 4 + nearness * 14, 5 + nearness * 34, 1, shaded('#fff8e4'));
      }
    },
    lake() {
      const gradient = ctx.createLinearGradient(0, 560, 0, HEIGHT);
      gradient.addColorStop(0, light.skyLow);
      gradient.addColorStop(1, mixColors(light.skyTop, '#1f4a66', 0.35));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 560, WIDTH, 240);
      for (let i = 0; i < 120; i++) {
        const y = 565 + 235 * random();
        ctx.globalAlpha = between(0.1, 0.4);
        box(between(0, WIDTH), y, (between(20, 120) * (y - 500)) / 200, 2.5, 1, random() < 0.6 ? '#ffffff' : light.skyTop);
      }
      ctx.globalAlpha = 1;
      if (layers.includes('sun'))
        for (let i = 0; i < 22; i++) {
          ctx.globalAlpha = 0.6;
          box(sunX - between(10, 60), 566 + i * 10, between(30, 110), 4, 2, light.glow);
        }
      ctx.globalAlpha = 1;
    },
    sea() {
      const gradient = ctx.createLinearGradient(0, 470, 0, HEIGHT);
      gradient.addColorStop(0, shaded('#1f7fa8', 0.8));
      gradient.addColorStop(1, shaded('#6fd6cf', 0.8));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 470, WIDTH, 330);
      for (let i = 0; i < 90; i++) {
        const nearness = random(),
          y = 475 + nearness * 220;
        ctx.globalAlpha = 0.35;
        box(
          between(0, WIDTH),
          y,
          20 + nearness * 130,
          2 + nearness * 3,
          2,
          i % 3 && !layers.includes('sun') ? '#fff' : light.glow,
        );
      }
      ctx.globalAlpha = 1;
      if (!layers.includes('sand')) painters.sand();
    },
    sand() {
      ridge(745, 40, 0.6, shaded('#ffffff', 0.6));
      ridge(757, 40, 0.6, shaded('#f3dca6'), shaded('#dcb878'));
    },
    pines(count) {
      scattered(count, pine, 570, 740);
    },
    trees(count) {
      if (count === 1) tree(640, 760, 2.4);
      else scattered(count, tree, 590, 770);
    },
    people(count) {
      const scale = count > 3 ? 0.95 : 1.25,
        firstX = between(360, 800) - count * 36,
        y = 745;
      for (let i = 0; i < count; i++)
        human(
          firstX + i * 78 * scale,
          y + between(-10, 14),
          scale * between(0.86, 1.06),
          [palette.accent, palette.secondAccent, '#3f6fa8', '#e9e3d4', '#3f8f7a'][(i + seed) % 5],
        );
    },
    rain() {
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < 260; i++) {
        const x = between(0, WIDTH),
          y = between(-20, HEIGHT),
          length = between(18, 46);
        line('#eaf4f6', 1.8, [x, y], [x - length * 0.2, y + length]);
      }
      ctx.globalAlpha = 1;
    },
    city() {
      for (let row = 0; row < 2; row++)
        for (let x = -20; x < WIDTH;) {
          const width = between(50, 110),
            height = between(110, 300) * (1 - row * 0.3),
            color = shaded(mixColors('#7d86a3', row ? '#38405e' : light.skyLow, 0.4), 1.1);
          box(x, 640 - height, width, height + 10, 2, color);
          for (let windowX = 10; windowX < width - 14; windowX += 19)
            for (let windowY = 14; windowY < height - 10; windowY += 24)
              if (random() < 0.45)
                box(x + windowX, 640 - height + windowY, 9, 12, 1, light.shadeAmount > 0.3 ? '#ffd98a' : '#dcebf2');
          x += width + 3;
        }
      ctx.fillStyle = mixColors(shaded('#6f7488'), '#1c2030', 0.2);
      ctx.fillRect(0, 640, WIDTH, 160);
    },
    boat() {
      const x = between(420, 780),
        y = 675;
      ctx.globalAlpha = 0.25;
      blob(x, y + 18, 130, 12, '#10202c');
      ctx.globalAlpha = 1;
      poly(shaded('#7a4630'), [x - 120, y - 22], [x + 120, y - 26], [x + 86, y + 18], [x - 88, y + 18]);
      line(shaded('#f0e2c6'), 7, [x - 120, y - 22], [x + 120, y - 26]);
      if ((month > 5 && month < 8) || month === 4) {
        line(shaded('#5c4033'), 6, [x, y - 24], [x, y - 235]);
        poly(shaded('#fff7e6'), [x + 8, y - 230], [x + 104, y - 50], [x + 8, y - 44]);
        poly(shaded(palette.accent), [x - 8, y - 215], [x - 76, y - 52], [x - 8, y - 46]);
      } else human(x - 20, y + 2, 0.9, palette.accent);
    },
    flowers() {
      stalks((x, y, scale, nearness) => {
        y += 40;
        line(shaded('#3d7a35'), 3 * scale, [x, y + 30 * scale], [x, y]);
        const color = shaded([palette.accent, palette.secondAccent, '#ffffff', '#7a8fe0'][Math.floor(random() * 4)]);
        for (let petal = 0; petal < 5; petal++)
          blob(x + Math.cos(petal * 1.26) * 8 * scale, y + Math.sin(petal * 1.26) * 6 * scale, 6 * scale, 5 * scale, color);
        blob(x, y, 4 * scale, 0, shaded('#f2b632'));
      }, 520);
    },
    wheat() {
      stalks((x, y, scale) => {
        const lean = between(-9, 9) * scale;
        line(shaded('#c9962f'), 3 * scale, [x, y + 90 * scale], [x + lean, y]);
        blob(
          x + lean,
          y - 10 * scale,
          5 * scale,
          17 * scale,
          shaded(mixColors('#e9b84a', '#fff0b0', random() * 0.5)),
          lean * 0.02,
        );
      }, 1300);
    },
    bird(count) {
      const x = between(300, 700),
        y = between(110, 230);
      for (let i = 0; i < count; i++) {
        const rank = Math.ceil(i / 2),
          side = i % 2 ? 1 : -1,
          birdX = x + side * rank * 48 + between(-8, 8),
          birdY = y + rank * 24 + between(-7, 7),
          size = between(12, 18);
        ctx.strokeStyle = shaded('#27303d', 0.5);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(birdX - size, birdY - size * 0.4);
        ctx.quadraticCurveTo(birdX - size * 0.4, birdY - size * 0.7, birdX, birdY);
        ctx.quadraticCurveTo(birdX + size * 0.4, birdY - size * 0.7, birdX + size, birdY - size * 0.4);
        ctx.stroke();
      }
    },
    palms(count) {
      scattered(
        count,
        (x, y, scale) => {
          scale *= 1.35;
          const lean = between(-60, 60) * scale,
            topX = x + lean,
            topY = y - 260 * scale;
          ctx.strokeStyle = shaded('#8a6547');
          ctx.lineWidth = 15 * scale;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + lean * 0.1, y - 150 * scale, topX, topY);
          ctx.stroke();
          for (let i = 0; i < 9; i++) {
            const angle = -Math.PI * (i / 8) * 1.3 + 0.47,
              tipX = topX + Math.cos(angle) * 125 * scale,
              tipY = topY + Math.sin(angle) * 80 * scale + 38 * scale;
            ctx.fillStyle = shaded(mixColors(palette.leaves, '#c4e06a', (i % 3) * 0.13));
            ctx.beginPath();
            ctx.moveTo(topX, topY);
            ctx.quadraticCurveTo(
              topX + Math.cos(angle) * 70 * scale,
              topY + Math.sin(angle) * 95 * scale - 14 * scale,
              tipX,
              tipY,
            );
            ctx.quadraticCurveTo(
              topX + Math.cos(angle) * 50 * scale,
              topY + Math.sin(angle) * 50 * scale + 12 * scale,
              topX,
              topY,
            );
            ctx.fill();
          }
        },
        660,
        780,
      );
    },
    fire() {
      const x = 610,
        y = 740;
      glow(x, y - 30, 420, '#ff7a24', 0.8);
      line('#4a2d1f', 18, [x - 58, y], [x + 52, y - 20]);
      line('#5a3824', 18, [x + 58, y], [x - 52, y - 20]);
      for (const [width, height, color] of [
        [46, 160, '#f2551d'],
        [32, 120, '#ff9a2e'],
        [17, 72, '#ffe58a'],
      ]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x - width, y - 14);
        ctx.quadraticCurveTo(x - width * 1.2, y - height * 0.5, x + 4, y - height);
        ctx.quadraticCurveTo(x + width * 1.4, y - height * 0.4, x + width, y - 14);
        ctx.fill();
      }
      for (let i = 0; i < 30; i++) blob(x + between(-120, 120), y - between(120, 440), between(1, 4), 0, '#ffb04a');
    },
    fireflies() {
      for (let i = 0; i < 80; i++) {
        const x = between(0, WIDTH),
          y = between(330, 780),
          size = between(8, 34);
        glow(x, y, size, '#d8ff5a', 0.8);
        blob(x, y, size * 0.11, 0, '#fbffd0');
      }
    },
    umbrella() {
      const x = 610,
        y = 770;
      human(x, y, 1.9, '#e9b63a');
      line('#2b2c3c', 7, [x + 46, y - 110], [x + 30, y - 330]);
      ctx.fillStyle = palette.accent;
      ctx.beginPath();
      ctx.arc(x + 28, y - 262, 175, Math.PI, TAU);
      for (let i = 0; i < 5; i++) ctx.quadraticCurveTo(x + 203 - i * 70 - 35, y - 292, x + 203 - (i + 1) * 70, y - 262);
      ctx.fill();
      for (const rib of [-62, 0, 62]) {
        ctx.strokeStyle = 'rgba(80,0,10,.25)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 28, y - 437);
        ctx.quadraticCurveTo(x + 28 + rib * 1.3, y - 390, x + 28 + rib * 1.25, y - 272);
        ctx.stroke();
      }
    },
    kite() {
      const x = 720,
        y = 200;
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y + 80);
      ctx.quadraticCurveTo(640, 480, 560, 660);
      ctx.stroke();
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.4);
      ctx.scale(1.25, 1.25);
      poly(palette.accent, [0, -100], [70, -10], [0, -10]);
      poly(palette.secondAccent, [0, -100], [-70, -10], [0, -10]);
      poly('#ffffff', [70, -10], [0, 95], [0, -10]);
      poly('#3f8fd0', [-70, -10], [0, 95], [0, -10]);
      for (let i = 1; i < 6; i++)
        poly(
          [palette.accent, palette.secondAccent][i % 2],
          [Math.sin(i) * 14 - 14, 95 + i * 26],
          [Math.sin(i) * 14 + 14, 105 + i * 26],
          [Math.sin(i) * 14 + 14, 93 + i * 26],
          [Math.sin(i) * 14 - 14, 107 + i * 26],
        );
      ctx.restore();
    },
    table() {
      const gradient = ctx.createLinearGradient(0, 0, 0, 560);
      gradient.addColorStop(0, shaded(mixColors(palette.farHills, '#fff3e0', 0.4), 0.7));
      gradient.addColorStop(1, shaded(mixColors(palette.secondAccent, '#fff3e0', 0.6), 0.7));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, WIDTH, 560);
      for (let i = 0; i < 26; i++) {
        ctx.globalAlpha = between(0.08, 0.3);
        blob(between(0, WIDTH), between(20, 480), between(24, 84), 0, i % 2 ? '#fff' : palette.secondAccent);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = shaded('#9a6540', 0.6);
      ctx.fillRect(0, 560, WIDTH, 240);
      for (let i = 0; i < 7; i++) line('rgba(50,24,10,.22)', 3, [0, 566 + i * i * 6], [WIDTH, 566 + i * i * 6]);
    },
    window(view) {
      painters.table();
      ctx.fillStyle = shaded('#e9dcc4', 0.5);
      ctx.fillRect(180, 40, 840, 520);
      ctx.save();
      ctx.beginPath();
      ctx.rect(206, 66, 788, 470);
      ctx.clip();
      const gradient = ctx.createLinearGradient(0, 60, 0, 540);
      gradient.addColorStop(0, light.skyTop);
      gradient.addColorStop(1, light.skyLow);
      ctx.fillStyle = gradient;
      ctx.fillRect(200, 60, 800, 480);
      if (view === 'city') {
        ctx.translate(0, -90);
        painters.city();
      } else {
        ridge(450, 80, 1, shaded(palette.farHills));
        ctx.save();
        ctx.translate(0, -230);
        view === 'palms' ? painters.palms(4) : painters.pines(7);
        ctx.restore();
        if (view === 'rain') painters.rain();
      }
      ctx.restore();
      box(592, 60, 16, 480, 0, shaded('#e9dcc4', 0.5));
      box(200, 292, 800, 13, 0, shaded('#e9dcc4', 0.5));
      box(150, 546, 900, 26, 3, shaded('#f2e8d4', 0.5));
    },
    mug() {
      const x = layers.includes('cake') || layers.some((layer) => /silog|bibingka|turon|inasal|lugaw/.test(layer)) ? 330 : 600,
        y = 735;
      ctx.globalAlpha = 0.3;
      blob(x, y + 2, 130, 18, '#2a140a');
      ctx.globalAlpha = 1;
      ctx.strokeStyle = shaded(palette.accent, 0.4);
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(x + 90, y - 88, 42, -1.5, 1.5);
      ctx.stroke();
      box(x - 90, y - 170, 180, 172, 28, shaded(palette.accent, 0.4));
      blob(x, y - 166, 90, 24, mixColors(shaded(palette.accent, 0.4), '#ffffff', 0.3));
      blob(x, y - 163, 77, 18, '#4a2a1a');
      for (const steamX of [-34, 4, 38]) {
        ctx.strokeStyle = 'rgba(255,255,255,.4)';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(x + steamX, y - 200);
        ctx.bezierCurveTo(x + steamX - 34, y - 250, x + steamX + 34, y - 290, x + steamX, y - 350);
        ctx.stroke();
      }
    },
    fireworks() {
      for (let i = 0; i < 6; i++) {
        const x = between(140, 1060),
          y = between(90, 340),
          size = between(80, 175),
          color = [palette.accent, palette.secondAccent, '#7fd0ff', '#ff8ad0', '#b6ff9a'][i % 5];
        glow(x, y, size * 1.3, color, 0.5);
        for (let spark = 0; spark < 30; spark++) {
          const angle = (spark / 30) * TAU,
            length = size * between(0.7, 1);
          line(
            color,
            3,
            [x + Math.cos(angle) * length * 0.3, y + Math.sin(angle) * length * 0.3],
            [x + Math.cos(angle) * length, y + Math.sin(angle) * length + length * 0.12],
          );
          blob(x + Math.cos(angle) * length, y + Math.sin(angle) * length + length * 0.12, 4, 0, '#fff');
        }
      }
    },
  };
  for (const layer of layers) {
    const [name, option] = layer.split(':');
    painters[name](isNaN(option) ? option : +option);
  }
  // photographic finish: vignette and grain
  const vignette = ctx.createRadialGradient(600, 380, 380, 600, 400, 800);
  vignette.addColorStop(0, 'rgba(20,10,30,0)');
  vignette.addColorStop(1, 'rgba(20,10,30,.36)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = i % 2 ? '#fff' : '#000';
    ctx.fillRect(random() * WIDTH, random() * HEIGHT, 3, 3);
  }
  ctx.globalAlpha = 1;
  return canvas;
}
