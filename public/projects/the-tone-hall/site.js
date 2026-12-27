/** Knob positions as clock times or as 0 to 10. The choice is kept for the next page. */
const root = document.documentElement, dials = document.querySelectorAll('[data-dial]:is(button)');
const showDial = v => { root.dataset.dial = v; dials.forEach(b => b.setAttribute('aria-pressed', b.dataset.dial === v)); };
showDial(root.dataset.dial || 'clock');
dials.forEach(b => b.addEventListener('click', () => { showDial(b.dataset.dial); try { localStorage.setItem('dial', b.dataset.dial); } catch {} }));

/** One part of the song at a time. The address keeps the part, so it can be shared. */
const parts = [...document.querySelectorAll('.part')], picks = document.querySelectorAll('[data-part]');
const showPart = id => {
  if (!parts.some(p => p.id === id)) id = parts[0].id;
  parts.forEach(p => { p.hidden = p.id !== id; });
  picks.forEach(b => b.setAttribute('aria-pressed', b.dataset.part === id));
};
if (picks.length){
  showPart(location.hash.slice(1));
  picks.forEach(b => b.addEventListener('click', () => { showPart(b.dataset.part); history.replaceState(null, '', '#' + b.dataset.part); }));
  addEventListener('hashchange', () => showPart(location.hash.slice(1)));
}

/** Search on the home page: every word has to be found. */
const q = document.getElementById('q');
if (q){
  const rows = [...document.querySelectorAll('.all .rows li')], none = document.getElementById('none');
  const find = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    for (const r of rows){ r.hidden = !words.every(w => r.dataset.q.includes(w)); n += !r.hidden; }
    none.textContent = !words.length ? '' : n ? `${n} found` : 'Nothing found. Try the name of a pedal, such as Big Muff.';
  };
  q.addEventListener('input', find); find();
}
