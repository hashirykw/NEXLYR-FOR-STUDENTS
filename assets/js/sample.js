/* Sample numbers for the demo. Invented, always labelled as a sample on screen. The same every time for a given day. */
(function () {
  const P = (n) => { let x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }, iso = (d) => new Date(Date.now() - d * 864e5).toLocaleDateString("en-CA"), avg = (L) => { const v = L.filter((x) => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; }, sum = (L) => L.reduce((a, b) => a + b, 0);
  // ago: 0 is today. Marks climb slowly, weekends are quieter
  const S = (ago) => { const off = new Date(Date.now() - ago * 864e5).getDay() === 0, on = P(ago + 3) > (off ? .7 : .22), c = on && P(ago + 90) > .34 ? 1 + Math.floor(P(ago + 41) * 2.4) : 0; return { d: iso(ago), avg: c ? Math.round(Math.min(94, 79 - ago * .2 + (P(ago + 7) - .5) * 22)) : null, checks: c, minutes: on ? Math.round(24 + P(ago + 11) * 78 - ago * .3) : 0, tasks: on ? 1 + Math.floor(P(ago + 23) * 3) : 0 }; };
  const run = (f, days) => { const a = [], b = []; for (let i = days - 1; i >= 0; i--) { a.push(f(i)); b.push(f(i + days)); } return [a, b]; };
  const student = (days) => { const [a, b] = run(S, days), t = (L) => ({ avg: avg(L.map((x) => x.avg)), checks: sum(L.map((x) => x.checks)), minutes: sum(L.map((x) => x.minutes)), tasks: sum(L.map((x) => x.tasks)) }), heat = []; for (let i = 83; i >= 0; i--) { const x = S(i); heat.push(x.checks + x.tasks + (x.minutes > 60 ? 1 : 0)); }
    return { days, today: iso(0), now: t(a), prev: t(b), series: a, before: b, heat, subjects: [["English Language", "1123", 64, 61], ["Physics", "5054", 71, 63], ["Mathematics D", "4024", 78, 74], ["Chemistry", "5070", 82, 84]].map(([name, code, pct, was], i) => ({ name, code, level: "O", n: Math.max(1, Math.round(days / (5 + i))), pct, was })) }; };
  window.NX_SAMPLE = { student };
})();
