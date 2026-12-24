/* Nepal time helpers, live clock, and the booking range calendar */
const TZ = CONFIG.timezone, pad2 = n => String(n).padStart(2, '0');
const parts = (d = new Date()) => Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
const nepalNow = () => parts();
const todayStr = () => { const p = parts(); return `${p.year}-${p.month}-${p.day}`; };
/* live clock (Asia/Kathmandu) */
const fDate = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const fTime = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
function tick() { const el = document.getElementById('clk'); if (!el) return; const d = new Date(); el.innerHTML = `<i></i>Kathmandu now · ${fDate.format(d)} · ${fTime.format(d)} NPT`; }
tick(); setInterval(tick, 1000);
/* range calendar */
const Cal = { y: 0, m: 0, s: '', e: '' }, g = id => document.getElementById(id);
const iso = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;
const label = k => new Date(k + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
function calRender() {
  const t = todayStr(), first = new Date(Date.UTC(Cal.y, Cal.m, 1)), n = new Date(Date.UTC(Cal.y, Cal.m + 1, 0)).getUTCDate();
  g('cm').textContent = first.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  let h = ''; for (let i = 0; i < first.getUTCDay(); i++) h += '<span></span>';
  for (let d = 1; d <= n; d++) {
    const k = iso(Cal.y, Cal.m, d), c = [k < t ? 'off' : '', k === t ? 'today' : '', k === Cal.s || k === Cal.e ? 'sel' : '', Cal.s && Cal.e && k > Cal.s && k < Cal.e ? 'rng' : ''].join(' ');
    h += `<button type="button" class="${c}" data-d="${k}" ${k < t ? 'disabled' : ''}>${d}</button>`;
  }
  g('cg').innerHTML = h;
  g('cs').textContent = !Cal.s ? 'Tap your pickup date.' : !Cal.e ? `Pickup ${label(Cal.s)}. Now tap your return date.` : `Pickup ${label(Cal.s)} → Return ${label(Cal.e)}`;
}
function calPush(fire) {
  g('bp').value = Cal.s ? `${Cal.s}T${g('bpt').value}` : ''; g('br').value = Cal.e ? `${Cal.e}T${g('brt').value}` : '';
  if (fire) { g('bp').dispatchEvent(new Event('change')); g('br').dispatchEvent(new Event('change')); }
}
function calSync() {
  const bp = g('bp').value, br = g('br').value;
  Cal.s = bp.slice(0, 10); Cal.e = br.slice(0, 10);
  g('bpt').value = bp ? bp.slice(11, 13) + ':00' : '10:00'; g('brt').value = br ? br.slice(11, 13) + ':00' : '10:00';
  const base = Cal.s || todayStr(); Cal.y = +base.slice(0, 4); Cal.m = +base.slice(5, 7) - 1;
  calRender(); calPush(false);
}
(function initCal() {
  if (!g('cal')) return;
  const opts = Array.from({ length: 24 }, (_, h) => `<option value="${pad2(h)}:00">${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}</option>`).join('');
  g('bpt').innerHTML = opts; g('brt').innerHTML = opts;
  g('cg').onclick = e => {
    const k = e.target.closest('button[data-d]')?.dataset.d; if (!k) return;
    if (!Cal.s || Cal.e) { Cal.s = k; Cal.e = ''; } else if (k < Cal.s) { Cal.s = k; } else { Cal.e = k; }
    calRender(); calPush(true);
  };
  g('cp').onclick = () => { Cal.m--; if (Cal.m < 0) { Cal.m = 11; Cal.y--; } calRender(); };
  g('cn').onclick = () => { Cal.m++; if (Cal.m > 11) { Cal.m = 0; Cal.y++; } calRender(); };
  ['bpt', 'brt'].forEach(i => g(i).onchange = () => calPush(true));
})();
