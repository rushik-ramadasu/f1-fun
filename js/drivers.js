// Driver gallery: search, filter by team and role, sort. Team filter follows the URL hash (#ferrari, #red-bull).
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const slug = s => s.toLowerCase().replace(/\s+/g, '-');
const ini = n => n.split(' ').map(w => w[0]).join('').slice(0, 2);
let D = [], ST = {};

function draw() {
  const q = $('q').value.trim().toLowerCase(), t = $('team').value, r = $('role').value;
  const sort = $('sort').value;
  const cmp = {
    wins: (a, b) => (ST[b.id]?.wins ?? 0) - (ST[a.id]?.wins ?? 0) || a.name.localeCompare(b.name),
    titles: (a, b) => (ST[b.id]?.titles ?? b.titles ?? 0) - (ST[a.id]?.titles ?? a.titles ?? 0) || (ST[b.id]?.wins ?? 0) - (ST[a.id]?.wins ?? 0),
    team: (a, b) => a.team.localeCompare(b.team) || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name),
  }[sort];

  const list = D.filter(d =>
    (!q || d.name.toLowerCase().includes(q) || d.country.toLowerCase().includes(q) || d.team.toLowerCase().includes(q)) &&
    (!t || d.team === t) &&
    (!r || d.role === r)
  ).sort(cmp);

  $('count').textContent = `${list.length} driver${list.length === 1 ? '' : 's'}`;
  $('grid').innerHTML = list.length ? list.map(d => {
    const s = ST[d.id] || {};
    const badges = [
      d.titles ? `<span class="bdg">${d.titles}× WDC</span>` : '',
      s.wins ? `<span class="bdg w">${s.wins} wins</span>` : ''
    ].filter(Boolean).join('');
    return `<div class="pc">
      <div class="frame">
        <img loading="lazy" src="img/${esc(d.id)}.jpg" alt="${esc(d.name)}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'ini',style:'background:linear-gradient(160deg,${esc(d.color)},#1a1c20)',textContent:'${esc(ini(d.name))}'}))">
      </div>
      <div class="stripe" style="background:${esc(d.color)}"></div>
      <div class="meta">
        <b>${esc(d.name)}</b>
        <small>${esc(d.team)} · ${esc(d.country)}</small>
        <div class="badges">${badges}</div>
      </div>
    </div>`;
  }).join('') : '<p class="sub">No drivers match. Try a different name, team, or role.</p>';
}

function fromHash() {
  const h = decodeURIComponent(location.hash.slice(1));
  const team = [...$('team').options].find(o => o.value && slug(o.value) === h);
  $('team').value = team ? team.value : '';
}

Promise.all([
  fetch('drivers.json').then(r => r.json()),
  fetch('stats.json').then(r => r.json()).catch(() => ({}))
]).then(([list, stats]) => {
  D = list; ST = stats;
  const opts = (key, sel) => [...new Set(D.map(d => d[key]))].sort().forEach(v => sel.add(new Option(v, v)));
  opts('team', $('team'));
  opts('role', $('role'));
  fromHash();
  draw();
  for (const id of ['q', 'team', 'role', 'sort']) $(id).addEventListener('input', draw);
  $('team').addEventListener('change', () => history.replaceState(null, '', $('team').value ? '#' + slug($('team').value) : location.pathname));
  addEventListener('hashchange', () => { fromHash(); draw(); });
}).catch(() => { $('grid').innerHTML = '<p class="sub">Could not load the driver list. Reload to try again.</p>'; });
}
