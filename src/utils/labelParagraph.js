// Find the densest paragraph by stroke density, ignoring broad background gradients.
function locate(g, w, h) {
  const rows = new Float32Array(h),
    edge = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let i = y * w; i < (y + 1) * w - 1; i++) {
    edge[i] = Math.min(50, Math.abs(g[i] - g[i + 1]));
    rows[y] += edge[i] / w;
  }
  const mean = (a, start, end) => {
    let t = 0;
    for (let i = start; i < end; i++) t += a[i];
    return t / (end - start);
  };
  function band(a, size, threshold) {
    const smooth = a.map((_, i) => mean(a, Math.max(0, i - size), Math.min(a.length, i + size)));
    const peak = smooth.reduce((max, v) => Math.max(max, v), 0);
    let best = 0,
      left = 0,
      right = 0;
    for (let i = 0; i < a.length; i++) {
      if (smooth[i] < peak * threshold) continue;
      let start = i;
      while (i < a.length && smooth[i] >= peak * threshold) i++;
      if (i - start > best) {
        best = i - start;
        left = start;
        right = i;
      }
    }
    return [left, right, peak];
  }
  const r = Math.max(8, Math.round(Math.min(w, h) / 48));
  const [top, bottom, peak] = band(rows, r, .58);
  const cols = new Float32Array(w);
  const lo = Math.max(0, top - r),
    hi = Math.min(bottom, top + 10 * r);
  for (let y = lo; y < hi; y++) for (let x = 0; x < w; x++) cols[x] += edge[y * w + x] / (hi - lo);
  const [left, right, colPeak] = band(cols, Math.floor(r / 2), .52);
  const mid = Math.floor((left + right) / 2),
    width = right - left;
  if (peak < 4 || colPeak < 5 || width < w * .29 || bottom - top < r * 3) return null;
  const strip = (x, range) => {
    const v = new Float32Array(h);
    for (let y = 0; y < h; y++) v[y] = mean(edge, y * w + Math.max(0, x - range), y * w + Math.min(w, x + range));
    return v;
  };
  const center = strip(mid, Math.floor(width / 10));
  // Infer average line spacing from the repetition of strokes and blank rows.
  let pitch = 0,
    quality = 0;
  const last = Math.min(bottom, top + 12 * r);
  for (let lag = 12; lag <= Math.min(90, (last - top) / 3); lag++) {
    let xx = 0,
      yy = 0,
      xy = 0;
    for (let i = top; i < last - lag; i++) {
      const x = center[i] - colPeak,
        y = center[i + lag] - colPeak;
      xx += x * x;
      yy += y * y;
      xy += x * y;
    }
    const score = xy / Math.sqrt(xx * yy);
    if (score > quality) {
      pitch = lag;
      quality = score;
    }
  }
  if (!pitch || quality < .28) return null;
  const start = Math.max(0, top - 2 * pitch);
  let first = start;
  while (first < last && center[first] < colPeak * .72) first++;
  const lines = Math.min(14, Math.ceil((bottom - first) / pitch));
  if (lines < 4) return null;
  // Track the gaps between lines in short strips to follow a curved package.
  const step = Math.max(6, Math.round(pitch * .48)),
    range = Math.round(pitch * .76);
  const points = [];
  function follow(x, previous, velocity) {
    const s = strip(x, range);
    return previous.map((p, i) => {
      let expected = p + velocity[i],
        best = Infinity,
        pos = expected;
      for (let j = Math.max(2, Math.round(expected - .32 * pitch)); j <= Math.min(h - 3, expected + .32 * pitch); j++) {
        const cost = mean(s, j - 1, j + 2) / colPeak + 6 * ((expected - j) / pitch) ** 2;
        if (cost < best) {
          pos = j;
          best = cost;
        }
      }
      return pos;
    });
  }
  const zeros = Array(lines + 1).fill(0);
  const base = follow(mid, zeros.map((_, i) => first - pitch * .16 + pitch * i), zeros);
  for (let sign of [-1, 1]) {
    let prev = base,
      vel = zeros;
    for (let x = mid + sign * step; x >= left - step && x <= right + step; x += sign * step) {
      const curr = follow(x, prev, vel);
      vel = curr.map((v, i) => .65 * vel[i] + .35 * (v - prev[i]));
      points.push({
        x,
        lines: curr
      });
      prev = curr;
    }
  }
  points.push({
    x: mid,
    lines: base
  });
  points.sort((a, b) => a.x - b.x);
  return {
    points,
    pitch,
    left: Math.max(0, left - step),
    right: Math.min(w - 1, right + step),
    lines
  };
}
function flatten(g, w, h, region, stretch, invert) {
  const {
    points,
    pitch,
    left,
    right,
    lines
  } = region;
  const lh = 48,
    scale = lh / pitch,
    columns = Math.min(2600, Math.round((right - left) * scale * stretch)),
    rows = lh * lines;
  // Stretch contrast locally so glare on one side does not erase the opposite side.
  const out = new Uint8ClampedArray(columns * rows).fill(255);
  let index = 0;
  for (let u = 0; u < columns; u++) {
    const x = left + u * (right - left) / columns;
    while (index < points.length - 2 && points[index + 1].x < x) index++;
    const a = points[index],
      b = points[index + 1],
      f = (x - a.x) / (b.x - a.x);
    const line = a.lines.map((v, i) => v + (b.lines[i] - v) * f);
    line[0] = line[1] - pitch;
    if (line.some((point, i) => i > 0 && (point - line[i - 1] < pitch * .45 || point - line[i - 1] > pitch * 1.65))) return null;
    const ix = Math.floor(x),
      fx = x - ix;
    for (let j = 0; j < lines; j++) {
      const histogram = new Uint16Array(256);
      let count = 0;
      for (let y = Math.max(0, Math.round(line[j] - pitch / 2)); y < Math.min(h, line[j + 1] + pitch / 2); y++) {
        for (let k = Math.max(0, ix - pitch); k < Math.min(w, ix + pitch); k++) {
          histogram[g[y * w + k]]++;
          count++;
        }
      }
      let min = 0,
        max = 255;
      for (let i = 0; i < count * .065;) i += histogram[min++];
      for (let i = 0; i < count * .065;) i += histogram[max--];
      for (let v = 0; v < lh; v++) {
        const y = line[j] + (line[j + 1] - line[j]) * v / lh;
        if (y < 0 || y >= h - 1) continue;
        const iy = Math.floor(y),
          fy = y - iy,
          t = iy * w + ix;
        const value = (g[t] * (1 - fx) + g[t + 1] * fx) * (1 - fy) + (g[t + w] * (1 - fx) + g[t + w + 1] * fx) * fy;
        out[(j * lh + v) * columns + u] = 255 * ((invert ? max - value : value - min) / Math.max(16, max - min) * 1.4 - .2);
      }
    }
  }
  return {
    out,
    columns,
    rows
  };
}
export function prepareParagraph(g, w, h) {
  if (w < 160 || h < 100) return null;
  const region = locate(g, w, h);
  if (!region) return null;
  const {
    points,
    left,
    right,
    lines
  } = region;
  const center = points[Math.floor(points.length / 2)].lines;
  // Compare stroke directions to widen condensed print. The median is generally
  // the paper/packaging colour, even when this is white ink on a dark wrapper.
  const hist = new Uint32Array(256);
  let dx = 0,
    dy = 0,
    count = 0;
  for (let y = Math.max(0, center[0]); y < Math.min(h - 1, center[lines]); y++) {
    for (let i = y * w + left; i < y * w + right; i++) {
      dx += Math.abs(g[i + 1] - g[i]);
      dy += Math.abs(g[i + w] - g[i]);
      hist[g[i]]++;
      count++;
    }
  }
  if (!dy || !count) return null; // Uniform background or no usable rows.
  const percentile = t => {
    let n = 0;
    for (let i = 0; i < 256; i++) {
      n += hist[i];
      if (n >= count * t) return i;
    }
    return 255;
  };
  const invert = 2 * percentile(.5) < percentile(.08) + percentile(.92);
  return flatten(g, w, h, region, Math.max(1, Math.min(2, dx / dy)), invert);
}
