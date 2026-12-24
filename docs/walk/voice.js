// Wayra's voice. English unless the visitor picks Spanish; the choice is remembered in this browser.
const has = 'speechSynthesis' in window, MALE = /guy|christopher|eric|andrew|brian|davis|roger|steffan|david|mark|george|daniel|james|male\b|jorge|pablo|raul|alvaro|alex/i;
let lang = 'en'; try { lang = localStorage.getItem('lang') === 'es' ? 'es' : 'en'; } catch { }
const voices = () => has ? speechSynthesis.getVoices() : [];
function pick() {
  const v = voices().filter(v => v.lang.toLowerCase().startsWith(lang)), score = x => (MALE.test(x.name) && !/female/i.test(x.name) ? 4 : 0) + (/natural|online|google/i.test(x.name) ? 2 : 0) + (/es.(PE|419|MX|US|CO)|en.(US|GB)/i.test(x.lang) ? 1 : 0);
  return v.sort((a, b) => score(b) - score(a))[0] || null;
}
if (has) speechSynthesis.onvoiceschanged = () => { };
export const language = () => lang;
export const hush = () => { if (has) speechSynthesis.cancel(); };
// says a { en, es } line; returns when the talking should stop, and calls done() when it really does
export function speak(line, on, done) {
  hush(); const text = line[lang] || line.en, quiet = performance.now() + 1400 + text.length * 66;
  const v = on && pick(); if (!v) return quiet;
  const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 1.02; u.pitch = 1.06; u.onend = u.onerror = done; speechSynthesis.speak(u);
  return performance.now() + 60000;
}
// fills a <select> and calls changed() after a new choice
export function selector(el, changed) {
  el.innerHTML = '<option value="en">English</option><option value="es">Español</option>'; el.value = lang;
  el.onchange = () => { lang = el.value; try { localStorage.setItem('lang', lang); } catch { } changed(lang); };
}
