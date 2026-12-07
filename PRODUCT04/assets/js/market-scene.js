/* ===== 2030 동묘시장 배경 : 골동품 가판대 + 거리 + 상가 + 걸어다니는 사람 실루엣 =====
   단위 m. 가판대 윗면 높이 = G, 길바닥 = F (가판대 높이 74cm)
   좌표 : x = 거리 방향(좌우), z = -쪽이 손님 · 길 건너편, +쪽이 상인(카메라) 뒤 상가 */
/* [size] 모델 데이터(base64) → ArrayBuffer. gzip으로 압축된 데이터면 브라우저 기본 기능으로 풀고, 아니면 그대로 씀 */
window.decodeModelB64 = async function (b64) {
  const raw = atob(b64), u8 = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
  if (u8[0] !== 0x1f || u8[1] !== 0x8b) return u8.buffer;
  return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
};
window.buildMarket = function (T, o) {
  const scene = o.scene, G = o.GROUND, F = G - 0.74;
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();   // 늘 같은 배치
  const pick = a => a[Math.floor(rnd() * a.length)];
  const std = (c, r = 0.8, m = 0, extra = {}) => new T.MeshStandardMaterial(Object.assign({color: c, roughness: r, metalness: m}, extra));
  const glow = (c, k = 2) => new T.MeshStandardMaterial({color: 0x000000, emissive: c, emissiveIntensity: k, roughness: 1});
  const add = (geo, mat, x, y, z, parent = scene, ry = 0, rx = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, p, ry) => add(new T.BoxGeometry(w, h, d), mat, x, y + h / 2, z, p, ry);
  const rbox = (w, h, d, r, mat, x, y, z, p, ry) => add(new o.RoundedBoxGeometry(w, h, d, 3, r), mat, x, y + h / 2, z, p, ry);
  const cyl = (rt, rb, h, mat, x, y, z, p, seg = 24) => add(new T.CylinderGeometry(rt, rb, h, seg), mat, x, y + h / 2, z, p);
  function ctex(w, h, draw, rep) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  const FONT = '"PretendardLocal","Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
  const updaters = [];

  // ---------- 하늘 · 안개 ----------
  const SKY = 0xdfe5e8;
  scene.background = new T.Color(SKY);
  scene.fog = new T.Fog(SKY, 6, 26);
  const fill = new T.DirectionalLight(0xfff4e6, 0.25); fill.position.set(4, 8, 3); scene.add(fill);

  // ---------- 길바닥 : 아스팔트 + 노란 선 + 바닥에 묻힌 LED 길잡이 ----------
  const asph = ctex(512, 512, (g, w, h) => {
    g.fillStyle = '#55585b'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 70 + rnd() * 40 | 0; g.fillStyle = `rgba(${v},${v},${v + 3},.55)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.strokeStyle = 'rgba(30,30,32,.35)'; g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 60; y += (rnd() - .5) * 60; g.lineTo(x, y); } g.stroke(); }
  }, [14, 4]);
  const street = add(new T.PlaneGeometry(44, 12), std(0xffffff, 0.92, 0, {map: asph}), 0, F, -1.6, scene, 0, -Math.PI / 2);
  street.receiveShadow = true;
  // 보도 (가판대가 놓인 쪽 · 건너편)
  const tile = ctex(256, 256, (g, w, h) => {
    g.fillStyle = '#a8a39a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8d887f'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * .06})`; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
  }, [22, 1.2]);
  const walkN = add(new T.PlaneGeometry(44, 2.4), std(0xffffff, 0.9, 0, {map: tile}), 0, F + 0.012, 0.75, scene, 0, -Math.PI / 2);
  const tileB = tile.clone(); tileB.needsUpdate = true; tileB.repeat.set(22, 0.6);
  add(new T.PlaneGeometry(44, 1.2), std(0xffffff, 0.9, 0, {map: tileB}), 0, F + 0.012, -3.75, scene, 0, -Math.PI / 2);
  walkN.receiveShadow = true;
  box(44, 0.012, 0.06, std(0xd8b23a, 0.7), 0, F, -0.47);                         // 노란 연석선
  box(44, 0.012, 0.06, std(0xd8b23a, 0.7), 0, F, -3.13);
  for (const z of [-0.95, -2.7]) box(44, 0.004, 0.025, glow(0x5fe6d2, 1.6), 0, F + 0.001, z);   // 바닥 LED 길잡이
  for (let x = -6; x <= 6; x += 0.7) box(0.35, 0.005, 1.3, std(0xd9b43c, 0.75), x - 9, F + 0.001, -1.8);   // 노란 횡단 표시

  // ---------- 상가 건물 : 1층 가게 + LED 간판 + 차양 + 타일 외벽 ----------
  const SIGNS = [['동묘 골동품', 'ANTIQUE · SINCE 1978', '#22336b'], ['한빛상사', '공구 · 생활용품', '#7c1f2b'], ['미래만물', 'AI 감정 · 중고거래', '#3b2a6b'],
    ['시간수리점', '시계 · 라디오 수리', '#14514a'], ['청춘구제', 'VINTAGE CLOTHING', '#6b2f12'], ['동묘상회', '그릇 · 냄비 도매', '#1f4f7a'],
    ['레트로 카메라', '필름 · 수동 렌즈', '#2b2b2b'], ['국제통상', '잡화 · 모자 · 가방', '#1d3b8f'], ['2030 레트로마켓', 'DONGMYO FUTURE MARKET', '#4a1d5e'],
    ['만물 낚시', '낚시용품 할인', '#7a1d4a'], ['동묘 음반사', 'LP · 카세트', '#123f5c'], ['빈티지 라디오', '진공관 · 전축', '#5c3a12']];
  let signI = 0;
  const signTex = ([name, sub, bg]) => ctex(1024, 192, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg); gr.addColorStop(1, '#0d0f14');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(140,255,236,.85)'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#ffffff'; g.font = `700 92px ${FONT}`; g.textBaseline = 'middle'; g.fillText(name, 44, 84, w - 330);
    g.fillStyle = 'rgba(210,255,246,.85)'; g.font = `500 34px ${FONT}`; g.fillText(sub, 46, 152, w - 330);
    g.textAlign = 'right'; g.fillStyle = 'rgba(120,255,230,.9)'; g.font = `600 30px ${FONT}`; g.fillText('● OPEN 24H', w - 44, 60); g.fillText('AI PAY', w - 44, 132);
  });
  const facadeTex = (base, win) => ctex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1;
    for (let y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(x + (y / 8 % 2) * 8, y); g.lineTo(x + (y / 8 % 2) * 8, y + 8); g.stroke(); }
    g.fillStyle = win; g.fillRect(40, 70, 70, 110); g.fillRect(146, 70, 70, 110);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(44, 74, 20, 100); g.fillRect(150, 74, 20, 100);
    g.strokeStyle = '#ddd'; g.lineWidth = 4; g.strokeRect(40, 70, 70, 110); g.strokeRect(146, 70, 70, 110);
  });
  const interiorTex = ctex(512, 256, (g, w, h) => {
    g.fillStyle = '#26282a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const c = pick(['#8a6a4a', '#b9b2a6', '#5f6a74', '#a33b2e', '#3f5d4a', '#d6cfc2', '#6b4e8a']);
      g.fillStyle = c; g.globalAlpha = .18 + rnd() * .22; g.fillRect(rnd() * w, 30 + rnd() * (h - 60), 6 + rnd() * 16, 6 + rnd() * 14); }
    g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 60; y < h; y += 64) g.fillRect(0, y, w, 4);
    g.globalAlpha = 1; g.fillStyle = 'rgba(255,240,210,.18)'; g.fillRect(0, 0, w, 18);
  });
  const awningTex = (a, b) => ctex(256, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 16, 0, 16, h); } }, [3, 1]);
  const AWN = [['#2f8f86', '#d9efe9'], ['#8a5a4d', '#c9a79a'], ['#3e7d5a', '#cfe7d6'], ['#2b5f9e', '#dbe7f5']];
  const BASE = ['#e8e1d3', '#d9d4cb', '#cfc6b6', '#e6e6e2', '#bfb6a6', '#dcd2c0'];
  function shopRow(zFace, dir) {             // dir : 가게 정면이 +z 쪽(1) 또는 -z 쪽(-1)
    let x = -20;
    while (x < 20) {
      const w = 2.6 + rnd() * 1.4, cx = x + w / 2, H2 = 2.8 + rnd() * 4.2, grp = new T.Group();
      grp.position.set(cx, F, zFace); grp.rotation.y = dir > 0 ? 0 : Math.PI; scene.add(grp);
      box(w, 2.8, 0.3, std(0x2a2b2d, 0.9), 0, 0, -0.15, grp);                                   // 1층 기둥 · 바닥
      add(new T.PlaneGeometry(w - 0.3, 2.6), std(0xffffff, 0.95, 0, {map: interiorTex, emissive: 0xffffff, emissiveMap: interiorTex, emissiveIntensity: 0.08}), 0, 1.3, 0.01, grp);
      const ft = facadeTex(pick(BASE), pick(['#3c5a78', '#2f4c66', '#4b6a83'])); ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(w / 1.6, H2 / 1.6);
      box(w, H2, 0.3, std(0xffffff, 0.85, 0, {map: ft}), 0, 3.55, -0.15, grp);
      const st = signTex(SIGNS[signI++ % SIGNS.length]);
      const sign = box(w - 0.12, 0.72, 0.14, [std(0x111111), std(0x111111), std(0x111111), std(0x111111),
        new T.MeshStandardMaterial({map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.85, roughness: 0.5}), std(0x111111)], 0, 2.82, 0.05, grp);
      box(w - 0.12, 0.02, 0.02, glow(0x7af5e0, 2.2), 0, 2.8, 0.13, grp);                          // 간판 아래 네온 선
      if (rnd() < 0.5) box(0.04, H2 - 0.4, 0.04, glow(pick([0x7af5e0, 0xff6fb5, 0x8fa8ff]), 1.8), w / 2 - 0.12, 3.75, 0.02, grp);   // 세로 LED 띠
      const [a, b] = pick(AWN), aw = add(new T.BoxGeometry(w - 0.1, 0.015, 1.3), std(0xffffff, 0.8, 0, {map: awningTex(a, b)}), 0, 2.55, 0.62, grp, 0, 0.32);
      x += w + 0.04;
    }
  }
  shopRow(-4.35, 1);        // 길 건너편 상가 (손님 뒤)
  shopRow(1.95, -1);        // 가판대 뒤 상가 (상인 뒤)

  // ---------- 파라솔 : 여러 색 우산 + 테두리 LED 링 ----------
  const umbTex = cols => ctex(512, 32, (g, w) => { cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / cols.length, 0, w / cols.length + 1, 32); }); });
  const UMB = [['#e33d3d', '#f2c94c', '#3d8fe3', '#ffffff', '#47b36b', '#f28c3d', '#9b59d0', '#ffffff'], ['#2f5fd0', '#ffffff', '#2f5fd0', '#ffffff', '#2f5fd0', '#ffffff', '#2f5fd0', '#ffffff'],
    ['#b9a9d6', '#b9a9d6', '#c9bce0', '#b9a9d6', '#b9a9d6', '#c9bce0', '#b9a9d6', '#c9bce0'], ['#e85f8a', '#f6c3d2', '#e85f8a', '#f6c3d2', '#e85f8a', '#f6c3d2', '#e85f8a', '#f6c3d2'], ['#6cc3b5', '#e9f6f3', '#6cc3b5', '#e9f6f3', '#6cc3b5', '#e9f6f3', '#6cc3b5', '#e9f6f3']];
  function parasol(x, z, h = 2.3, r = 1.15) {
    const g = new T.Group(); g.position.set(x, F, z); scene.add(g);
    cyl(0.018, 0.018, h, std(0xd9d9d9, 0.4, 0.6), 0, 0, 0, g, 10);
    add(new T.ConeGeometry(r, 0.38, 8, 1, true), std(0xffffff, 0.75, 0, {map: umbTex(pick(UMB)), side: T.DoubleSide}), 0, h - 0.05, 0, g);
    add(new T.TorusGeometry(r * 0.99, 0.008, 6, 48), glow(0x9ff7ea, 1.6), 0, h - 0.24, 0, g, 0, Math.PI / 2);
  }
  [[-3.35, 0.2], [3.3, 0.3], [-6.4, 0.4], [6.6, 0.2], [-10, 0.3], [10.2, 0.4], [-3.4, -3.5], [-0.4, -3.6], [3.0, -3.5], [6.6, -3.6], [-7.6, -3.5], [9.8, -3.5], [-12, -3.6]]
    .forEach(([x, z]) => parasol(x, z, 2.2 + rnd() * 0.3, 1.0 + rnd() * 0.3));

  // ---------- 이웃 가판대 ----------
  const steel = std(0xd2d4d6, 0.25, 0.9), enamel = [std(0xe0522f, 0.4, 0.2), std(0xc33b30, 0.4, 0.2), std(0x3e6fb0, 0.4, 0.2), std(0xe8e3d8, 0.4, 0.1)];
  function potStall(x0, z0, w, d) {       // 사진 1 : 냄비 · 솥이 빽빽한 낮은 매대
    box(w, 0.32, d, std(0x6b5a44, 0.9), x0, F, z0);
    for (let i = 0; i < 46; i++) {
      const r = 0.06 + rnd() * 0.12, h = 0.06 + rnd() * 0.16, x = x0 + (rnd() - .5) * (w - 0.2), z = z0 + (rnd() - .5) * (d - 0.2), m = rnd() < 0.72 ? steel : pick(enamel);
      if (i % 2) continue;   // [size] 냄비 절반만 놓음 (무작위 값은 그대로 써서 다른 매대 배치는 원래와 같음)
      cyl(r, r * 0.96, h, m, x, F + 0.32, z); cyl(r * 1.03, r * 1.03, 0.012, m, x, F + 0.32 + h, z);
      cyl(0.012, 0.012, 0.025, std(0x222222, 0.6), x, F + 0.332 + h, z, scene, 8);
    }
  }
  function applianceStall(x0, z0, w, d) {  // 사진 2 : 밥솥 · 주전자 · 전자레인지
    box(w, 0.7, d, std(0x3a3a3c, 0.8), x0, F, z0);
    for (let i = 0; i < 18; i++) {
      const x = x0 + (rnd() - .5) * (w - 0.25), z = z0 + (rnd() - .5) * (d - 0.25), k = rnd();
      if (k < 0.4) rbox(0.2, 0.18, 0.2, 0.05, std(0xa9a49b, 0.7), x, F + 0.7, z);
      else if (k < 0.75) cyl(0.07, 0.09, 0.2, rnd() < .5 ? steel : std(0xaaa69f, 0.6), x, F + 0.7, z);
      else rbox(0.34, 0.2, 0.26, 0.02, std(0xa5a19a, 0.7), x, F + 0.7, z);
    }
  }
  function clothRack(x0, z0, w) {           // 옷걸이 매대
    for (const sx of [-1, 1]) cyl(0.012, 0.012, 1.55, steel, x0 + sx * w / 2, F, z0, scene, 8);
    add(new T.CylinderGeometry(0.01, 0.01, w, 8), steel, x0, F + 1.55, z0, scene, 0, 0, Math.PI / 2);
    for (let i = 0; i < 12; i++) { const x = x0 - w / 2 + 0.1 + i * (w - 0.2) / 11;
      box(0.05, 0.75, 0.42, std(pick(['#b8382f', '#2f4f8a', '#d9c7a6', '#3d6b4a', '#222222', '#c97c3a', '#7a6a9a']), 0.95), x, F + 0.78, z0); }
  }
  potStall(-3.35, 0.0, 1.8, 0.9); applianceStall(3.3, 0.05, 1.6, 0.8); potStall(-6.4, 0.1, 1.6, 0.8); clothRack(6.6, 0.2, 1.5);
  clothRack(-3.3, -3.45, 1.6); applianceStall(-0.4, -3.5, 1.6, 0.7); potStall(3.0, -3.45, 1.7, 0.75); clothRack(6.7, -3.5, 1.5); potStall(-7.6, -3.45, 1.5, 0.7);

  // ---------- 우리 가판대 (사진 3 : 골동품 · 잡화 노점) — 양옆으로 늘려 3.3m ----------
  const TX0 = -1.6, TX1 = 1.7, TZ0 = -0.34, TZ1 = 0.28, chrome = std(0xc8cacc, 0.3, 0.85);
  const topM = std(0x6e6a64, 0.7, 0.2);
  box(-0.5 - TX0, 0.04, TZ1 - TZ0, topM, (TX0 - 0.5) / 2, G - 0.04, (TZ0 + TZ1) / 2);          // 왼쪽 상판 (가운데 상판은 체험 화면에 있음)
  box(TX1 - 0.6, 0.04, TZ1 - TZ0, topM, (TX1 + 0.6) / 2, G - 0.04, (TZ0 + TZ1) / 2);           // 오른쪽 상판
  for (const x of [TX0 + 0.03, -0.5, 0.6, TX1 - 0.03]) for (const z of [TZ0 + 0.03, TZ1 - 0.03]) box(0.025, 0.74 - 0.04, 0.025, chrome, x, F, z);
  box(TX1 - TX0 - 0.06, 0.015, TZ1 - TZ0 - 0.06, std(0x4a4d50, 0.7, 0.4), (TX0 + TX1) / 2, F + 0.22, (TZ0 + TZ1) / 2);   // 아래 선반
  box(TX1 - TX0, 0.006, 0.006, glow(0xffd9a6, 2.2), (TX0 + TX1) / 2, G - 0.03, TZ0 - 0.003);   // 손님 쪽 모서리 LED
  for (const x of [TX0 - 0.003, TX1 + 0.003]) box(0.006, 0.006, TZ1 - TZ0, glow(0xffd9a6, 2.2), x, G - 0.03, (TZ0 + TZ1) / 2);

  const dialTex2 = ctex(256, 256, (g) => { g.fillStyle = '#f3ead8'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.translate(128, 128); g.fillStyle = '#2b2118';
    for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.fillRect(-3, -118, 6, 20); g.restore(); }
    g.lineWidth = 8; g.strokeStyle = '#2b2118'; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, -60); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, 10); g.stroke(); });
  // ----- 골동품 : 실제 골동품 생김새를 따라 하나하나 모델링 -----
  const lathe = (pts, mat, seg = 48) => new T.Mesh(new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg), mat);
  const grp = (x, z, ry = 0, y = G) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g; };
  const shade = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  const woodTex = (base = '#6b4326', dark = '#45270f') => ctex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${dark === '#45270f' ? '40,20,6' : '20,10,4'},${0.15 + rnd() * 0.25})`; g.lineWidth = 1 + rnd() * 2.5;
      g.beginPath(); const y0 = rnd() * h; g.moveTo(0, y0); for (let x = 0; x <= w; x += 16) g.lineTo(x, y0 + Math.sin(x / 40 + i) * 5 + (rnd() - .5) * 2); g.stroke(); } });
  const WOOD = std(0xffffff, 0.55, 0, {map: woodTex()}), WOOD2 = std(0xffffff, 0.6, 0, {map: woodTex('#8a5a32')});
  const brass = std(0xa98544, 0.42, 0.85), brassOld = std(0x9c7a3c, 0.45, 0.9), bakelite = std(0x121212, 0.25, 0.1);
  // 1) 달항아리 (조선 백자)
  function moonJar(x, z, h) { const g = grp(x, z), k = h / 0.4;
    const jar = lathe([[0, 0], [0.075, 0], [0.08, 0.01], [0.13, 0.06], [0.175, 0.14], [0.19, 0.2], [0.175, 0.27], [0.13, 0.33], [0.09, 0.365], [0.085, 0.385], [0.095, 0.4], [0.085, 0.4]].map(([r, y]) => [r * k, y * k]),
      std(0xf2ede1, 0.28, 0, {map: ctex(256, 256, (c, w, hh) => { c.fillStyle = '#f2ede1'; c.fillRect(0, 0, w, hh); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(190,170,130,${rnd() * 0.12})`; c.beginPath(); c.arc(rnd() * w, rnd() * hh, 1 + rnd() * 6, 0, 7); c.fill(); } })}));
    jar.scale.set(1, 1, 0.97); g.add(jar); return shade(g); }
  // 2) 청자 상감 운학문 매병 (구름 · 학 무늬)
  function celadon(x, z, h) { const g = grp(x, z), k = h / 0.4;
    const tex = ctex(512, 256, (c, w, hh) => { c.fillStyle = '#8fb5a2'; c.fillRect(0, 0, w, hh);
      c.strokeStyle = 'rgba(60,90,75,.25)'; c.lineWidth = 1; for (let i = 0; i < 120; i++) { c.beginPath(); let px = rnd() * w, py = rnd() * hh; c.moveTo(px, py); for (let s2 = 0; s2 < 4; s2++) { px += (rnd() - .5) * 30; py += (rnd() - .5) * 30; c.lineTo(px, py); } c.stroke(); }
      for (let i = 0; i < 12; i++) { const cx = (i + 0.5) * w / 12 + (rnd() - .5) * 16, cy = 70 + (i % 3) * 50;
        c.strokeStyle = 'rgba(250,248,240,.9)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx - 14, cy - 7); c.quadraticCurveTo(cx - 6, cy - 2, cx, cy); c.quadraticCurveTo(cx + 6, cy - 2, cx + 14, cy - 7); c.stroke();
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 3, cy + 9); c.stroke();
        c.strokeStyle = 'rgba(250,248,240,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(cx + 30, cy + 20, 5, Math.PI, 0); c.arc(cx + 40, cy + 20, 5, Math.PI, 0); c.arc(cx + 50, cy + 20, 5, Math.PI, 0); c.stroke(); }
      c.fillStyle = '#7da592'; c.fillRect(0, 0, w, 14); c.fillRect(0, hh - 18, w, 18); });
    g.add(lathe([[0, 0], [0.065, 0], [0.07, 0.015], [0.085, 0.08], [0.11, 0.18], [0.145, 0.28], [0.15, 0.33], [0.13, 0.36], [0.06, 0.375], [0.035, 0.38], [0.035, 0.395], [0.05, 0.4], [0.03, 0.405]].map(([r, y]) => [r * k, y * k]),
      std(0xffffff, 0.18, 0, {map: tex}))); return shade(g); }
  // 3) 놋쇠 촛대 + 초
  function candlestick(x, z, h) { const g = grp(x, z), k = h / 0.3;
    g.add(lathe([[0, 0], [0.07, 0], [0.072, 0.008], [0.06, 0.02], [0.025, 0.035], [0.015, 0.06], [0.022, 0.08], [0.013, 0.1], [0.012, 0.2], [0.02, 0.215], [0.012, 0.23], [0.05, 0.24], [0.052, 0.25], [0.02, 0.252], [0.02, 0.27]].map(([r, y]) => [r * k, y * k]), brass));
    const c = new T.Mesh(new T.CylinderGeometry(0.014 * k, 0.015 * k, 0.07 * k, 20), std(0xf3ecd9, 0.6)); c.position.y = 0.285 * k; g.add(c);
    const f = new T.Mesh(new T.ConeGeometry(0.006 * k, 0.02 * k, 12), glow(0xffb45a, 3)); f.position.y = 0.33 * k; g.add(f); return shade(g); }
  // 4) 축음기 (나팔 · 턴테이블 · 톤암 · 크랭크)
  function gramophone(x, z, ry, s = 1) { const g = grp(x, z, ry); g.scale.setScalar(s);
    const bx = new T.Mesh(new o.RoundedBoxGeometry(0.3, 0.13, 0.3, 3, 0.012), WOOD); bx.position.y = 0.065; g.add(bx);
    const trim = new T.Mesh(new T.BoxGeometry(0.31, 0.012, 0.31), std(0x2a1a0c, 0.5)); trim.position.y = 0.006; g.add(trim);
    const plat = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.01, 48), std(0x3a2a1a, 0.7)); plat.position.y = 0.135; g.add(plat);
    const rec = new T.Mesh(new T.CylinderGeometry(0.115, 0.115, 0.004, 64), [std(0x111111, 0.3), std(0xffffff, 0.35, 0, {map: ctex(256, 256, (c, w, h) => { c.fillStyle = '#0d0d0d'; c.fillRect(0, 0, w, h);
      for (let r = 40; r < 126; r += 2.5) { c.strokeStyle = `rgba(80,80,80,${0.2 + rnd() * 0.3})`; c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); }
      c.fillStyle = '#a3251f'; c.beginPath(); c.arc(128, 128, 36, 0, 7); c.fill(); c.fillStyle = '#f0d9a0'; c.font = `600 14px ${FONT}`; c.textAlign = 'center'; c.fillText('VICTOR', 128, 124); c.fillText('1930', 128, 142); })}), std(0x111111, 0.3)]);
    rec.position.y = 0.142; g.add(rec); updaters.push(dt => { rec.rotation.y -= dt * 3.5; });
    const crank = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0.15, 0.07, 0), new T.Vector3(0.2, 0.07, 0), new T.Vector3(0.2, 0.03, 0.03), new T.Vector3(0.23, 0.03, 0.03)]), 12, 0.005, 8), brass); g.add(crank);
    // 나팔 : 받침대에서 위로 휘어 올라가 앞으로 활짝 벌어짐
    const neck = new T.CatmullRomCurve3([new T.Vector3(0.11, 0.13, -0.1), new T.Vector3(0.11, 0.24, -0.11), new T.Vector3(0.08, 0.33, -0.06), new T.Vector3(0.03, 0.37, 0.02)]);
    g.add(new T.Mesh(new T.TubeGeometry(neck, 30, 0.011, 10), brass));
    const horn = lathe(Array.from({length: 24}, (_, i) => { const t = i / 23; return [0.012 + 0.2 * Math.pow(t, 2.6), t * 0.32]; }), std(0xa8843e, 0.45, 0.85, {side: T.DoubleSide}), 12);
    horn.position.set(0.03, 0.37, 0.02); horn.rotation.set(Math.PI / 2 - 0.35, 0, -0.25); g.add(horn);
    const arm = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0.11, 0.15, -0.1), new T.Vector3(0.09, 0.165, -0.02), new T.Vector3(0.05, 0.16, 0.04)]), 16, 0.006, 8), brass); g.add(arm);
    const head = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.012, 20), brass); head.position.set(0.05, 0.152, 0.045); g.add(head);
    return shade(g); }
  // 5) 다이얼 전화기 (베이클라이트)
  function rotaryPhone(x, z, ry, s = 1) { const g = grp(x, z, ry); g.scale.setScalar(s);
    const prof = new T.Shape(); prof.moveTo(-0.11, 0); prof.lineTo(0.11, 0); prof.lineTo(0.085, 0.07); prof.quadraticCurveTo(0, 0.1, -0.085, 0.07); prof.lineTo(-0.11, 0);
    const bodyG = new T.ExtrudeGeometry(prof, {depth: 0.17, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 4}); bodyG.translate(0, 0, -0.085);
    g.add(new T.Mesh(bodyG, bakelite));
    const dial = new T.Mesh(new T.CircleGeometry(0.052, 48), std(0xbdb8ae, 0.5, 0, {map: ctex(256, 256, (c) => { c.fillStyle = '#f3efe4'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 22px ${FONT}`;
      for (let i = 0; i < 10; i++) { const a = -Math.PI * 0.35 + i * Math.PI * 0.14; const px = 128 + Math.cos(a) * 86, py = 128 + Math.sin(a) * 86;
        c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(px, py, 20, 0, 7); c.fill(); c.fillStyle = '#f3efe4'; c.fillText(String((i + 1) % 10), px, py); }
      c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(128, 128, 40, 0, 7); c.fill(); })}));
    dial.position.set(0, 0.075, 0.105); dial.rotation.x = -0.55; g.add(dial);
    const stop = new T.Mesh(new T.BoxGeometry(0.006, 0.006, 0.02), brass); stop.position.set(0.045, 0.06, 0.13); g.add(stop);
    for (const sx of [-1, 1]) { const prong = new T.Mesh(new T.CylinderGeometry(0.008, 0.01, 0.035, 12), bakelite); prong.position.set(sx * 0.075, 0.11, -0.01); g.add(prong); }
    const hc = new T.CatmullRomCurve3([new T.Vector3(-0.1, 0.13, -0.01), new T.Vector3(-0.05, 0.145, -0.01), new T.Vector3(0.05, 0.145, -0.01), new T.Vector3(0.1, 0.13, -0.01)]);
    g.add(new T.Mesh(new T.TubeGeometry(hc, 24, 0.012, 10), bakelite));
    for (const sx of [-1, 1]) { const cup = lathe([[0, 0], [0.03, 0], [0.033, 0.01], [0.02, 0.035], [0.012, 0.04]], bakelite, 24); cup.position.set(sx * 0.105, 0.105, -0.01); g.add(cup); }
    const coil = []; for (let i = 0; i <= 160; i++) { const t = i / 160; coil.push(new T.Vector3(-0.12 - t * 0.04 + Math.cos(t * 60) * 0.007, 0.012 + Math.sin(t * 60) * 0.007, -0.02 + t * 0.12)); }
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(coil), 300, 0.0022, 6), bakelite));
    return shade(g); }
  // 6) 성당형 진공관 라디오 (아치형 나무 몸체 · 천 그릴 · 다이얼 · 손잡이)
  function cathedralRadio(x, z, ry, s = 1) { const g = grp(x, z, ry); g.scale.setScalar(s);
    const sh = new T.Shape(); sh.moveTo(-0.13, 0); sh.lineTo(0.13, 0); sh.lineTo(0.13, 0.17); sh.absarc(0, 0.17, 0.13, 0, Math.PI, false); sh.lineTo(-0.13, 0);
    const bodyG = new T.ExtrudeGeometry(sh, {depth: 0.12, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 32}); bodyG.translate(0, 0, -0.06);
    g.add(new T.Mesh(bodyG, WOOD2));
    const gs = new T.Shape(); gs.moveTo(-0.09, 0.1); gs.lineTo(0.09, 0.1); gs.lineTo(0.09, 0.18); gs.absarc(0, 0.18, 0.09, 0, Math.PI, false); gs.lineTo(-0.09, 0.1);
    const grille = new T.Mesh(new T.ShapeGeometry(gs, 32), std(0xffffff, 0.95, 0, {map: ctex(128, 128, (c, w, h) => { c.fillStyle = '#c9b68f'; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(90,70,40,.35)'; for (let i = 0; i < w; i += 3) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } })}));
    grille.position.z = 0.069; g.add(grille);
    for (let i = -2; i <= 2; i++) { const bar = new T.Mesh(new T.BoxGeometry(0.006, 0.17, 0.006), WOOD); bar.position.set(i * 0.035, 0.19 - Math.abs(i) * 0.012, 0.072); g.add(bar); }
    const win = new T.Mesh(new T.CircleGeometry(0.025, 32, 0, Math.PI), std(0xf2e2b8, 0.4, 0, {emissive: 0xffc870, emissiveIntensity: 0.6})); win.position.set(0, 0.045, 0.069); g.add(win);
    for (const kx of [-0.08, 0.08, 0]) { const kn = new T.Mesh(new T.CylinderGeometry(0.014, 0.016, 0.014, 20), std(0x2a1a0d, 0.4)); kn.rotation.x = Math.PI / 2; kn.position.set(kx, kx === 0 ? 0.02 : 0.04, 0.075); g.add(kn); }
    return shade(g); }
  // 7) 쌍종 자명종
  function alarmClock(x, z, ry, col = 0xb3342a) { const g = grp(x, z, ry); const paint = std(col, 0.35, 0.4);
    const body = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.035, 40), paint); body.rotation.x = Math.PI / 2; body.position.y = 0.065; g.add(body);
    const face = new T.Mesh(new T.CircleGeometry(0.044, 40), std(0xffffff, 0.4, 0, {map: dialTex2})); face.position.set(0, 0.065, 0.018); g.add(face);
    const bez = new T.Mesh(new T.TorusGeometry(0.047, 0.004, 8, 40), brass); bez.position.set(0, 0.065, 0.018); g.add(bez);
    for (const sx of [-1, 1]) { const bell = new T.Mesh(new T.SphereGeometry(0.024, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), brass); bell.position.set(sx * 0.03, 0.118, -0.004); bell.rotation.z = -sx * 0.45; g.add(bell);
      const leg = new T.Mesh(new T.CylinderGeometry(0.004, 0.006, 0.028, 10), brass); leg.position.set(sx * 0.032, 0.014, 0); leg.rotation.z = sx * 0.35; g.add(leg); }
    const ham = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.05, 8), brass); ham.position.set(0, 0.115, 0.002); ham.rotation.z = Math.PI / 2; g.add(ham);
    const ring = new T.Mesh(new T.TorusGeometry(0.018, 0.0025, 8, 24, Math.PI), brass); ring.position.set(0, 0.105, -0.004); g.add(ring);
    return shade(g); }
  // 8) 놋그릇 (반상기) 포개 놓음
  function brassBowls(x, z) { const g = grp(x, z);
    [[0.08, 0.06, 0], [0.068, 0.052, 0.052], [0.056, 0.045, 0.096]].forEach(([r, h, y]) => { const b = lathe([[0, 0], [r * 0.55, 0], [r * 0.6, 0.006], [r * 0.85, h * 0.4], [r, h], [r * 0.96, h], [r * 0.82, h * 0.42], [0, 0.01]], brassOld, 40); b.position.y = y; g.add(b); });
    const lid = lathe([[0, 0.035], [0.012, 0.035], [0.012, 0.028], [0.05, 0.018], [0.06, 0.004], [0.057, 0]], brassOld, 40); lid.position.y = 0.135; g.add(lid);
    return shade(g); }
  // 9) 반닫이 (나무 궤 + 무쇠 · 놋 장석)
  function chest(x, z, ry, w = 0.34, h = 0.2, d = 0.2) { const g = grp(x, z, ry);
    const b = new T.Mesh(new o.RoundedBoxGeometry(w, h, d, 2, 0.006), WOOD); b.position.y = h / 2; g.add(b);
    const iron = std(0x2b2724, 0.6, 0.6);
    for (const sx of [-1, 1]) for (const sy of [0, 1]) { const c = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 0.004), iron); c.position.set(sx * (w / 2 - 0.025), 0.025 + sy * (h - 0.05), d / 2 + 0.002); g.add(c); }
    const plate = new T.Mesh(new T.CircleGeometry(0.035, 32), brass); plate.position.set(0, h * 0.62, d / 2 + 0.004); g.add(plate);
    const lock = new T.Mesh(new T.BoxGeometry(0.03, 0.04, 0.01), brass); lock.position.set(0, h * 0.62 - 0.01, d / 2 + 0.01); g.add(lock);
    const hl = new T.Mesh(new T.TorusGeometry(0.02, 0.003, 8, 20, Math.PI), iron); hl.position.set(0, h + 0.002, 0); hl.rotation.x = Math.PI / 2; g.add(hl);
    return shade(g); }
  // 10) LP 상자 (판 재킷)
  function lpCrate(x, y, z, ry) { const g = grp(x, z, ry, y);
    const cr = new T.Mesh(new T.BoxGeometry(0.34, 0.2, 0.34), WOOD2); cr.position.y = 0.1; g.add(cr);
    const inner = new T.Mesh(new T.BoxGeometry(0.31, 0.19, 0.31), std(0x2a1a0c, 0.8)); inner.position.y = 0.11; g.add(inner);
    const ART = [['#d94a2b', '#f1d36b'], ['#1f3d7a', '#e7e1d3'], ['#2c2c2c', '#e85f8a'], ['#3d6b4a', '#f2efe6'], ['#7a2b5f', '#f0c94f'], ['#e0e0d8', '#222'], ['#c9782f', '#2b3f6b']];
    for (let i = 0; i < 12; i++) { const [a, b2] = ART[i % ART.length];
      const sl = new T.Mesh(new T.BoxGeometry(0.31, 0.31, 0.004), [std(0x222222), std(0x222222), std(0x222222), std(0x222222), std(0xffffff, 0.6, 0, {map: ctex(128, 128, (c, w, h) => {
        c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b2; if (i % 3 === 0) { c.beginPath(); c.arc(64, 64, 34, 0, 7); c.fill(); } else if (i % 3 === 1) c.fillRect(0, 70, w, 22); else { c.font = `800 30px ${FONT}`; c.fillText('LP', 16, 48); c.fillRect(16, 90, 96, 6); } })}), std(0x222222)]);
      sl.position.set(0, 0.16, -0.13 + i * 0.022); sl.rotation.x = -0.12; g.add(sl); }
    return shade(g); }

  // 배치 — 왼쪽 늘린 가판대
  gramophone(-1.3, -0.05, 0.5, 0.95); moonJar(-0.86, -0.17, 0.27); celadon(-0.63, 0.1, 0.25); chest(-1.02, 0.14, 0.15, 0.3, 0.16, 0.17);
  brassBowls(-1.5, 0.16); candlestick(-1.55, -0.24, 0.27); candlestick(-1.44, -0.27, 0.24);
  // 가운데 (태그 · 시계 체험 자리는 비워 둠)
  alarmClock(-0.38, -0.24, 0.5); cathedralRadio(0.5, 0.15, -1.2, 0.7); alarmClock(0.46, -0.25, -0.6, 0xe9e2cf);
  // 오른쪽 늘린 가판대
  rotaryPhone(1.3, -0.17, -0.4, 1.0); cathedralRadio(1.58, 0.1, -0.9, 1.0); candlestick(0.75, 0.18, 0.22);
  celadon(1.64, -0.22, 0.2); brassBowls(1.22, 0.13); alarmClock(1.05, 0.15, -0.3, 0x2f5d8a);
  // 아래 선반
  lpCrate(-0.95, F + 0.235, -0.05, 0.1); chest(1.1, 0.0, -0.2, 0.42, 0.24, 0.24).position.y = F + 0.235; lpCrate(0.2, F + 0.235, 0.0, -0.15);

  // 실제 골동품 3D 모델 (사진 측량 · 스캔 기반 모델 모음 : Khronos glTF 샘플 등) → 자리와 크기만 정해서 배치
  const ANT = [ // [이름, x, y, z, 회전, 크기 배율]
    ['A_FilmCamera', 0.95, G, -0.2, -0.4, 0.95], ['A_BarnLamp', 1.48, G, -0.2, 0.9, 0.95],
['A_FilmCamera', -0.17, G, -0.27, 0.6, 0.85], ['A_Amber', 0.16, G, -0.28, 0.4, 1],
    ['A_Sunglasses', -0.4, G, 0.15, 2.4, 1], ['A_AntiqueCamera', -1.95, F, -0.12, 0.9, 1], ['A_Lantern', -1.05, G + 0.78, -0.78, 0, 0.8], ['A_Lantern', 1.15, G + 0.78, -0.78, 0.3, 0.8]];
  if (o.antiquesB64) {
    const b64 = o.antiquesB64; o.antiquesB64 = null;   // [perf] 원본 문자열 해제
    window.decodeModelB64(b64).then(buf => new o.GLTFLoader().parse(buf, '', gl => {
      for (const [n, x, y, z, ry, s] of ANT) { const src = gl.scene.getObjectByName(n); if (!src) continue;
        const it = src.clone(); it.position.set(x, y, z); it.rotation.y = ry; it.scale.setScalar(s); scene.add(shade(it)); }
    }, e => console.error(e))).catch(e => console.error(e));
  }
  if (o.antiquesB64) for (const x of [-1.05, 1.15]) box(0.004, 0.06, 0.004, std(0x222222), x, G + 1.14, -0.78);   // 랜턴 거는 줄 ([size] 골동품 모델이 있을 때만)
  // 위를 덮는 민트색 천막 (사진 3) + 앞쪽 LED — 늘린 가판대를 모두 덮음
  const tarpG = new T.PlaneGeometry(3.6, 1.45, 30, 10), tp = tarpG.attributes.position;
  for (let i = 0; i < tp.count; i++) { const u = tp.getX(i) / 1.8, v = tp.getY(i) / 0.725; tp.setZ(i, -0.06 * (1 - v * v) * (0.6 + 0.4 * Math.abs(Math.cos(u * Math.PI * 1.5))) - 0.015 * Math.abs(Math.sin(u * 14))); }
  tarpG.computeVertexNormals();
  add(tarpG, std(0xb6d4cf, 0.85, 0, {side: T.DoubleSide}), 0.05, G + 1.22, -0.05, scene, 0, -Math.PI / 2);
  for (const x of [-1.73, 0.05, 1.83]) for (const z of [-0.75, 0.62]) if (!(x === 0.05 && z < 0)) cyl(0.012, 0.012, 1.96, chrome, x, F, z, scene, 8);   // 손님 앞 가운데 기둥은 뺌
  box(3.6, 0.008, 0.008, glow(0x8ff5e4, 2.4), 0.05, G + 1.2, -0.775);
  for (let i = 0; i < 18; i++) add(new T.TorusGeometry(0.008, 0.002, 6, 12), chrome, -1.65 + i * 0.2, G + 1.2, -0.775, scene);

  // ---------- 홀로그램 간판 (거리 위에 떠 있음) ----------
  const holoTex = (t1, t2) => ctex(512, 256, (g, w, h) => { g.strokeStyle = 'rgba(120,255,230,.9)'; g.lineWidth = 5; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = 'rgba(120,255,230,.12)'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#bffff2'; g.textAlign = 'center';
    g.font = `700 70px ${FONT}`; g.fillText(t1, w / 2, 120); g.font = `500 32px ${FONT}`; g.fillStyle = 'rgba(190,255,240,.85)'; g.fillText(t2, w / 2, 185);
    g.fillStyle = 'rgba(120,255,230,.18)'; for (let y = 14; y < h - 14; y += 6) g.fillRect(14, y, w - 28, 2); });
  const holos = [];
  for (const [x, y, z, ry, a, b, s] of [[-4.2, 3.4, -1.9, Math.PI / 2, '東廟 2030', 'DONGMYO FUTURE MARKET', 1.6], [1.6, 0.85, -3.25, 0.4, '₩ 38,000', 'AI 감정가 · 1970s', 0.55],
      [-2.6, 0.7, 0.55, -0.3, '₩ 12,000', '스테인리스 냄비 세트', 0.5], [5.2, 3.1, -2.2, Math.PI / 2, '빈티지 거리', '← 골동품 · 시계 · 라디오', 1.2]]) {
    const m = add(new T.PlaneGeometry(s, s / 2), new T.MeshBasicMaterial({map: holoTex(a, b), transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false,
      blending: T.AdditiveBlending, toneMapped: false, fog: true}), x, F + y, z, scene, ry);
    holos.push([m, F + y, rnd() * 6]); }
  updaters.push((dt, t) => holos.forEach(([m, y, ph]) => { m.position.y = y + Math.sin(t * 1.3 + ph) * 0.03; m.material.opacity = 0.78 + 0.1 * Math.sin(t * 9 + ph) * (Math.sin(t * 0.7 + ph) > 0.9 ? 1 : 0.15); }));

  // ---------- 걸어다니는 사람들 (실루엣) : 실제 사람 체형 모델 + 걷기 모션 ----------
  const sil = new T.MeshStandardMaterial({color: 0x2e353c, roughness: 1, metalness: 0, fog: true});   // 매끈한 몸 윤곽이 보이도록 약간의 명암만
  const blobTex = ctex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
  const blobM = new T.MeshBasicMaterial({map: blobTex, transparent: true, depthWrite: false});
  const LANES = [-2.6, -2.8, -3.0, -2.7, -1.05];
  let walkClip = null, laneI = 0;
  const pending = [];
  function spawn(src, n) {                 // src : 사람 모델(뼈대 포함), n명
    if (!walkClip) { pending.push([src, n]); return; }
    src.updateMatrixWorld(true);
    let prefix = ''; src.traverse(q => { if (q.isBone && /Hips$/.test(q.name) && !prefix) prefix = q.name.slice(0, -4); });
    const clip = (o.walkClips && o.walkClips[prefix]) ? T.AnimationClip.parse(o.walkClips[prefix]) : walkClip.clone();   // 체형별로 미리 옮겨 둔 걷기 모션
    clip.tracks = clip.tracks.filter(tr => !(/Hips\.position$/.test(tr.name)));   // 제자리 걷기 (골반 위치는 원래 높이 유지)
    const bone = (root, n2) => { let r = null; root.traverse(q => { if (!r && q.isBone && q.name.endsWith(n2)) r = q; }); return r.getWorldPosition(new T.Vector3()).y; };
    const foot = Math.min(bone(src, 'LeftToe_End'), bone(src, 'RightToe_End')), h0 = bone(src, 'HeadTop_End') - foot;
    for (let i = 0; i < n; i++) {
      const w = o.SkeletonUtils.clone(src), dir = laneI % 2 ? 1 : -1, ht = 1.6 + rnd() * 0.25, k = ht / (h0 * 1.03);
      w.scale.multiplyScalar(k); w.position.y = -foot * k;
      w.traverse(q => { if (q.isMesh) { q.material = sil; q.frustumCulled = false; q.castShadow = false; } });
      const holder = new T.Group(); holder.add(w); w.rotation.y = dir * Math.PI / 2;
      const z = LANES[laneI % LANES.length] + (rnd() - .5) * 0.15, sp = 0.95 + rnd() * 0.4; laneI++;
      const near = z > -1.5, x0 = -15, x1 = near ? -1.6 : 15;          // 가까운 길로 다니는 사람은 손님 · 시점 근처까지 오지 않음
      holder.position.set(x0 + rnd() * (x1 - x0), F, z); scene.add(holder);
      add(new T.PlaneGeometry(0.7, 0.7), blobM, 0, 0.003, 0, holder, 0, -Math.PI / 2);
      const mx = new T.AnimationMixer(w), act = mx.clipAction(clip); act.timeScale = sp / 1.15; act.time = rnd() * clip.duration; act.play();
      updaters.push(dt => { mx.update(dt); holder.position.x += dir * sp * dt; if (holder.position.x > x1) holder.position.x = x0; if (holder.position.x < x0) holder.position.x = x1; });
    }
  }
  if (!o.walkerB64 && o.walkClips && o.SkeletonUtils) walkClip = new T.AnimationClip('none', 1, []);   // [size] 여성 행인 모델 없이 손님 체형 + 미리 옮겨 둔 걷기 모션만 씀
  if (o.walkerB64 && o.GLTFLoader && o.SkeletonUtils) {
    const b64 = o.walkerB64; o.walkerB64 = null;   // [perf] 원본 문자열 해제
    window.decodeModelB64(b64).then(buf => new o.GLTFLoader().parse(buf, '', g => {
      walkClip = g.animations[0] || new T.AnimationClip('none', 1, []);
      spawn(g.scene, 5);                                  // 여성 체형
      pending.splice(0).forEach(([s2, n]) => spawn(s2, n));
    }, e => console.error(e))).catch(e => console.error(e));
  }

  let tt = 0;
  return {floorY: F, update(dt) { tt += dt; updaters.forEach(f => f(dt, tt)); }, addWalkers: spawn};
};
