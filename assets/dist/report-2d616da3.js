(function(){const{esc:s,date:f}=window.NX,b={tick:"\u2713",cross:"\u2717",bod:"BOD",rep:"REP",irrelevant:"IRR",caret:"^",ecf:"ECF"},g={tick:"Credited",cross:"Not credited",bod:"Benefit of the doubt",rep:"Repetition",irrelevant:"Irrelevant",caret:"Something missing here",ecf:"Error carried forward"};function w(c,t){const e=String(c||""),r=[];let i="";for(let a=0;a<e.length;a++){const o=e[a];if(/\s/.test(o)){if(i.endsWith(" "))continue;i+=" ",r.push(a)}else i+=o.toLowerCase(),r.push(a)}const l=[];t.forEach((a,o)=>{const n=String(a.excerpt||"").trim().replace(/\s+/g," ").toLowerCase();if(n.length<2)return;let d=0,m=-1;for(;(m=i.indexOf(n,d))!==-1;){const u=r[m],v=r[m+n.length-1]+1;if(!l.some(k=>u<k.e&&v>k.s)){l.push({s:u,e:v,k:o,mark:a.mark});break}d=m+1}}),l.sort((a,o)=>a.s-o.s);let p="",h=0;for(const a of l)p+=s(e.slice(h,a.s)),p+=`<mark data-k="${s(a.mark)}">${s(e.slice(a.s,a.e))}</mark><sup class="pen" aria-label="${s(g[a.mark]||a.mark)}, note ${a.k+1}">${b[a.mark]||"\u2022"}${a.k+1}</sup>`,h=a.e;return p+s(e.slice(h))}const $=(c,t)=>c&&c.length?`<ul class="${t||""}">${c.map(e=>`<li>${s(e)}</li>`).join("")}</ul>`:'<p class="annot-empty">None.</p>';function y(c,t){const e=t.report||{},r=e.max_marks||t.max_marks,i=e.marks_awarded??t.marks_awarded??0,l=r?Math.round(i/r*100):0,p=Array.isArray(e.annotations)?e.annotations:[],h=t.answer_text||e.transcript||"",a=[t.subject,t.paper,t.question_label?"Question "+t.question_label.replace(/^Q/i,""):""].filter(Boolean).join(" \xB7 "),o=(e.criteria||[]).map(n=>`<tr><td>${s(n.name)}</td><td>${s(n.awarded)} / ${s(n.max)}</td><td>${s(n.comment)}</td></tr>`).join("");c.innerHTML=`
    <article class="sheet" aria-label="Examiner report">
      <header class="sheet-head">
        <div class="sheet-mast"><span class="sheet-kind">Examiner Report</span>
          <span class="sheet-meta">${s(t.student_code||"")}${t.student_code?" \xB7 ":""}${s(f(t.created_at))}${t.id&&!t.sample?" \xB7 "+s(String(t.id).slice(0,8)):""}</span></div>
        <h3 class="sheet-title">${s(a||"Answer report")}</h3>
        ${t.question?t.question.length>700?`<details class="sheet-ql"><summary>${s(t.question.slice(0,140).trim())}\u2026 <b>Read the whole question</b></summary><p class="sheet-q">${s(t.question)}</p></details>`:`<p class="sheet-q">${s(t.question)}</p>`:""}
        ${e.demo||t.is_demo?'<span class="sheet-demo">Preview report</span>':t.sample?'<span class="sheet-demo">Sample report</span>':""}
      </header>
      <div class="sheet-score">
        <div class="score" aria-label="${s(i)} out of ${s(r)} marks"><b>${s(i)}</b><span>/ ${s(r)}</span></div>
        <div>
          <p class="band">${s(e.band||"")}</p>
          <div class="meter" role="img" aria-label="${l} percent"><i style="width:${l}%"></i></div>
          <p class="score-sub"><span>${l}%</span><span ${e.by==="person"?"hidden ":""}class="${e.confidence==="low"?"conf-low":""}">Marking confidence: ${s(e.confidence||"\u2014")}</span></p>
        </div>
      </div>
      ${t.review?`<section class="sheet-sec"><div class="review-box"><b>Second look: ${s(t.review.marks_awarded)} / ${s(r)}</b>${t.review.comment?`<p>${s(t.review.comment)}</p>`:""}</div></section>`:""}
      ${e.key_messages&&e.key_messages.length?`<section class="sheet-sec"><h4>Key messages</h4>${$(e.key_messages)}</section>`:""}
      <section class="sheet-sec"><h4>General comments</h4><p>${s(e.general_comment||"")}</p></section>
      ${o?`<section class="sheet-sec"><h4>Mark breakdown</h4><div class="crit-wrap"><table class="crit"><thead><tr><th>Part / criterion</th><th>Marks</th><th>Examiner comment</th></tr></thead><tbody>${o}</tbody></table></div></section>`:""}
      <section class="sheet-sec"><h4>Your answer, marked</h4>
        ${e.transcript&&!t.answer_text?'<p class="transcript-note">Read from your handwriting. If a word was read wrongly, type that part and send it again.</p>':""}
        <div class="annot">
          <div class="annot-text">${h?w(h,p):'<span class="annot-empty">Answer not shown.</span>'}</div>
          <ol class="annot-margin">${p.map((n,d)=>`<li><b>${b[n.mark]||"\u2022"}${d+1}</b><span>${s(n.note)}</span></li>`).join("")||'<li><span class="annot-empty">No margin notes.</span></li>'}</ol>
        </div>
      </section>
      <section class="sheet-sec sheet-two">
        ${e.by==="person"?"":`<div><h4>Credited</h4>${$(e.credited,"list-ticks")}</div>`}
        <div><h4>Needed for more marks</h4>${$(e.missed,"list-miss")}</div>
      </section>
      ${e.basic_errors&&e.basic_errors.length?`<section class="sheet-sec"><h4>Errors to fix <small>(${e.basic_errors.length})</small></h4><ul class="errs">${e.basic_errors.map(n=>{const[d,m]=String(n).split(/\s*(?:->|→)\s*/);return`<li>${m?`<s>${s(d)}</s><b>${s(m)}</b>`:s(d)}</li>`}).join("")}</ul></section>`:""}
      <section class="sheet-sec"><h4>How to improve</h4>${e.improve&&e.improve.length?`<ol>${e.improve.map(n=>`<li>${s(n)}</li>`).join("")}</ol>`:'<p class="annot-empty">Nothing to add.</p>'}</section>
      ${e.model_answer?`<section class="sheet-sec"><h4>Model answer</h4><div class="model-box">${s(e.model_answer)}</div></section>`:""}
      ${e.flags&&e.flags.length&&!e.demo?`<section class="sheet-sec"><h4>Check these yourself</h4><div class="flags">${e.flags.map(n=>`<span>${s(n)}</span>`).join("")}</div></section>`:""}
      ${window.NX_SHARE&&!e.demo&&r?`<div class="sheet-sh"><button class="btn btn-line btn-sm" type="button" data-share='${s(JSON.stringify({big:t.review?t.review.marks_awarded:i,of:r,title:"marks on one answer.",line:"Marked line by line on YourExaminer"}))}'>Share this mark</button></div>`:""}<footer class="sheet-foot"><span>Checked by YourExaminer${e.by==="person"?", marked by hand":t.sample?"":" with Y-Star"}</span><span>Marks are a guide to practise with, not official results. Teachers can review any mark.</span></footer>
    </article>`}window.NX_REPORT={render:y,annotate:w}})();
