/* Chạy thử toàn bộ đường ống báo cáo với nhà cung cấp giả: node scripts/test-report.js (cần server đang chạy ở cổng 3077). */
const base = 'http://localhost:3077';
let cookie = '';
async function api(path, body) {
  const r = await fetch(base + path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({})); return { status: r.status, ...j };
}
(async () => {
  const l = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }) });
  cookie = (l.headers.get('set-cookie') || '').split(';')[0];
  if (!cookie) { console.log('Đăng nhập admin lỗi'); process.exit(1); }
  const profile = { name: 'Nguyễn Văn An', gender: 'nam', dd: 15, mm: 5, yyyy: 1990, hour: 10 };
  for (const product of ['NUM_PRO', 'TV_PRO', 'BT_PRO', 'COMBO_PRO']) {
    const c = await api('/api/admin/bao-cao', { action: 'create', product, profile });
    if (!c.report) { console.log(product, 'LỖI tạo:', c.error); continue; }
    let r = c.report; let bad = [];
    for (const ch of r.chapters) { const g = await api('/api/admin/bao-cao', { action: 'chapter', id: r.id, chapter: ch.id }); r = g.report || r; }
    r.chapters.forEach((ch) => { if (ch.status !== 'ready') bad.push(`${ch.id}: ${ch.status} ${ch.issues.join('|')}`); });
    console.log(product, 'chương', r.chapters.length, 'trạng thái', r.status, 'token', r.cost.inTok + '/' + r.cost.outTok, bad.length ? 'LỖI: ' + bad.join(' ;; ') : 'OK');
  }
  const noHour = await api('/api/admin/bao-cao', { action: 'create', product: 'TV_PRO', profile: { name: 'A', gender: 'nu', dd: 1, mm: 1, yyyy: 2000 } });
  console.log('Tử Vi không giờ sinh:', noHour.error, noHour.code);
})();
