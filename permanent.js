// Steadfast permanent resources extension
(() => {
  let permanent = [];
  let loaded = false;
  const enabled = () => get('disabled_sources', []);
  const originalAdd = V.Add;
  function refresh() {
    addExtra();
    const off = new Set(enabled());
    const permanentIds = new Set(permanent.map(r => r[8]));
    const local = get('extra', []);
    D.length = BASE;
    for (const row of local) {
      if (permanentIds.has(row[8]) || off.has(row[8])) continue;
      D.push(row.map((v,i) => i === 0 ? (C[v] ? v : 'General') : esc(v)));
    }
    const seen = new Set(D.map(x => x[1]));
    for (const row of permanent) {
      if (!Array.isArray(row) || row.length < 9 || off.has(row[8]) || seen.has(row[1])) continue;
      D.push(row.map((v,i) => i === 0 ? (C[v] ? v : 'General') : esc(v)));
      seen.add(row[1]);
    }
  }
  V.Add = function() {
    refresh();
    originalAdd();
    const sources = [...new Map(permanent.map(r => [r[8], r[7]])).entries()];
    const section = document.createElement('section');
    const heading = document.createElement('h2');
    heading.textContent = 'Permanent resources';
    section.append(heading);
    const note = document.createElement('p');
    note.className = 'dim';
    note.textContent = loaded ? 'Toggle sources without deleting them.' : 'Resources not loaded. Check connection and reload.';
    section.append(note);
    for (const [id, name] of sources) {
      const label = document.createElement('label');
      label.className = 'card row';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = !enabled().includes(id);
      const title = document.createElement('span');
      title.textContent = name;
      label.append(input, title);
      input.onchange = () => {
        const off = new Set(enabled());
        if (input.checked) off.delete(id); else off.add(id);
        put('disabled_sources', [...off]);
        refresh();
      };
      section.append(label);
    }
    $('m').prepend(section);
  };
  // Rebuild before opening the map or search, including after local imports.
  const oldMap = V.Map, oldSearch = V.Search;
  V.Map = function() { refresh(); oldMap(); };
  V.Search = function() { refresh(); oldSearch(); };
  fetch('resources.json', {cache:'no-cache'}).then(r => {
    if (!r.ok) throw Error('Resource file unavailable');
    return r.json();
  }).then(rows => {
    if (!Array.isArray(rows)) throw Error('Invalid resource file');
    permanent = rows; loaded = true; refresh();
    if ($('nav').querySelector('[data-v="Add"].on')) V.Add();
    else if ($('nav').querySelector('[data-v="Map"].on')) V.Map();
    else if ($('nav').querySelector('[data-v="Search"].on')) V.Search();
  }).catch(() => {
    if ($('nav').querySelector('[data-v="Add"].on')) V.Add();
  });
})();
