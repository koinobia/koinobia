#!/usr/bin/env node
// 교회사 연표 쪽의 바탕 지도 세 장을 만드는 한 번짜리 도구예요(2026-12-08). 결과는 maps.json에 담겨 저장소에 있어요.
// 지도 자료: Natural Earth(퍼블릭 도메인)를 npm 꾸러미 world-atlas(ISC)로 받아 써요. 나라 경계는 옛 이야기와 어긋나서 그리지 않고 땅 모양만 그려요.
// 지도를 다시 만들 때만 돌려요(평소에는 필요 없어요):
//   mkdir /tmp/maps && cd /tmp/maps && npm init -y && npm i world-atlas topojson-client
//   NODE_PATH=/tmp/maps/node_modules node tools/church-timeline/make-maps.js
'use strict';
const fs = require('fs');
const path = require('path');
const topo = require('topojson-client');
const WA = path.join(require.resolve('world-atlas/package.json'), '..');
const load = n => JSON.parse(fs.readFileSync(path.join(WA, n), 'utf8'));

// 지도 정의. kind: merc(메르카토르) | equi(위도 경도를 그대로 편 지도). 폭은 모두 1000이고 높이는 비율로 정해져요.
const MAPS = {
  west: { kind: 'merc', lon: [-14, 118], lat: [8, 62], src: 'land-50m.json', tol: 0.45, min: 1.6 },
  atlantic: { kind: 'merc', lon: [-80, 40], lat: [30, 62], src: 'land-50m.json', tol: 0.5, min: 1.6 },
  world: { kind: 'equi', lon: [-170, 180], lat: [-58, 78], src: 'land-110m.json', tol: 0.3, min: 1.2 },
  east: { kind: 'merc', lon: [113, 131], lat: [34, 42.5], src: 'land-50m.json', tol: 1.0, min: 4 }
};
const W = 1000;
const mercY = lat => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI / 180) / 2));
function makeProj(m) {
  const [x0, x1] = m.lon, [y0, y1] = m.lat;
  const fy = m.kind === 'merc' ? mercY : (v => v * Math.PI / 180);
  const sx = W / ((x1 - x0) * Math.PI / 180);
  const H = Math.round(sx * (fy(y1) - fy(y0)));
  const proj = (lon, lat) => [(lon - x0) * Math.PI / 180 * sx, (fy(y1) - fy(lat)) * sx];
  return { proj, H };
}
function rdp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const out = {};
for (const [key, m] of Object.entries(MAPS)) {
  const t = load(m.src); const land = topo.feature(t, t.objects.land);
  const { proj, H } = makeProj(m);
  let polys = land.type === 'FeatureCollection' ? land.features.flatMap(f => f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)
    : (land.geometry.type === 'Polygon' ? [land.geometry.coordinates] : land.geometry.coordinates);
  let d = '';
  for (const poly of polys) for (let ring of poly) {
    // 날짜 변경선을 가로지르는 고리(러시아 동쪽 끝·피지)는 경도를 이어 붙여요
    if (m.kind === 'equi' && ring.some((q, i) => i && Math.abs(q[0] - ring[i - 1][0]) > 180)) ring = ring.map(([lo, la]) => [lo < -100 ? lo + 360 : lo, la]);
    let pts = ring.map(([lo, la]) => proj(lo, Math.max(-85, Math.min(85, la))));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    if (Math.max(...xs) < 0 || Math.min(...xs) > W || Math.max(...ys) < 0 || Math.min(...ys) > H) continue;
    if (Math.max(...xs) - Math.min(...xs) < m.min && Math.max(...ys) - Math.min(...ys) < m.min) continue; // 너무 작은 섬은 빼요
    pts = pts.map(q => [Math.max(0, Math.min(W, q[0])), Math.max(0, Math.min(H, q[1]))]); // 지도 밖은 가장자리에 붙여요
    // 닫힌 고리는 처음과 끝이 같은 점이라, 가장 먼 점에서 둘로 나눠 줄여요
    const body = pts.slice(0, -1); let far = 1, fd = -1;
    body.forEach((q, i) => { const dd = Math.hypot(q[0] - body[0][0], q[1] - body[0][1]); if (dd > fd) { fd = dd; far = i; } });
    pts = rdp(body.slice(0, far + 1), m.tol).concat(rdp(body.slice(far).concat([body[0]]), m.tol).slice(1, -1));
    if (pts.length < 3) continue;
    d += 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L') + 'Z';
  }
  out[key] = { kind: m.kind, lon: m.lon, lat: m.lat, w: W, h: H, d: d.replace(/\.0(?=[,LZM])/g, '') };
  console.log(key, W + 'x' + H, (d.length / 1024).toFixed(0) + 'KB');
}
fs.writeFileSync(path.join(__dirname, 'maps.json'), JSON.stringify(out));
