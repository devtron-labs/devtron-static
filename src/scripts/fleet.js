// One fleet of 1,924 containers. Every page is a formation of the same containers.
// Blank = not approved yet. Colour = approved. Coral = needs a person.
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t) => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  };
const rng = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

const BASE = '/';
export function makeFleet(T, canvas, tagBox, MARK) {
  const LN = 26,
    RW = 74,
    N = LN * RW,
    UX = 2.62,
    UY = 1.22,
    UZ = 1.36;
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }),
    phone = innerWidth < 861;
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(27, 1, 0.5, 900),
    sun = new T.DirectionalLight('#fff6ea', 3),
    hemi = new T.HemisphereLight('#ffffff', '#cfd6ea', 1.75);
  scene.background = new T.Color('#e6eaf3');
  scene.fog = new T.Fog('#e6eaf3', 100, 250);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 2048 : 4096);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target, hemi);
  const floor = new T.Mesh(new T.PlaneGeometry(1400, 1400), new T.ShadowMaterial({ color: '#2a1f86', opacity: 0.26 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // ---------- the container ----------
  const parts = [[2.45, 1.14, 1.18, 0, 0.6, 0]];
  for (let i = 0; i < 9; i++) for (const z of [-1, 1]) parts.push([0.11, 0.94, 0.05, -1.04 + i * 0.26, 0.6, z * 0.6]);
  for (const x of [-1.2, 1.2]) for (const z of [-0.56, 0.56]) parts.push([0.1, 1.2, 0.1, x, 0.6, z]);
  const pos = [],
    nor = [];
  for (const [w, h, d, x, y, z] of parts) {
    const b = new T.BoxGeometry(w, h, d).toNonIndexed();
    b.translate(x, y, z);
    pos.push(...b.attributes.position.array);
    nor.push(...b.attributes.normal.array);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  const mesh = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ roughness: 0.55 }), N);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const rnd = rng(5),
    ra = Float32Array.from({ length: N }, rnd),
    rb = Float32Array.from({ length: N }, rnd),
    col = (a) => a.map((c) => new T.Color(c));
  const DAY = {
    ground: '#e6eaf3',
    blank: new T.Color('#eef1f8'),
    hot: new T.Color('#ff5a36'),
    c: col(['#2f1f9c', '#2f1f9c', '#4a35e6', '#4a35e6', '#7f9dff', '#b9caff', '#160c5c']),
    hemi: 1.75,
    sun: 3,
  };
  const NIGHT = {
    ground: '#130b48',
    blank: new T.Color('#2c2178'),
    hot: new T.Color('#ff6a45'),
    c: col(['#5a47f0', '#5a47f0', '#4a35e6', '#7f9dff', '#b9caff', '#3524b8', '#7f9dff']),
    hemi: 1.15,
    sun: 2.3,
  };
  let pal = DAY;
  const tint = (i, k = 0) => pal.c[Math.floor(ra[i] * 6.99 + k) % 7];

  // ---------- the course: a live queue in 26 lanes ----------
  const GAP = 3.05,
    LW = 1.52,
    GS = 116,
    LEN = 214,
    S = new Float32Array(N),
    done = new Float32Array(N),
    hop = new Float32Array(N),
    jit = new Float32Array(LN),
    wave = new Float32Array(LN).fill(1),
    laneOpen = new Uint8Array(LN).fill(1),
    laneStop = new Float32Array(LN).fill(GS - 2.2);
  for (let l = 0; l < LN; l++) {
    jit[l] = 0.82 + rnd() * 0.36;
    const o = rnd() * GAP;
    for (let k = 0; k < RW; k++) {
      const i = l * RW + k;
      S[i] = LEN - k * GAP * 0.985 + o - 4;
      done[i] = S[i] > GS ? 1 : 0;
    }
  }
  const X = (q) => {
      const u = q / LEN;
      return 74 - 66 * u + Math.sin(u * 4.6 + 0.35) * 20;
    },
    Z = (q) => -152 + q * 0.93;
  const at = (q) => {
    const e = 0.5,
      dx = X(q + e) - X(q - e),
      dz = Z(q + e) - Z(q - e),
      k = Math.hypot(dx, dz);
    return [X(q), Z(q), dx / k, dz / k];
  };
  const slot = Array.from({ length: N }, (_, i) => i); // which container sits at which queue position
  function flow(dt) {
    for (let l = 0; l < LN; l++) {
      const b = l * RW,
        far = Math.abs(l - LN / 2) / LN;
      wave[l] += (laneOpen[l] - wave[l]) * (1 - Math.exp(-dt * (laneOpen[l] ? 3.4 - far * 3 : 9)));
      for (let k = 0; k < RW; k++) {
        const i = b + k;
        let lim = k ? S[i - 1] - GAP * 0.93 : 1e9;
        if (!done[i] && wave[l] < 0.5)
          lim = Math.min(lim, Math.max(laneStop[l], S[i] > laneStop[l] ? S[i] : laneStop[l]));
        const sp = 6.2 * jit[l] * (done[i] ? 1.12 : 1);
        S[i] = Math.max(S[i], Math.min(S[i] + sp * dt, lim));
        if (!done[i] && S[i] > GS - 0.8) {
          done[i] = 0.001;
          hop[i] = 1;
        }
        if (done[i] && done[i] < 1) done[i] = Math.min(1, done[i] + dt * 2.6);
        if (hop[i] > 0) hop[i] = Math.max(0, hop[i] - dt * 1.5);
      }
      if (S[b] > LEN + 16) {
        const last = S[b + RW - 1],
          s0 = slot[b];
        for (const a of [S, done, hop]) a.copyWithin(b, b + 1, b + RW);
        for (let k = b; k < b + RW - 1; k++) slot[k] = slot[k + 1];
        const e = b + RW - 1;
        slot[e] = s0;
        S[e] = Math.min(last - GAP, -14);
        done[e] = hop[e] = 0;
        teleport[s0] = 1;
      }
    }
    for (let q = 0; q < N; q++) where[slot[q]] = q;
  }
  const where = new Int32Array(N),
    teleport = new Uint8Array(N);
  for (let q = 0; q < N; q++) where[q] = q;
  const gate = new T.Group(),
    [gx, gz, gdx, gdz] = at(GS),
    wid = LN * LW + 2.4;
  gate.position.set(gx, 0, gz);
  gate.rotation.y = Math.atan2(-gdz, gdx);
  scene.add(gate);
  const post = new T.MeshStandardMaterial({ color: '#2f1f9c', roughness: 0.5 }),
    beamM = new T.MeshBasicMaterial({
      color: '#2f1f9c',
      transparent: true,
      opacity: 0.1,
      side: T.DoubleSide,
      depthWrite: false,
    });
  for (const [w, h, d, y, z] of [
    [1.5, 13, 1.5, 6.5, -wid / 2],
    [1.5, 13, 1.5, 6.5, wid / 2],
    [1.5, 1.6, wid + 1.5, 13, 0],
  ]) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), post);
    m.position.set(0, y, z);
    m.castShadow = true;
    gate.add(m);
  }
  const beam = new T.Mesh(new T.PlaneGeometry(wid - 1.4, 12.2), beamM);
  beam.rotation.y = Math.PI / 2;
  beam.position.y = 6.1;
  gate.add(beam);
  let gateUp = 1;

  // ---------- formations ----------
  // each writes into o for container i at time t: x y z, ry rz, s(cale), c(olour)
  const o = { x: 0, y: 0, z: 0, ry: 0, rz: 0, s: 1, c: null },
    tmp = new T.Color(),
    HIDE = () => {
      o.x = ra[N ? 0 : 0] - 0.5;
      o.y = -4;
      o.s = 0;
    };
  const cache = {},
    plan = (k, f) => (cache[k] ??= f());
  const pile = (list, n, cols, rows, x, z, seed, uneven = 0, tag = 0) => {
    const q = rng(seed),
      h = Array.from({ length: cols * rows }, () => 1 + q() * uneven),
      cell = [];
    for (let y = 0; cell.length < n && y < 60; y++)
      for (let c = 0; c < cols * rows && cell.length < n; c++)
        if (!uneven || y < h[c])
          cell.push([
            x + ((c % cols) - (cols - 1) / 2) * UX,
            y * UY,
            z + (Math.floor(c / cols) - (rows - 1) / 2) * UZ,
            tag,
            y,
          ]);
    list.push(...cell);
    return list;
  };
  const shuffle = (l, seed) => {
    const q = rng(seed);
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(q() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  const put = (p) => {
    if (!p) {
      o.x = 0;
      o.y = -5;
      o.z = 0;
      o.s = 0;
      o.c = pal.blank;
      return false;
    }
    o.x = p[0];
    o.y = p[1];
    o.z = p[2];
    return true;
  };
  const st = { focus: -1, cut: 0, fix: 0, pack: 0, fit: 30, fitV: 0, push: -99, held: 0 };
  const course = (i) => {
    const q = where[i],
      [x, z, dx, dz] = at(S[q]),
      l = Math.floor(q / RW),
      k = (l - (LN - 1) / 2) * LW;
    o.x = x - dz * k;
    o.y = Math.sin(hop[q] * Math.PI) * 1.5;
    o.z = z + dx * k;
    o.ry = Math.atan2(-dz, dx);
    o.c = tmp.copy(pal.blank).lerp(ra[i] > 0.9 ? pal.hot : tint(i), done[q]);
  };
  const COURSE = {
    live: 1,
    gate: 1,
    flow: 1,
    at: course,
    cam: { t: [4, 0, -26], span: 105, frac: 1, cx: 0, az: -0.217, el: 0.337, fov: 27 },
    n: { t: [6, 0, -14], span: 52, az: -0.2, el: 0.5, fov: 34 },
  };
  const F = {
    flow: {
      ...COURSE,
      enter() {
        hold(0);
      },
    },
    held: {
      ...COURSE,
      enter() {
        hold(1);
      },
    },
    close: {
      ...COURSE,
      enter() {
        hold(0);
      },
      cam: { t: [6, 0, -4], span: 104, frac: 1, cx: 0.13, az: -0.42, el: 0.3, fov: 27 },
      n: { t: [14, 0, -10], span: 56, az: -0.4, el: 0.42, fov: 32 },
    },
    front: {
      ...COURSE,
      enter() {
        hold(1);
      },
      cam: { t: [46, 2, -62], span: 80, frac: 0.56, cx: 0.24, az: -0.26, el: 0.42, fov: 27 },
      n: { t: [44, 0, -52], span: 60, az: -0.24, el: 0.46, fov: 30 },
    },
    control: {
      ...COURSE,
      enter() {
        lanes();
      },
      cam: { t: [22, 0, -38], span: 104, frac: 1, cx: 0.15, az: -0.28, el: 0.52, fov: 27 },
    },
    line: {
      live: 1,
      cam: { t: [0, 0, 0], span: 74, frac: 1, cx: 0, oy: -0.405, az: -0.14, el: 0.3, fov: 27 },
      at(i, t) {
        const l = i % 2,
          k = Math.floor(i / 2);
        if (k > 59) return put(null);
        const u = ((k * 3.2 + t * (l ? 3 : 3.7)) % 192) - 96;
        o.x = u;
        o.z = l * 1.9;
        o.c = tmp.copy(pal.blank).lerp(i % 23 ? tint(i) : pal.hot, smooth((u + 6) / 12));
      },
    },
    merge: {
      live: 1,
      cam: { t: [0, 0, 0], span: 92, az: -0.25, el: 0.55, fov: 27 },
      at(i, t) {
        const l = i % 20,
          k = Math.floor(i / 20),
          u = ((k * 3.1 + t * 4.2) % 300) / 300,
          side = l < 10 ? -1 : 1,
          m = smooth(u * 1.5 - 0.25),
          off = (l - 9.5) * 1.55;
        o.x = side * 34 * (1 - m) + off;
        o.z = -110 + u * 170;
        o.ry = Math.PI / 2 - side * (m > 0 && m < 1 ? 0.55 * Math.sin(m * Math.PI) : 0);
        o.c = tmp.copy(side < 0 ? pal.c[4] : pal.c[2]).lerp(tint(i), smooth(m * 2 - 1));
      },
    },
    pipeline: {
      live: 1,
      cam: { t: [2, 0, 0], span: 92, az: -0.36, el: 0.5, fov: 27 },
      tags: [
        ['Build', -30, 5, -15],
        ['Check', 0, 5, -15],
        ['Production', 32, 5, -15],
      ],
      at(i, t) {
        const l = i % 16,
          k = Math.floor(i / 16),
          sp = 3.4 + ((l * 7) % 5) * 0.35,
          u = ((k * 3.1 + rb[l] * 9 + t * sp) % 375) - 150;
        o.x = u;
        o.z = (l - 7.5) * 1.66;
        o.s = smooth((u + 48) / 8) * smooth((62 - u) / 10);
        const h = (d) => {
          const q = Math.abs(u - d);
          return q < 2.4 ? Math.cos((q / 2.4) * 1.57) * 1.3 : 0;
        };
        o.y = h(-15) + h(15) + h(-45);
        if (u < -15) o.c = pal.blank;
        else if (u < 15) o.c = pal.c[5];
        else o.c = tint(i);
        if (st.push > 0 && l === 8) {
          const x0 = -40 + (t - st.push) * sp;
          if (Math.abs(u - x0) < 1.6) {
            o.c = pal.hot;
            o.y += Math.max(0, 1 - (t - st.push) / 0.9) ** 2 * 18;
          }
        }
      },
    },
    clusters: {
      cam: { t: [2, 2, 0], span: 96, az: -0.32, el: 0.5, fov: 27 },
      tags: [
        ['@amazon-eks EKS', -36, 0, 11],
        ['@google-gke GKE', -11, 0, 11],
        ['@azure-aks AKS', 14, 0, 11],
        ['@kubernetes On-prem', 39, 0, 11],
      ],
      at(i) {
        const p = plan('clusters', () => {
          const l = [];
          [-36, -11, 14, 39].forEach((x, b) =>
            pile(l, b === 3 ? 330 : 500, 7, 10, x, 0, 11 + b * 7, b === 3 ? 8 : 14, b),
          );
          return shuffle(l, 4);
        })[i];
        if (put(p)) {
          const f = st.focus;
          o.c = f < 0 || p[3] === f ? tint(i) : pal.blank;
          if (p[3] < f) o.s = 0;
        }
      },
    },
    cost: {
      cam: { t: [0, 4, 0], span: 62, az: -0.42, el: 0.42, fov: 27 },
      at(i) {
        const p = plan('cost', () => shuffle(pile([], 1500, 15, 15, 0, 0, 31, 13), 8))[i];
        if (put(p)) {
          const idle = rb[i] < 0.3 && p[4] > 1;
          o.c = idle ? pal.hot : tint(i);
          if (idle) {
            const k = smooth(st.cutV * 1.7 - ra[i] * 0.7);
            o.y += k * 26;
            o.s = 1 - k;
          }
        }
      },
    },
    incident: {
      live: 1,
      n: { t: [2, 0, 0], span: 84, az: -0.35, el: 0.5, fov: 27 },
      cam: { t: [2, 0, 0], span: 112, az: -0.35, el: 0.44, fov: 27 },
      at(i, t) {
        const c = i % 37,
          w = Math.floor(i / 37),
          x = (c - 18) * 3.15,
          z = (w - 25.5) * 1.78,
          d = Math.hypot(x - 6.3, z + 2.7),
          a = 1 - st.fixV,
          y = Math.sin(d * 0.42 - t * 3.4) * Math.exp(-d * 0.035) * 2.1 * a;
        o.x = x;
        o.y = Math.max(-1.3, y);
        o.z = z;
        const me = c === 20 && w === 24;
        o.c = me
          ? tmp.copy(pal.hot).lerp(pal.c[2], st.fixV)
          : tmp.copy(tint(i)).lerp(pal.hot, clamp(y * 0.42) * Math.exp(-d * 0.05) * a);
        if (me) o.y += 3.4 * a + Math.sin(st.fixV * Math.PI) * 7;
      },
    },
    gpu: {
      cam: { t: [0, 4, 0], span: 92, az: -0.3, el: 0.36, fov: 27 },
      at(i) {
        const g = Math.floor(i / 60);
        if (g > 31) return put(null);
        const j = i % 60,
          G = [0, 0, 0, 3, 3, 1, 3, 3, 0, 0, 3, 3, 2, 2, 3, 0, 1, 3, 0, 0, 3, 3, 1, 3, 2, 3, 0, 3, 1, 0, 3, 0],
          order = plan('gpu', () => {
            const a = G.map((_, k) => k);
            const s = [...a].sort((p, q) => G[p] - G[q] || p - q);
            return a.map((k) => s.indexOf(k));
          }),
          k = mix(g, order[g], smooth(st.packV)),
          node = Math.floor(k / 8 + 1e-6),
          busy = G[g] < 3,
          lv = Math.floor(j / 6);
        const xx = (q) => (q % 8) * 1,
          pos = (q) => {
            const n = Math.floor(q / 8),
              m = q - n * 8;
            return [((n % 4) - 1.5) * 24 + ((m % 4) - 1.5) * 5.6, (Math.floor(m / 4) - 0.5) * 6.4];
          },
          A = pos(g),
          B = pos(order[g]),
          e = smooth(st.packV);
        o.x = mix(A[0], B[0], e) + ((j % 2) - 0.5) * UX;
        o.z = mix(A[1], B[1], e) + ((Math.floor(j / 2) % 3) - 1) * UZ;
        o.y = lv * UY + Math.sin(e * Math.PI) * ((g % 5) + 2) * 1.6;
        o.s = busy || lv < 1 ? 1 : 0;
        o.c = busy ? [pal.c[0], pal.c[4], pal.hot][G[g]] : pal.blank;
      },
    },
    platform: {
      left: 1,
      cam: { t: [4, 5, 0], span: 66, az: -0.42, el: 0.32, fov: 27 },
      n: { t: [9, 5, 0], span: 72, az: -0.42, el: 0.34, fov: 27 },
      tags: [
        ['Clusters', 23, 1.4, 11.6],
        ['Applications', 19, 3.8, 9.5],
        ['Security', 15.2, 6.3, 7.5],
        ['Cost', 11.2, 8.7, 5.4],
        ['GPUs', 7.2, 11.2, 3.4],
        ['Atlas', 3.4, 13.8, 2],
      ],
      at(i) {
        const p = plan('platform', () => {
          const l = [];
          [
            [17, 17],
            [14, 14],
            [11, 11],
            [8, 8],
            [5, 5],
            [2, 3],
          ].forEach(([a, b], k) => {
            for (let y = 0; y < 2; y++)
              for (let x = 0; x < a; x++)
                for (let z = 0; z < b; z++)
                  if (y || x === 0 || z === 0 || x === a - 1 || z === b - 1 || k > 3)
                    l.push([(x - (a - 1) / 2) * UX, (k * 2 + y) * UY, (z - (b - 1) / 2) * UZ, k]);
          });
          return shuffle(l, 6);
        })[i];
        if (put(p)) o.c = p[3] === 5 ? pal.hot : [pal.c[5], pal.c[4], pal.c[2], pal.c[0], pal.c[6]][p[3]];
      },
    },
    piles: {
      bays: 1,
      cam: { t: [0, 5, 0], span: 81, az: 0, el: 0.24, fov: 27 },
      at(i) {
        if (i < 440) {
          if (innerWidth < 861 && i > 119) return put(null);
          o.x = -27 + ((i % 4) - 1.5) * UX;
          o.z = 2.5 - Math.floor(i / 4) * 1.62;
          o.c = tint(i);
          return;
        }
        if (i === 440) {
          o.x = o.z = 0;
          o.c = pal.hot;
          return;
        }
        const p = plan('piles', () => pile([], 150, 4, 5, 27, 0, 1))[i - 441];
        if (put(p)) {
          const e = smooth(st.fitV - (i - 441));
          o.s = e;
          o.y += (1 - e) * 7;
          o.c = tint(i);
        }
      },
    },
    wheel: {
      live: 1,
      cam: { t: [0, 8, 0], span: 92, az: -0.3, el: 0.42, fov: 27 },
      at(i, t) {
        if (i < 9) {
          o.x = ((i % 3) - 1) * UX;
          o.y = 0;
          o.z = (Math.floor(i / 3) - 1) * UZ;
          o.c = pal.hot;
          return;
        }
        const R = 14 + ra[i] ** 0.7 * 30,
          a = rb[i] * 6.283 + (t * 5.4) / R,
          w = Math.sin(a * 2 + t * 0.25 + R * 0.12) * (R - 10) * 0.2;
        o.x = Math.cos(a) * R;
        o.z = Math.sin(a) * R * 0.92;
        o.y = 6 + w + (((i * 37) % 11) / 11 - 0.5) * (3 + R * 0.1);
        o.ry = -a + Math.PI / 2;
        o.rz = Math.cos(a * 2 + t * 0.25) * 0.16;
        o.c = tint(i);
      },
    },
    mark: {
      cam: { t: [0, 0, 0], span: 96, az: -0.24, el: 0.92, fov: 27 },
      at(i) {
        const n = MARK.length,
          lv = Math.floor(i / n),
          p = MARK[i % n];
        if (lv > 2) return put(null);
        o.x = p[0] * UX;
        o.z = p[1] * UZ;
        o.y = lv * UY;
        o.c = pal.c[[0, 2, 0][Math.floor(rb[i] * 3)]];
      },
    },
    pair: {
      cam: { t: [0, 3, 0], span: 78, az: -0.32, el: 0.36, fov: 27 },
      at(i) {
        const p = plan('pair', () => {
          const l = [];
          pile(l, 800, 8, 14, -18, 0, 3, 0, 0);
          pile(l, 800, 8, 14, 18, 0, 3, 0, 1);
          return l;
        })[i];
        if (put(p)) o.c = p[3] ? tint(i) : pal.blank;
      },
    },
    onTop: {
      cam: { t: [0, 4, 0], span: 62, az: -0.36, el: 0.36, fov: 27 },
      at(i) {
        const p = plan('onTop', () => {
          const l = pile([], 900, 15, 15, 0, 0, 3);
          return l.concat(pile([], 480, 9, 9, 0, 0, 3).map((q) => [q[0], q[1] + 5.1, q[2], 1]));
        })[i];
        if (put(p)) {
          const u = p[3] === 1;
          o.c = u ? tint(i) : pal.blank;
        }
      },
    },
    sort: {
      live: 1,
      cam: { t: [2, 2, 0], span: 92, az: -0.3, el: 0.46, fov: 27 },
      at(i, t) {
        const p = plan('sort', () => {
          const q = rng(17),
            l = pile([], 1500, 12, 17, 24, 0, 1);
          return l.map((g, k) => {
            const a = q() * 6.283,
              d = q() ** 0.6 * 17,
              hgt = q() * Math.max(0.2, 1 - d / 19) * 9;
            return {
              g,
              k: k / 1500,
              h: [-26 + Math.cos(a) * d * 1.15, hgt, Math.sin(a) * d],
              ry: q() * 6.3,
              rz: (q() - 0.5) * 1.1,
            };
          });
        })[i];
        if (!p) return put(null);
        const cyc = (t * 0.035) % 1.5,
          e = reduce ? (p.k < 0.5 ? 1 : 0) : smooth((cyc - p.k * 0.95) * 22 * 0.5);
        o.x = mix(p.h[0], p.g[0], e);
        o.y = mix(p.h[1], p.g[1], e) + Math.sin(e * Math.PI) * 11;
        o.z = mix(p.h[2], p.g[2], e);
        o.ry = p.ry * (1 - e);
        o.rz = p.rz * (1 - e);
        o.c = tmp.copy(pal.blank).lerp(tint(i), e);
      },
    },
    islands: {
      cam: { t: [0, 1, 0], span: 104, az: -0.34, el: 0.56, fov: 27 },
      at(i) {
        const p = plan('islands', () => {
          const l = [],
            q = rng(41);
          for (let b = 0; b < 24; b++)
            pile(
              l,
              26 + Math.floor(q() * 50),
              3,
              5,
              ((b % 6) - 2.5) * 17 + (Math.floor(b / 6) % 2 ? 7 : 0),
              (Math.floor(b / 6) - 1.5) * 19,
              b + 3,
              6,
              b,
            );
          return l;
        })[i];
        if (put(p)) o.c = p[4] === 0 ? pal.blank : pal.c[(p[3] * 5) % 7];
      },
    },
    hub: {
      live: 1,
      tags: [
        'github',
        'gitlab',
        'jenkins',
        'docker',
        'argo-cd',
        'helm',
        'trivy',
        'snyk',
        'prometheus',
        'grafana',
        'slack',
        'microsoft-teams',
      ].map((t, s) => ['@' + t, Math.cos((s / 12) * 6.283 + 0.13) * 43, 1, Math.sin((s / 12) * 6.283 + 0.13) * 43]),
      cam: { t: [0, 1, 0], span: 90, az: -0.2, el: 0.62, fov: 27 },
      at(i, t) {
        if (i < 200) {
          const p = plan('hub', () => pile([], 200, 5, 9, 0, 0, 1))[i];
          put(p);
          o.c = tint(i);
          return;
        }
        const s = i % 12,
          lane = Math.floor(i / 12) % 2,
          k = Math.floor(i / 24),
          a = (s / 12) * 6.283 + 0.13,
          R = 10 + ((((k * 3.2 - t * 3.6) % 74) + 74) % 74);
        if (k * 3.2 > 74) return put(null);
        o.x = Math.cos(a) * R - Math.sin(a) * (lane - 0.5) * 1.6;
        o.z = Math.sin(a) * R + Math.cos(a) * (lane - 0.5) * 1.6;
        o.ry = -a;
        o.s = smooth((44 - R) / 9);
        o.c = tmp.copy(tint(i)).lerp(pal.blank, smooth((R - 20) / 14));
      },
    },
    levels: {
      cam: { t: [0, 4, 0], span: 90, az: -0.3, el: 0.36, fov: 27 },
      n: { t: [0, 4, 0], span: 104, az: -0.3, el: 0.4, fov: 27 },
      tags: [
        ['Explain', -33, 6, 0],
        ['Suggest', -11, 8.6, 0],
        ['With approval', 11, 12.4, 0],
        ['Within limits', 33, 17.4, 0],
      ],
      at(i) {
        const p = plan('levels', () => {
          const l = [];
          [2, 4, 7, 11].forEach((h, k) => pile(l, h * 56, 7, 8, (k - 1.5) * 22, 0, 1, 0, k));
          return l;
        })[i];
        if (put(p)) o.c = [pal.blank, pal.c[5], pal.c[4], null][p[3]] || tint(i);
      },
    },
    years: {
      cam: { t: [2, 6, 0], span: 92, az: -0.3, el: 0.34, fov: 27 },
      n: { t: [0, 6, 0], span: 108, az: -0.3, el: 0.38, fov: 27 },
      tags: [1, 2, 4, 7, 11].map((h, k) => [String(2021 + k), (k - 2) * 18, h * 1.4 + 3.4, 0]),
      at(i) {
        const p = plan('years', () => {
          const l = [];
          [1, 2, 4, 7, 11].forEach((h, k) => pile(l, h * 48, 6, 8, (k - 2) * 18, 0, 1, 0, k));
          return l;
        })[i];
        if (put(p)) o.c = p[3] === 4 ? tint(i) : [pal.c[5], pal.c[5], pal.c[4], pal.c[4]][p[3]];
      },
    },
    shelf: {
      cam: { t: [0, 8, 0], span: 62, az: -0.5, el: 0.3, fov: 27 },
      n: { t: [0, 8, 0], span: 70, az: -0.5, el: 0.34, fov: 27 },
      at(i) {
        const p = plan('shelf', () => {
          const l = [];
          [15, 12, 17, 13].forEach((h, k) => pile(l, h * 27, 3, 9, (k - 1.5) * 13, 0, 1, 0, k));
          return l;
        })[i];
        if (put(p)) o.c = [pal.c[4], null, pal.c[5], null][p[3]] || tint(i);
      },
    },
    minutes: {
      cam: { t: [2, 0, 0], span: 66, az: -0.24, el: 0.62, fov: 27 },
      tags: [
        ['Before: up to 120 minutes', -14, 1.4, 8.4],
        ['Now: 15 minutes', 20, 1.4, 8.4],
      ],
      at(i) {
        const p = plan('minutes', () => {
          const l = [];
          pile(l, 120, 10, 12, -14, -1, 1, 0, 0);
          pile(l, 15, 3, 5, 20, 3.8, 1, 0, 1);
          return l;
        })[i];
        if (put(p)) o.c = p[3] ? tint(i) : pal.blank;
      },
    },
  };
  // The same four clusters, named for a team that runs only on Amazon.
  F.eks = {
    ...F.clusters,
    tags: ['Development', 'Staging', 'Production', 'Production, EU'].map((name, k) => [
      `@amazon-eks ${name}`,
      [-36, -11, 14, 39][k],
      0,
      11,
    ]),
  };
  function hold(v) {
    st.held = v;
    laneOpen.fill(v ? 0 : 1);
    laneStop.fill(GS - 2.2);
  }
  let modes = [2, 2, 1, 1, 1];
  function lanes() {
    for (let l = 0; l < LN; l++) {
      const m = modes[Math.min(4, Math.floor(l / 5.2))];
      laneOpen[l] = m === 2 ? 1 : 0;
      laneStop[l] = m === 1 ? GS - 2.2 : GS - 40;
    }
  }
  Object.assign(st, { cutV: 0, fixV: 0, packV: 0, pushAt: 0 });

  // ---------- moving the fleet between formations ----------
  const A = new Float32Array(N * 9),
    C = new Float32Array(N * 9),
    m4 = new T.Matrix4(),
    qt = new T.Quaternion(),
    eu = new T.Euler(),
    v = new T.Vector3(),
    sc = new T.Vector3(),
    cc = new T.Color();
  let name = '',
    f = null,
    k = 1,
    clock = 0,
    W = 1,
    H = 1,
    dirty = 3,
    calm = 0,
    first = 1;
  const view = { cur: null, tgt: null };
  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener(
    'pointermove',
    (e) => {
      ptr.x = (e.clientX / innerWidth) * 2 - 1;
      ptr.y = (e.clientY / innerHeight) * 2 - 1;
    },
    { passive: true },
  );
  function frameFor(c0) {
    const wide = innerWidth > 860,
      c = !wide && f.n ? { ...c0, ...f.n } : c0,
      tan = Math.tan((c.fov * Math.PI) / 360),
      asp = W / H;
    let t = c.t,
      span = c.span,
      frac = wide ? (c.frac ?? 0.52) : 1.04,
      ox = wide ? -(c.cx ?? 0.24) : 0,
      oy = c.oy ?? 0;
    if (name === 'clusters' && st.focus >= 0) {
      t = [[-36, -11, 14, 39][st.focus], 4, 0];
      span = 40;
    }
    if (name === 'line') {
      frac = wide ? 1 : 1.9;
      oy = -(0.5 - 95 / H);
    }
    if (f.bays) {
      frac = 1;
      ox = 0;
      oy = 0.5 - bayY / H;
    }
    if (!wide && !f.bays && name !== 'line') {
      const band = Math.min(innerHeight * 0.46, 420);
      oy = -((H - band / 2) / H - 0.5);
    }
    if (wide && !f.bays && name !== 'line' && !c.frac && textR) {
      const free = W - textR - 40;
      frac = clamp((free / W) * 1.02, 0.34, 0.6);
      ox = -((textR + 20 + free / 2) / W - 0.5);
    }
    const d = span / frac / (2 * tan * asp);
    return [...t, d, c.az, c.el, c.fov, ox, oy];
  }
  let textR = 0,
    bayY = 0,
    tagEls = [];
  function setTags() {
    tagBox.replaceChildren(
      ...(tagEls = (f.tags || []).map(([t, ...p]) => {
        const e = document.createElement('span');
        if (t[0] === '@') {
          const [s, ...l] = t.slice(1).split(' '),
            m = new Image(24, 24);
          m.src = `${BASE}tools/${s}.webp`;
          m.alt = '';
          e.append(m, l.join(' '));
          if (!l.length) e.className = 'ic';
        } else e.textContent = t;
        e.p = new T.Vector3(...p);
        return e;
      })),
    );
  }
  function go(n, night) {
    const p2 = night ? NIGHT : DAY,
      themed = p2 !== pal;
    if (n === name && !themed) return;
    pal = p2;
    if (!first) {
      A.set(C);
      k = 0;
    }
    f = F[n];
    name = n;
    if (reduce) k = 1;
    st.focus = -1;
    st.cut = st.fix = st.pack = 0;
    st.push = -99;
    f.enter?.();
    setTags();
    dirty = 3;
    calm = 0;
  }
  const near = (a, b) => Math.abs(a - b) < 1e-3;
  function frame(dt) {
    if (!f) return;
    clock += dt;
    const spd = reduce ? 1e3 : 1;
    if (f.flow || k < 1) flow(reduce ? 0 : dt);
    for (const [a, b, s] of [
      ['cutV', 'cut', 0.7],
      ['fixV', 'fix', 0.42],
      ['packV', 'pack', 0.7],
      ['fitV', 'fit', 85],
    ])
      if (st[a] !== st[b]) {
        st[a] = clamp(st[b], st[a] - dt * s * spd, st[a] + dt * s * spd);
        dirty = 2;
      }
    if (k < 1) {
      k = Math.min(1, k + (dt / 2.1) * spd);
      dirty = 2;
    }
    if ((f.live && !reduce) || dirty > 0 || first) {
      const move = k < 1;
      for (let i = 0; i < N; i++) {
        o.y = o.ry = o.rz = 0;
        o.s = 1;
        o.c = pal.blank;
        f.at(i, clock);
        const b = i * 9;
        let x = o.x,
          y = o.y,
          z = o.z,
          ry = o.ry,
          rz = o.rz,
          s = o.s,
          R = o.c.r,
          G = o.c.g,
          B = o.c.b;
        if (move) {
          const e = smooth(k * 1.75 - ra[i] * 0.75),
            lift = Math.sin(e * Math.PI) * (6 + rb[i] * 15);
          if (A[b + 5] < 0.02 && e < 1) {
            A[b] = x;
            A[b + 1] = -3;
            A[b + 2] = z;
          }
          const tx = s < 0.02 ? A[b] : x,
            tz = s < 0.02 ? A[b + 2] : z;
          x = mix(A[b], tx, e);
          y = mix(A[b + 1], y, e) + lift * Math.min(1, Math.max(s, A[b + 5]));
          z = mix(A[b + 2], tz, e);
          let dr = ry - A[b + 3];
          dr -= Math.round(dr / Math.PI) * Math.PI;
          ry = A[b + 3] + dr * e + 0;
          rz = mix(A[b + 4], rz, e) + Math.sin(e * Math.PI) * (rb[i] - 0.5) * 1.1;
          s = mix(A[b + 5], s, e);
          R = mix(A[b + 6], R, e);
          G = mix(A[b + 7], G, e);
          B = mix(A[b + 8], B, e);
        }
        C[b] = x;
        C[b + 1] = y;
        C[b + 2] = z;
        C[b + 3] = ry;
        C[b + 4] = rz;
        C[b + 5] = s;
        C[b + 6] = R;
        C[b + 7] = G;
        C[b + 8] = B;
        m4.compose(v.set(x, y, z), qt.setFromEuler(eu.set(0, ry, rz)), sc.setScalar(Math.max(s, 0.0001)));
        mesh.setMatrixAt(i, m4);
        mesh.setColorAt(i, cc.setRGB(R, G, B));
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.instanceColor.needsUpdate = true;
      dirty--;
      calm = 0;
    }
    // camera eases to wherever this formation is best seen from
    const want = frameFor(f.cam);
    view.cur ??= [...want];
    let still = true;
    const e = first || reduce ? 1 : 1 - Math.exp(-dt * 2.3);
    view.cur = view.cur.map((a, i) => {
      if (!near(a, want[i])) still = false;
      return a + (want[i] - a) * e;
    });
    ptr.sx += (ptr.x - ptr.sx) * 0.04;
    ptr.sy += (ptr.y - ptr.sy) * 0.04;
    if (!near(ptr.sx, ptr.x)) still = false;
    const g2 = f.gate ? 1 : 0;
    if (!near(gateUp, g2)) {
      gateUp += (g2 - gateUp) * (first || reduce ? 1 : 1 - Math.exp(-dt * 3));
      still = false;
    }
    gate.position.y = (gateUp - 1) * 16;
    gate.visible = gateUp > 0.02;
    const bg = scene.background,
      gc = tmp.set(pal.ground);
    if (Math.abs(bg.r - gc.r) + Math.abs(bg.b - gc.b) > 0.001) {
      bg.lerp(gc, first || reduce ? 1 : 1 - Math.exp(-dt * 3.2));
      still = false;
    }
    scene.fog.color.copy(bg);
    floor.material.opacity = pal === NIGHT ? 0.5 : 0.24;
    floor.material.color.set(pal === NIGHT ? '#05021c' : '#2a1f86');
    hemi.intensity += (pal.hemi - hemi.intensity) * 0.08;
    sun.intensity += (pal.sun - sun.intensity) * 0.08;
    hemi.groundColor.copy(bg);
    beamM.color.set(st.held && f.flow ? '#ff3b2f' : '#4a35e6');
    beamM.opacity += ((st.held && f.flow ? 0.26 : 0.1) - beamM.opacity) * 0.1;
    calm = still ? calm + 1 : 0;
    if (calm > 4) return;
    first = 0;
    const [tx, ty, tz, d, az0, el0, fov, ox, oy] = view.cur,
      az = az0 + (reduce ? 0 : ptr.sx * 0.045),
      el = el0 - (reduce ? 0 : ptr.sy * 0.025);
    cam.fov = fov;
    cam.aspect = W / H;
    cam.position.set(tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, tz + Math.cos(az) * Math.cos(el) * d);
    cam.lookAt(tx, ty, tz);
    cam.near = d * 0.02;
    cam.far = d * 6;
    cam.setViewOffset(W, H, ox * W, oy * H, W, H);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    scene.fog.near = d * 0.98;
    scene.fog.far = d * 2.05;
    const rad = d * 0.74,
      sh = sun.shadow.camera;
    if (Math.abs(sh.right - rad) > rad * 0.03) {
      sh.left = sh.bottom = -rad;
      sh.right = sh.top = rad;
      sh.near = 1;
      sh.far = rad * 5;
      sh.updateProjectionMatrix();
    }
    sun.target.position.set(tx, 0, tz);
    sun.position.set(tx - rad * 0.6, rad * 0.95, tz + rad * 0.4);
    r.render(scene, cam);
    if (tagEls.length) {
      const op = smooth((k - 0.72) * 4);
      const left = innerWidth > 860 ? textR + 16 : 10,
        put2 = [];
      for (const t of tagEls) {
        v.copy(t.p).project(cam);
        const w = t.offsetWidth,
          hh = t.offsetHeight;
        let x = ((v.x + 1) / 2) * W - (f.left ? 0 : w / 2),
          y = ((1 - v.y) / 2) * H - hh / 2;
        x = Math.min(Math.max(x, left), W - w - 10);
        for (const q of put2)
          if (x < q[0] + q[2] + 4 && x + w + 4 > q[0] && Math.abs(y - q[1]) < hh + 3) y = q[1] - hh - 3;
        put2.push([x, y, w]);
        t.style.transform = `translate(${x}px,${y}px)`;
        t.style.opacity = name === 'clusters' && st.focus >= 0 && tagEls.indexOf(t) !== st.focus ? 0 : op;
      }
    }
  }
  return {
    go,
    frame,
    get name() {
      return name;
    },
    wake() {
      calm = 0;
      dirty = Math.max(dirty, 1);
    },
    size(w, h, tr = 0) {
      if (tr !== textR) {
        textR = tr;
        calm = 0;
      }
      if (w === W && h === H) return;
      W = w;
      H = h;
      r.setPixelRatio(Math.min(devicePixelRatio || 1, w > 860 ? 1.6 : 2));
      r.setSize(w, h, false);
      calm = 0;
    },
    bays(y) {
      if (y !== bayY) {
        bayY = y;
        calm = 0;
      }
    },
    hold(v2) {
      hold(v2);
    },
    gate(share, seed) {
      st.held = share > 0.99 ? 1 : 0;
      for (let l = 0; l < LN; l++) {
        laneOpen[l] = ((l * 7 + seed) % LN) / LN < share ? 0 : 1;
        laneStop[l] = GS - 2.2;
      }
    },
    held: () => st.held,
    focus(n) {
      st.focus = n;
      dirty = 2;
      calm = 0;
    },
    set(a, b) {
      st[a] = b;
      dirty = 2;
      calm = 0;
    },
    get: (a) => st[a],
    push() {
      st.push = clock;
    },
    modes(m) {
      modes = m;
      if (name === 'control') lanes();
    },
  };
}
