// Steadfast: export resource entries only (not keys, habits or progress).
(() => {
  async function exportResources() {
    const button = document.getElementById('sf-export-resources');
    button.disabled = true;
    const original = button.textContent;
    button.textContent = 'Preparing export…';
    try {
      const rows = [];
      const seen = new Set();
      function include(row) {
        if (!Array.isArray(row) || row.length < 8) return;
        const r = row.slice(0, 9).map(v => String(v ?? ''));
        while (r.length < 9) r.push('');
        const key = JSON.stringify(r);
        if (!seen.has(key)) { seen.add(key); rows.push(r); }
      }
      // Built-in entries and locally added entries use the app's existing format.
      D.slice(0, BASE).forEach(include);
      get('extra', []).forEach(include);
      // Include the published database if present. Fail visibly on a network
      // error rather than silently exporting an incomplete backup.
      const response = await fetch('resources.json', {cache:'no-cache'});
      if (response.ok) {
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Invalid resources.json');
        data.forEach(include);
      } else if (response.status !== 404) {
        throw new Error('Could not load published resources');
      }
      const blob = new Blob([JSON.stringify(rows, null, 2)], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'resources.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      button.textContent = 'Exported ' + rows.length + ' entries';
    } catch (e) {
      button.textContent = 'Export failed — retry';
      alert('Export failed: ' + e.message + '. Check your connection and try again.');
    } finally {
      button.disabled = false;
      setTimeout(() => { button.textContent = original; }, 4000);
    }
  }
  function install() {
    const button = document.createElement('button');
    button.id = 'sf-export-resources';
    button.className = 'btn';
    button.textContent = 'Export All Resources';
    button.onclick = exportResources;
    // Keep the button available on every tab, above the navigation.
    const holder = document.createElement('div');
    holder.style.margin = '8px 0';
    holder.appendChild(button);
    document.querySelector('header').appendChild(holder);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
})();
