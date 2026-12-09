// cats.cukmap.com 서버 — 「고양이가 되어 츄르 모으기」 한 판 기록과 랭킹.
// 메인 Worker(index.js)가 /api/cats/* 를 이리로 넘긴다. 표는 첫 요청 때 만든다.
//
// 하루에 한 판(오늘의 판): 츄르 자리는 아래 SPOTS 중에서 날짜(한국 시각)로 정해져 모두 같다.
// 한 판 = 제한 시간(R.ROUND_S) 안에 츄르를 최대한 많이. 같은 개수면 그 개수를 먼저 채운 사람이 앞(마지막 츄르를 먹은 시각).
// 학과는 정해진 목록(cats-depts.js)에서 고름. 예전에 자유롭게 적은 학과는 첫 요청 때 정식 명칭으로 합침.
// 부정행위 검사는 두지 않는다(2026-12-07 사용자: 프로젝트용 게임이라 굳이 막을 이유가 없고 불필요한 장치는 빼기). 올라온 츄르 기록이 오늘의 자리인지 정도만 본다.
// 사람 구분: canvas와 같은 방식(브라우저가 만든 무작위 값 x-cats-id 의 해시). 가입 없음.

import { DEPTS, deptOf } from './cats-depts.js';

const R = {
  ROUND_S: 180,        // 한 판 3분
  PER_DAY: 5,          // 오늘의 츄르 개수(2026-12-07: 10 → 5. 10개는 3분 안에 다 먹기가 사실상 불가능해 가볍게 하기 어려움)
  NEAR: 2.6,           // 이만큼(m) 다가가면 먹음
  MIN_GAP: 30,         // 츄르끼리 최소 거리(m)
  TOP: 20,
  START: [298, 89]    // 시작 자리(정문 앞). 이 근처 40m 안엔 츄르를 두지 않음
};

// 츄르를 둘 수 있는 곳(실제 지도 좌표 x, z). 실내·건물 출입구는 빼고 길·광장·계단·언덕 같은 바깥 장소만
const SPOTS = [
  { id: 'cat-road', name: '고양이길(메이플로드)', hint: '니콜스관 동쪽 아래, 가을이면 단풍이 덮이는 길', at: [106, 140] },
  { id: 'romance', name: '낭만계단', hint: '스머프동산 동쪽 비탈을 오르는 계단', at: [97, -17] },
  { id: 'smurf', name: '스머프동산', hint: '학생미래인재관 앞 동그란 잔디 언덕 꼭대기', at: [37, 10] },
  { id: 'wailing', name: '통곡의 언덕', hint: '다솔관 북쪽 옆 가파른 오르막', at: [-2, 90] },
  { id: 'lib-3way', name: '도서관 앞 삼거리', hint: '중앙도서관 앞, 미카엘관 쪽으로 갈라지는 곳', at: [-72, 0] },
  { id: 'cherry', name: '성심관 벚꽃길', hint: '학교 서쪽 끝, 봄이면 벚꽃 터널', at: [-261, -110] },
  { id: 'gate-slope', name: '정문 오르막', hint: '정문에서 김수환관 쪽으로 오르는 비탈', at: [278, 85] },
  { id: 'dasom', name: '다솜길', hint: '다솔관과 밤비노관 사이 좁은 길', at: [24, 123] },
  { id: 'plaza', name: '예수성심광장', hint: '성당 앞 넓은 광장', at: [133, 166] },
  { id: 'lawn', name: '예수성심 잔디밭', hint: '성당 옆 잔디밭', at: [92, 208] },
  { id: 'maru', name: '안드레아 마루광장', hint: '안드레아관과 마리아관 사이 광장', at: [140, 82] },
  { id: 'mary-hill', name: '성모동산', hint: '스머프동산 옆, 성모상이 있는 작은 동산', at: [43, -3] },
  { id: 'field', name: '야고보 운동장', hint: '학교 남쪽 큰 운동장', at: [-42, -117] },
  { id: 'tennis', name: '테니스장', hint: '콘서트홀 남쪽 테니스장 옆', at: [-218, -165] },
  { id: 'back-gate', name: '후문', hint: '학교 서쪽 후문', at: [-219, 39] },
  { id: 'truth', name: '진리의길', hint: '운동장 위쪽을 가로지르는 큰길', at: [35, -50] },
  { id: 'wisdom', name: '지혜의길', hint: '미카엘관과 다솔관 사이를 잇는 길', at: [-94, 103] },
  { id: 'faith', name: '믿음의길', hint: '니콜스관과 마리아관 사이 길', at: [106, 101] },
  { id: 'raphael', name: '라파엘길', hint: '콘서트홀 아래 남쪽 길', at: [-160, -177] }
];
const SPOT = new Map(SPOTS.map(s => [s.id, s]));

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS ct_runs (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, uid TEXT NOT NULL, name TEXT NOT NULL, dept TEXT NOT NULL DEFAULT '', score INTEGER NOT NULL, ms INTEGER NOT NULL, at INTEGER NOT NULL, path TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS ct_runs_day ON ct_runs(day, score DESC, ms ASC)`
];
let ready = false;
async function ensure(db) { if (ready) return; await db.batch(SCHEMA.map(s => db.prepare(s))); await mergeDepts(db); ready = true; }
// 예전 기록의 학과 이름을 정식 명칭으로(2026-12-09 사용자: '정보통신전자공학'·'정통'처럼 같은 학과가 갈라져 보임). 못 알아본 이름은 그대로 둠
async function mergeDepts(db) {
  const OK = new Set(DEPTS.map(d => d.name));
  const rows = (await db.prepare(`SELECT DISTINCT dept FROM ct_runs WHERE dept != ''`).all()).results;
  const ups = []; for (const { dept } of rows) { if (OK.has(dept)) continue; const to = deptOf(dept); if (to) ups.push(db.prepare('UPDATE ct_runs SET dept = ? WHERE dept = ?').bind(to, dept)); }
  if (ups.length) await db.batch(ups);
}

function cors(req, env) {
  const o = req.headers.get('origin') || '', BASE = env.BASE_HOST || 'cukmap.com';
  let ok = false; try { const h = new URL(o).hostname; ok = [BASE, 'cukmap.com'].some(d => h === d || h.endsWith('.' + d)) || h === 'cukmap.github.io' || h === 'localhost' || h === '127.0.0.1'; } catch (_) {}
  return ok ? { 'access-control-allow-origin': o, 'access-control-allow-headers': 'content-type, x-cats-id', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-max-age': '86400', vary: 'origin' } : { vary: 'origin' };
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const err = (msg, status = 400) => json({ error: msg }, status);
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32); }
async function uidOf(req, env) { const raw = req.headers.get('x-cats-id') || ''; if (!/^[A-Za-z0-9_-]{20,64}$/.test(raw)) return null; return sha('cats|' + raw + '|' + (env.HASH_SALT || 'cukmap')); }

// 한국 시각 날짜 'YYYY-MM-DD'
const today = now => new Date(now + 9 * 3600e3).toISOString().slice(0, 10);
// 날짜로 정해지는 츄르 자리(모두 같음). 서로 MIN_GAP 이상 떨어지게
function daySpots(day) {
  let s = 0; for (const c of 'cats|' + day) s = (Math.imul(s, 31) + c.charCodeAt(0)) | 0;
  const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = [...SPOTS]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  const out = []; for (const p of a) { if (out.length >= R.PER_DAY) break; if (Math.hypot(p.at[0] - R.START[0], p.at[1] - R.START[1]) < 40) continue; if (out.every(q => Math.hypot(q.at[0] - p.at[0], q.at[1] - p.at[1]) >= R.MIN_GAP)) out.push(p); }
  return out;
}

async function todayInfo(now) {
  const day = today(now);
  return json({ day, rules: { roundS: R.ROUND_S, near: R.NEAR }, depts: DEPTS, spots: daySpots(day).map(s => ({ id: s.id, name: s.name, hint: s.hint, x: s.at[0], z: s.at[1] })) });
}

// 오늘 랭킹: 사람마다 가장 좋은 판 하나(츄르를 하나 이상 먹은 판만).
// 학과별 합계는 누적(2026-12-09 사용자: 하루 참여 10명 남짓이라 일 단위는 금방 끝남) — 첫날부터 그날까지 모든 판의 츄르를 다 더함
// (같은 날 여러 판도 전부, 상한 없음 — 사용자: 여러 번 할수록 학과 점수가 늘어야 다시 할 이유가 생김)
async function board(req, env, url, now) {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get('day') || '') ? url.searchParams.get('day') : today(now);
  const best = (await env.DB.prepare(`SELECT id, uid, name, dept, score, ms, length(path) > 20 AS hp FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY uid ORDER BY score DESC, ms ASC, id ASC) AS rn FROM ct_runs WHERE day = ? AND score > 0) WHERE rn = 1 ORDER BY score DESC, ms ASC, id ASC`).bind(day).all()).results;
  const me = await uidOf(req, env);
  const depts = (await env.DB.prepare(`SELECT dept, SUM(score) AS total, COUNT(DISTINCT uid) AS people FROM ct_runs WHERE day <= ? AND score > 0 AND dept != '' GROUP BY dept ORDER BY total DESC, people DESC LIMIT 10`).bind(day).all()).results;
  const myRank = me ? best.findIndex(r => r.uid === me) : -1;
  // 지난 날 랭킹(달력): 참여자가 있는 날과 그날 참여 인원. first = 기록이 있는 첫날(이보다 앞으로는 안 감)
  const days = (await env.DB.prepare('SELECT day, COUNT(DISTINCT uid) AS n FROM ct_runs WHERE score > 0 GROUP BY day ORDER BY day').all()).results;
  const first = days.length ? days[0].day : day;
  return json({
    day, first, days, players: best.length,
    top: best.slice(0, R.TOP).map((r, i) => ({ rank: i + 1, id: r.hp ? r.id : null, name: r.name, dept: r.dept, score: r.score, ms: r.ms, me: r.uid === me })),
    me: myRank >= 0 ? { rank: myRank + 1, score: best[myRank].score, ms: best[myRank].ms } : null,
    depts: depts.map(d => ({ dept: d.dept, total: d.total, people: d.people }))
  });
}

// 한 판 올리기 { day, name, dept, got:[{id, t(초)}], path:[[x, z], …](1초마다) }
// 랭킹에서 이름을 누르면 그 판의 지나간 길 보기(2026-12-07) — 그날의 츄르 자리도 같이
async function runPath(url, env) {
  const id = +url.searchParams.get('id'); if (!Number.isInteger(id) || id < 1) return err('기록 번호가 맞지 않아요.');
  await ensure(env.DB);
  const r = await env.DB.prepare('SELECT day, name, dept, score, ms, path FROM ct_runs WHERE id = ?').bind(id).first(); if (!r) return err('기록을 찾지 못했어요.', 404);
  let path = []; try { path = JSON.parse(r.path || '[]'); } catch (_) {}
  return json({ day: r.day, name: r.name, dept: r.dept, score: r.score, ms: r.ms, path, spots: daySpots(r.day).map(s => ({ id: s.id, name: s.name, x: s.at[0], z: s.at[1] })) });
}
async function addRun(req, env, now) {
  const uid = await uidOf(req, env); if (!uid) return err('브라우저 구분 값이 없어요.', 401);
  let b; try { b = await req.json(); } catch { return err('형식이 맞지 않아요.'); }
  const day = today(now); if (b.day !== day) return err('날짜가 바뀌었어요. 새로고침하고 오늘의 판을 다시 해 주세요.', 409);
  const name = clean(b.name, 12); if (name.length < 1) return err('닉네임을 적어 주세요.');
  const dept = deptOf(clean(b.dept, 30)); // 목록에 없는 이름은 학과 없이
  const spots = new Map(daySpots(day).map(s => [s.id, s]));
  const got = Array.isArray(b.got) ? b.got : []; const seen = new Set(); let last = 0;
  for (const g of got) {
    const s = spots.get(g && g.id), t = +(g && g.t); if (!s || seen.has(s.id) || !(t >= 0 && t <= R.ROUND_S + 1)) return err('츄르 기록이 맞지 않아요.');
    seen.add(s.id); last = Math.max(last, t);
  }
  await ensure(env.DB);
  // 기록 시간 = 마지막 츄르를 먹은 시각(다 먹으면 곧 플레이 시간). 순위: 먹은 개수 → 그 개수를 채운 시각 빠른 순
  // (2026-12-09 사용자 결정: 전에는 다 못 먹으면 모두 3:00이라 4개·3개끼리는 순위가 갈리지 않았음)
  const ms = Math.round((seen.size ? last : R.ROUND_S) * 1000);
  // 지나간 길: 검사하지 않고 그대로 저장(발표 자료·동선 보기용). 1초마다 [x, z], 길이만 제한
  const path = Array.isArray(b.path) ? b.path.filter(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)).slice(0, 400).map(p => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]) : [];
  // 이번 판 전까지의 오늘 내 최고 기록(끝 화면 "내 최고 기록 1초 단축!" 한 줄용, 2026-12-09 사용자)
  const prev = await env.DB.prepare('SELECT score, ms FROM ct_runs WHERE day = ? AND uid = ? AND score > 0 ORDER BY score DESC, ms ASC, id ASC LIMIT 1').bind(day, uid).first();
  await env.DB.prepare('INSERT INTO ct_runs (day, uid, name, dept, score, ms, at, path) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(day, uid, name, dept, seen.size, ms, now, JSON.stringify(path)).run();
  const out = await (await board(req, env, new URL('http://x/?day=' + day), now)).json();
  return json({ ...out, run: { score: seen.size, ms }, prev: prev ? { score: prev.score, ms: prev.ms } : null });
}

export async function catsApi(request, env, p) {
  const h = cors(request, env);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  let r;
  try {
    const now = Date.now(), url = new URL(request.url);
    if (p === '/api/cats/today' && request.method === 'GET') r = await todayInfo(now);
    else if (p === '/api/cats/board' && request.method === 'GET') { await ensure(env.DB); r = await board(request, env, url, now); }
    else if (p === '/api/cats/run' && request.method === 'POST') r = await addRun(request, env, now);
    else if (p === '/api/cats/path' && request.method === 'GET') r = await runPath(url, env);
    else r = err('없는 주소예요.', 404);
  } catch (e) { r = err('서버에서 문제가 생겼어요.', 500); console.error(e); }
  for (const [k, v] of Object.entries(h)) r.headers.set(k, v);
  return r;
}
