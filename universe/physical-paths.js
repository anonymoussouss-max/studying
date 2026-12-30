// Each lesson produces a complete problem followed by a sequence of small numerical checks.
// Progress lives alongside the chapter's ordinary practice without overwriting it.
window.KgPhysicalPath = function (M, {root,current,save,complete,teach,esc,button,row}) {
  const course=()=>window.KgPhysicalCourses?.[root().id];
  const progress=()=>current().physical;
  function begin(index,variant=0,solo=false) {
    if (!course()?.lessons[index]) return;
    const s=current();
    s.physical={open:true,index,variant,solo,at:0,passed:s.physical?.passed || {}};
    save();
  }
  function problem(s) {
    const [page,title,idea,build]=course().lessons[s.index];
    const [given,...steps]=build(s.variant);
    const step=s.solo?steps.at(-1):steps[s.at];
    return {page,title,idea,given,steps,step};
  }
  function finish(s) {
    const {title,idea}=problem(s);
    s.passed[s.index]=true;
    complete(root().id,'pc-'+s.index,course().name+' · '+title,idea);
  }
  Object.assign(M.ACTIONS,{
    zppcopen:()=>{ if(!progress())return begin(0); progress().open=true; save(); },
    zppcback:()=>{progress().open=false; save();},
    zppcpick:b=>begin(Number(b.dataset.v)),
    zppcretry:()=>begin(progress().index,progress().variant+1),
    zppcsolo:()=>begin(progress().index,progress().variant+1,true),
    zppcguide:()=>begin(progress().index,progress().variant),
    zppchint:()=>{progress().hint=true; save();},
    zppcshow:()=>{progress().show=true; save();},
    zppcteach:()=>{
      const s=progress(), p=problem(s);
      const options = p.step?.[4];
      const question = (p.step?.[0] || 'Explain the solution.') + (options ? ' Options include ' + options.join(', ') + '.' : '');
      teach(p.title,p.idea,p.given+' '+question,
        s.solo?'Give only a first hint.':p.steps.slice(0,s.at).map(t=>t[3]).join(' '));
    },
    zppcnext:()=>{
      const s=progress();
      if (s.done || !(s.correct || s.show)) return;
      if (++s.at===problem(s).steps.length) {
        s.done=true;
        if (s.correct) finish(s);
      }
      s.correct=s.wrong=s.show=s.hint=false;
      save();
    }
  });
  M.FORMS.zppcanswer=({value})=>{
    const s=progress();
    if (!s.open || s.done || s.show || s.correct) return;
    const {step}=problem(s);
    const parts=String(value ?? '').replaceAll('−','-').split('/').map(v=>v.trim());
    const valid=parts.length<=2 && parts.every(v=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v));
    const n=valid?Number(parts[0])/Number(parts[1]??1):NaN;
    if (step[4] && (!Number.isInteger(n) || !step[4][n])) { s.wrong=true; save(); return; }
    s.correct=Number.isFinite(n) && Math.abs(step[1]-n)<=Math.max(1e-12,Number.isInteger(step[1])?0:Math.abs(step[1])*0.001);
    s.wrong=!s.correct;
    if(s.correct && s.solo){finish(s);s.done=true;}
    save();
  };
  const pick=(i,label)=>`<button type="button" class="kl-ghost" data-a="zppcpick" data-v="${i}">${esc(label)}</button>`;
  function render() {
    const c=course(),s=progress(),p=problem(s),q=p.step;
    const worked=(s.done?p.steps:p.steps.slice(0,s.at)).map(t=>`<p>${esc(t[3])}</p>`).join('');
    const done=`<p role="status">${s.passed[s.index]?'In your classroom review schedule.':'Try a fresh problem to schedule review.'}</p>
      <div ${row}>${s.index+1<c.lessons.length?pick(s.index+1,'Next · '+c.lessons[s.index+1][1]):''}
      ${button('pcretry','New example')}${button('pcsolo','Try independently')}</div>`;
    const input = q?.[4]
      ? q[4].map((label,index)=>`<label><input type="radio" name="value" value="${index}" required> ${esc(label)}</label>`).join('')
      : '<input name="value" required autocomplete="off" aria-label="Your answer" placeholder="Number or fraction" style="min-width:0;flex:1 1 120px">';
    const answer=s.done?done:`<h3>${esc(q[0])}</h3>
      ${s.correct || s.show ? `<div role="status"><b>${s.correct?'That works.':'Worked step'}</b> ${esc(q[3])}</div>
        ${button('pcnext',s.at+1===p.steps.length?'See full solution':'Next step',true)}` :
      `<div aria-live="polite">${s.wrong?'Check this part. ':''}${s.hint || s.wrong?esc(q[2]):''}</div>
        <form data-f="zppcanswer" ${row}>${input}<button class="kl-primary">Check</button></form>
        <div ${row}>${button('pchint','Hint')}${s.solo?button('pcguide','Walk me through it'):button('pcshow','Show working')}</div>`}`;
    return `<section data-kg="subject-focus" class="kl-card kl-stack" style="overflow-wrap:anywhere">
      <div ${row}>${button('pcback','Back to chapter')}${button('pause','Save & pause')}</div>
      <p class="kl-eyebrow">${esc(c.name)} · ${s.index+1} / ${c.lessons.length}</p>
      <details><summary>All lessons · ${Object.keys(s.passed).length} solved</summary>
      <div class="kl-stack">${c.lessons.map((l,i)=>pick(i,(s.passed[i]?'✓ ':'')+(i+1)+' · '+l[1])).join('')}</div></details>
      <h3>${esc(p.title)}</h3><small>Adapted from ${esc(c.source)} · p. ${esc(String(p.page))}</small>
      ${!s.solo || s.done?'<p>'+esc(p.idea)+'</p>':''}
      <p style="padding:14px;border-inline-start:3px solid #ad8952;background:#ad895215">${esc(p.given)}</p>
      <div class="kl-small">${s.done?'Full solution':s.solo?'Your turn':'Step '+(s.at+1)+' of '+p.steps.length}${worked}</div>
      ${answer}<div>${button('pcteach','Teach me this in Iroha chat')}</div></section>`;
  }
  return {active:()=>!!course() && !!progress()?.open,render,
    entry:()=>course()?button('pcopen',(progress()?'Resume':'Start')+' · '+course().lessons.length+' guided lessons',true):''};
};
