// Runs the Cambridge-style pseudocode printed in the papers, so every program in a mark scheme is tested and not only read.
import vm from "node:vm";
const ex = (s) => s.split(/("[^"]*"|'[^']*')/).map((p, i) => (i % 2 ? p : p.replace(/\[([^\[\]]+),([^\[\]]+)\]/g, "[[$1,$2]]").replace(/<>/g, "!=").replace(/(?<![<>!=])=(?!=)/g, "==").replace(/\bAND\b/g, "&&").replace(/\bOR\b/g, "||").replace(/\bNOT\b/g, "!").replace(/\bTRUE\b/g, "true").replace(/\bFALSE\b/g, "false").replace(/&(?!&)(?<!&&)/g, "+").replace(/\^/g, "**"))).join("");
export const run = (src, { input = [], vars = {}, call } = {}) => { const out = [], q = [...input], js = []; let fn = 0;
  for (const raw of src.trim().split("\n")) { const l = raw.replace(/\/\/.*$/, "").trim(); let m; if (!l || l === "THEN") continue;
    if ((m = l.match(/^DECLARE (.+?) ?: ?(.+)$/))) js.push(m[1].split(",").map((v) => (v = v.trim(), /^ARRAY/.test(m[2]) ? `var ${v} = typeof ${v} === "undefined" || !${v} ? {} : ${v};` : fn ? `var ${v};` : "")).join(""));
    else if ((m = l.match(/^CONSTANT (\w+) ?(?:←|=) ?(.+)$/))) js.push(`${m[1]} = ${ex(m[2])};`);
    else if ((m = l.match(/^FOR (\w+) ← (.+?) TO (.+?)(?: STEP (.+))?$/))) js.push(`for (${m[1]} = ${ex(m[2])}; (${ex(m[4] || "1")}) > 0 ? ${m[1]} <= ${ex(m[3])} : ${m[1]} >= ${ex(m[3])}; ${m[1]} += ${ex(m[4] || "1")}) { _t();`);
    else if (/^(NEXT|ENDWHILE|ENDIF)\b/.test(l)) js.push("}"); else if (/^END(FUNCTION|PROCEDURE)$/.test(l)) { js.push("}"); fn--; }
    else if ((m = l.match(/^WHILE (.+?)(?: DO)?$/))) js.push(`while (${ex(m[1])}) { _t();`); else if (l === "REPEAT") js.push("do { _t();"); else if ((m = l.match(/^UNTIL (.+)$/))) js.push(`} while (!(${ex(m[1])}));`);
    else if ((m = l.match(/^IF (.+?)(?: THEN)?$/))) js.push(`if (${ex(m[1])}) {`); else if (l === "ELSE") js.push("} else {");
    else if ((m = l.match(/^(FUNCTION|PROCEDURE) (\w+) ?(?:\((.*?)\))?(?: RETURNS \w+)?$/))) { fn++; js.push(`function ${m[2]}(${(m[3] || "").split(",").map((a) => a.replace(/BYREF|BYVAL/g, "").split(":")[0].trim()).join(",")}) {`); }
    else if ((m = l.match(/^RETURN (.+)$/))) js.push(`return ${ex(m[1])};`); else if ((m = l.match(/^CALL (\w+)(\(.*\))?$/))) js.push(`${m[1]}${ex(m[2] || "()")};`);
    else if ((m = l.match(/^INPUT (.+)$/))) js.push(`${ex(m[1])} = _in();`); else if ((m = l.match(/^OUTPUT (.+)$/))) js.push(`_out([${ex(m[1])}]);`);
    else if ((m = l.match(/^(.+?) ← (.+)$/))) js.push(`${ex(m[1])} = ${ex(m[2])};`); else throw new Error("pseudocode line not understood: " + l); }
  let t = 0; const box = { ...vars, _t: () => { if (++t > 2e5) throw new Error("loop does not end"); }, _in: () => { if (!q.length) throw new Error("ran out of input"); return q.shift(); }, _out: (a) => out.push(a.join("")), MOD: (a, b) => a % b, DIV: (a, b) => Math.trunc(a / b), LENGTH: (s) => s.length, UCASE: (s) => s.toUpperCase(), LCASE: (s) => s.toLowerCase(), SUBSTRING: (s, a, n) => s.substr(a - 1, n), ROUND: (x, p) => +x.toFixed(p), RANDOM: () => .5, INT: Math.floor, ...( {} ) };
  box.MID = box.SUBSTRING; box.LEFT = (s, n) => s.slice(0, n); box.RIGHT = (s, n) => s.slice(-n); vm.createContext(box); let value; try { vm.runInContext(js.join("\n"), box); if (call) value = vm.runInContext(call, box); } catch (e) { throw new Error(e.message + "\n" + js.join("\n")); } return { out, vars: box, left: q.length, value }; };
