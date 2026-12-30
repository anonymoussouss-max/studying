// Saved separately from timed practice. Only the classroom grades long-term recall.
window.KgPaths = function (M, redraw, api) {
  const { CH_LIST, esc, today, ensureBank, filterPool, normQuestion, checkAnswer, reviewSources } = api;
  const extras = {
    Maths: [['m-linear-programming','Linear Programming'],['m-logarithms','Logarithms'],['m-inequalities','Inequalities']],
    Chemistry: [['c-grignard','Grignard Reagents'],['c-everyday-life','Chemistry in Everyday Life'],['c-aromatic','Aromatic Compounds'],['c-mechanism','Reaction Mechanisms']]
  };
  const chapters = new Map();
  for (const [subject, rows] of Object.entries(CH_LIST)) {
    for (const [id,title] of [...rows, ...(extras[subject] || [])]) chapters.set(id, {subject,title});
  }
  const root = () => M.L.chapterPaths ||= { progress: {} };
  const current = () => root().progress[root().id];
  const active = () => !!M.L.chapterPaths?.open && chapters.has(root().id) && !!current();
  const save = () => { M.save?.(); redraw(); };
  const row = 'class="kl-row" style="flex-wrap:wrap;gap:10px"';
  const button = (a,label,primary=false) => `<button type="button" data-a="zp${a}" class="${primary?'kl-primary':'kl-btn'}">${esc(label)}</button>`;
  const due = s => s.next && s.next <= today() && s.lastTested !== today() && !(s.snooze > today());
  const reviews = () => (M.L.skills || []).filter(s => s.pathIdea && due(s));
  function complete(id, part, title, idea) {
    const key = 'path-' + id + '-' + part;
    const list = M.L.skills ||= [];
    if (!chapters.has(id) || list.some(s => s.id === key)) return;
    const {subject} = chapters.get(id), d = today();
    list.push({ id:key, name:title, subj:subject, ch:id, lectures:[], made:d, next:M.add(d,1),
      strength:'new', pathIdea:idea.slice(0,350) });
  }
  function teach(title, idea, question, context='') {
    window.__irohaAsk?.(`Iroha, teach me ${title} from zero. Use one concrete example, explain the symbols, then ask one tiny question and wait. No spoilers or grading. If I struggle, simplify it. Current idea: ${idea}. Current task: ${question}. ${context}`);
  }
  function example(id,s) {
    const [idea,ask,work,answer] = window.KgPathLessons[id];
    const n = 3 + (s.round * 3 + Math.min(s.step,2)) % 6;
    return { idea, ask:ask.replaceAll('@',n), work:work.replaceAll('@',n), a:answer(n) };
  }
  function reset(s) {
    Object.assign(s,{hint:false,wrong:false,shown:false,correct:false});
  }
  function open(id) {
    if (!chapters.has(id)) return;
    if (id === 'c-mole-concept') { root().open=false; return M.ACTIONS.mcopen(); }
    const r = root();
    r.open=true;
    r.id=id;
    r.progress[id] ||= {step:0, round:0, seen:[]};
    save();
  }
  M.FORMS.zpselect = ({chapter}) => open(chapter);
  const slides = () => window.KgSlideLessons?.[root().id];
  const slideState = () => current().slide;
  function slideAnswer({value}) {
    const st=slideState(), lesson=slides();
    if (!st?.open || st.done || st.correct || st.revealed) return;
    const [,key,,,choices]=lesson.steps[st.index];
    const answer=String(value ?? '').trim().replace('−','-');
    if (!answer) return;
    const parts=answer.split('/').map(p=>p.trim());
    st.correct=choices ? answer===key : parts.length<=2 && parts.every(x=>/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(x))
      && Number(parts[0])/Number(parts[1] ?? 1)===key;
    st.wrong=!st.correct;
    save();
  }
  M.FORMS.zpslideanswer=slideAnswer;
  Object.assign(M.ACTIONS,{
    zpslide:()=>{
      const s=current();
      if (!s.slide || s.slide.done) s.slide={index:0};
      s.slide.open=true;
      save();
    },
    zpslideback:()=>{slideState().open=false; save();},
    zpslidehint:()=>{slideState().hint=true; save();},
    zpslidereveal:()=>{slideState().revealed=true; save();},
    zpslideteach:()=>{
      const lesson=slides(), step=lesson.steps[slideState().index];
      teach(lesson.title,lesson.idea,step[0],step[4]?.join(' / '));
    },
    zpslidenext:()=>{
      const st=slideState(), lesson=slides();
      if (!st.open || st.done || !(st.correct || st.revealed)) return;
      if (st.index+1===lesson.steps.length) {
        st.done=true;
        if (st.correct) complete(root().id,'slides',lesson.title,lesson.idea);
      } else current().slide={index:st.index+1,open:true};
      save();
    }
  });
  function slideCard() {
    const st=slideState(), lesson=slides();
    const [ask,key,hint,work,choices]=lesson.steps[st.index];
    const checked=st.correct || st.revealed;
    return `<section data-kg="subject-focus" class="kl-card kl-stack" style="overflow-wrap:anywhere">
      <div ${row}>${button('slideback','Back to chapter')}${button('pause','Save & pause')}</div>
      <p class="kl-eyebrow">FROM YOUR SLIDES · ${st.index+1} / ${lesson.steps.length}</p>
      <h3>${esc(lesson.title)}</h3><p class="kl-small">Adapted from ${esc(lesson.source)}</p>
      <p style="padding:14px;border-inline-start:3px solid #ad8952;background:#ad895215">${esc(lesson.idea)}</p>
      ${st.done ? `<p role="status">${st.correct?'You solved the last step. This idea is in your classroom review schedule.':'You saw the final solution. Try again when you feel ready.'}</p>${button('slide','Try again')}` :
        `<h3>${esc(ask)}</h3>
        ${checked ? `<p role="status"><b>${st.correct?'That works.':'Worked step'}</b> ${esc(work)}</p>
          ${button('slidenext',st.index+1===lesson.steps.length?'Finish':'Next step',true)}` :
          `<p aria-live="polite">${st.wrong?'Try once more. ':''}${st.hint || st.wrong ? esc(hint):''}</p>
          <form data-f="zpslideanswer" ${row}>
          ${choices ? choices.map(c=>`<label><input required type="radio" name="value" value="${esc(c)}"> ${esc(c)}</label>`).join('') :
            '<input name="value" required aria-label="Your answer" style="min-width:0;flex:1 1 130px" placeholder="Number or fraction">'}
          <button class="kl-primary">Check</button></form>
          <div ${row}>${button('slidehint','Hint')}${button('slidereveal','Show working')}</div>`}
        ${button('slideteach','Teach me this in Iroha chat')}`}
    </section>`;
  }
  let loading = false, error = '';
  async function bank(topic='') {
    if (loading) return;
    const id = root().id, s = current(), {subject} = chapters.get(id);
    loading=true;
    error='';
    redraw();
    try {
      const pair = window.KgPathPairs?.[id];
      const pool = pair ? pair.slice(1).map(([t,a,sol],i)=>({ch:id,t,a,sol,topic:pair[0],id:'primer-'+id+i}))
        : await ensureBank(subject);
      // The two p-block chapter IDs have a trailing hyphen in chemistry.json.
      const ids = id.startsWith('c-p-block-') ? [id,id+'-'] : [id];
      const raw = filterPool(pool, ids, 'all','all','all')
        .filter(b => b.id && b.sol && b.a != null && (!b.type || ['num','mcq'].includes(b.type)))
        .filter(b => !s.seen.includes(b.id))
        .map(b => b.ch === id ? b : {...b,ch:id});
      const {matches,summary} = await reviewSources(subject,[id],raw,true);
      raw.sort((a,b) => (a.lv || 0)-(b.lv || 0) || (matches[b.id] || 0)-(matches[a.id] || 0));
      const groups = new Map();
      for (const b of raw) {
        const q = normQuestion(b);
        if (!q.needsCrop && !q.graphOpts && Number.isFinite(q.a) && q.sol &&
            (q.type !== 'mcq' || q.opts?.[q.a])) {
          const label=String(b.topic || b.skill || chapters.get(id).title).slice(0,90);
          if (!groups.has(label)) groups.set(label,[]);
          groups.get(label).push(q);
        }
      }
      s.topics=[...groups.keys()];
      if (groups.size) {
        const label=groups.has(topic) ? topic : s.topics.find(t=>!s.passed?.includes(t)) || s.topics[0];
        const questions=groups.get(label);
        const q=questions[0];
        reset(s);
        s.bank={t:q.t, type:q.type, a:q.a, opts:q.type==='mcq'?q.opts:null, u:q.u, tol:q.tol, sol:q.sol, bid:q.bid,
          topic:label, sources:summary.notes+summary.modules+summary.dpp};
        s.step=4;
        s.demonstration=questions.length>1 && !s.studied?.includes(label);
        s.shown=s.demonstration;
        return;
      }
      error='No more solved questions available here. Try fresh numbers or ask Iroha for a new example.';
    } catch (_) { error='The question bank is unavailable. You can still practise the opening steps.'; }
    finally { loading=false; save(); }
  }
  Object.assign(M.ACTIONS,{
    zppause:()=>{ root().open=false; error=''; save(); },
    zphint:()=>{ current().hint=true; save(); },
    zpshow:()=>{ current().shown=true; save(); },
    zpreview:()=>M.startPathReview?.(reviews().slice(0,5).map(s=>s.id)),
    zpteach:()=>{
      const s=current(), q=example(root().id,s);
      teach(chapters.get(root().id).title,s.bank?.topic || q.idea,s.bank?.t || q.ask,
        s.bank?.opts?.join(' / ') || (s.wrong ? 'Help me find my mistake.' : ''));
    },
    zpnext:()=>{
      const s=current();
      if (s.step && !s.correct && !s.shown) return;
      if (s.bank) {
        const topic=s.bank.topic;
        const follow=s.demonstration;
        if (!(s.studied ||= []).includes(topic)) s.studied.push(topic);
        s.demonstration=false;
        if (!s.seen.includes(s.bank.bid)) s.seen.push(s.bank.bid);
        delete s.bank;
        s.step=3;
        if (follow) { reset(s); save(); return bank(topic); }
      } else if (s.step===2 && !s.correct) {
        s.round++; // a revealed answer gets another attempt with new numbers
      } else if (s.step<3) s.step++;
      reset(s);
      save();
    },
    zpagain:()=>{const s=current(); reset(s); s.round++; s.step=0; delete s.bank; error=''; save();},
    zpbank:()=>bank(),
    zptopic:b=>bank(current().topics[Number(b.dataset.v)])
  });
  M.FORMS.zpanswer = ({value})=>{
    const s=current(), id=root().id, q=example(id,s);
    if (s.correct || s.shown || !String(value ?? '').trim()) return;
    const raw=String(value).trim().replace('−','-');
    const parts=raw.split('/').map(x=>x.trim());
    const n=parts.length<=2 && parts.every(x=>/^-?(?:\d+\.?\d*|\.\d+)$/.test(x))
      ? Number(parts[0]) / Number(parts[1] ?? 1) : NaN;
    s.correct=Number.isFinite(n) && (s.bank ? checkAnswer(s.bank,String(n)) : Math.abs(n-q.a)<0.00001);
    s.wrong=!s.correct;
    if (s.correct && s.step===2) {
      complete(id,'intro',chapters.get(id).title+' · Foundations',q.idea);
      s.finished=true;
    }
    if (s.correct && s.bank?.topic) {
      const topic=String(s.bank.topic).slice(0,90);
      if (!(s.passed ||= []).includes(topic)) {
        s.passed.push(topic);
        complete(id,'bank-'+s.bank.bid,chapters.get(id).title+' · '+topic,topic);
      }
    }
    save();
  };
  function menu(){
    const r=M.L.chapterPaths, count=reviews().length;
    const options=Object.keys(CH_LIST).map(subject=>`<optgroup label="${esc(subject)}">${[...chapters].filter(([,c])=>c.subject===subject).map(([id,c])=>
      `<option value="${id}" ${r?.id===id?'selected':''}>${r?.progress[id]?.finished?'✓ ':''}${esc(c.title)}</option>`).join('')}</optgroup>`).join('');
    return `<div class="kl-stack" style="padding-block:14px;border-bottom:1px solid #ad895255">
      <p class="kl-eyebrow">START FROM ZERO · ${chapters.size} CHAPTERS</p>
      <h3>Learn with Iroha</h3><p class="kl-small">See one example, work through a step, then try it yourself. Each chapter saves your place.</p>
      <form data-f="zpselect" ${row}><select name="chapter" aria-label="Choose a chapter" style="flex:1 1 190px;min-width:0;max-width:100%">${options}</select><button class="kl-primary">Open path</button></form>
      ${count?button('review','Review with Iroha · '+count+' due · up to 5'):''}
    </div>`;
  }
  const pc=window.KgPhysicalPath?.(M,{root,current,save,complete,teach,esc,button,row});
  function render(){
    if (pc?.active()) return pc.render();
    if (slides() && slideState()?.open) return slideCard();
    const id=root().id, s=current(), q=example(id,s), b=s.bank;
    const ready=!s.step || s.shown || s.correct;
    const answer=b ? (b.opts?.[b.a] ?? b.a) : q.a;
    const skill=(M.L.skills || []).find(x=>x.id==='path-'+id+'-intro');
    const content=s.step===3 ? `<h3>First idea practised</h3>
      <p>${skill?'Classroom review · '+esc(skill.snooze>skill.next?skill.snooze:skill.next):''}</p>
      <p class="kl-small">Try a solved bank problem when you’re ready. Readable notes, DPPs and modules help rank matches.</p>
      <div ${row}>${loading?'Finding a problem…':button('bank','Explore solved topics',true)}${button('again','Practise again')}</div><p role="status">${esc(error)}</p>
      ${!loading && s.topics?.length ? '<div class="kl-stack">'+s.topics.map((t,i)=>
        `<button class="kl-ghost" data-a="zptopic" data-v="${i}">${s.passed?.includes(t)?'✓ ':''}${esc(t)}</button>`).join('')+'</div>' : ''}` :
      `<p style="padding:14px;border-inline-start:3px solid #ad8952;background:#ad895215">${esc(b ? 'Question bank · '+b.topic+' · '+b.sources+' readable source entries checked' : q.idea)}</p>
      <h3>${esc(b?.t || q.ask)}</h3>
      ${ready?`<div role="status"><b>${s.correct?'That works.':'Worked example'}</b><p>${esc(b?.sol || q.work)} → ${esc(String(answer))}</p></div>
        ${button('next',b?(s.demonstration?'Try this topic':'Return to path'):s.step===0?'Try with help':s.step===1?'Try on your own':s.correct?'Finish this step':'Try fresh numbers',true)}`:
        `<div aria-live="polite">${s.wrong?'Let’s take it one move at a time. ':''}${!b && (s.step===1 || s.hint || s.wrong)?'Set up '+esc(q.work):''}</div>
        <form data-f="zpanswer" ${row}>${b?.type==='mcq' ? b.opts.map((o,i)=>`<label><input type="radio" required name="value" value="${i}"> ${esc(o)}</label>`).join(''):
        `<input aria-label="Answer" style="min-width:0;flex:1 1 125px" required name="value" placeholder="Number or fraction">${esc(b?.u || '')}`}
        <button class="kl-primary">Check</button></form><div ${row}>${!b && s.step===2 && !s.hint ? button('hint','Hint'):''}${button('show','Show working')}</div>`}`;
    return `<section data-kg="subject-focus" class="kl-card kl-stack" style="overflow-wrap:anywhere">
      <div ${row}><span class="kl-eyebrow" style="flex:1">${esc(chapters.get(id).title)}</span>${button('pause','Save & pause')}</div>
      ${pc?.entry() || ''}
      ${slides()?button('slide','From your slides · '+slides().title):''}
      <p class="kl-small">${['1 · Watch the method','2 · Guided practice','3 · Your turn','4 · Keep learning','Question bank'][s.step]}</p>
      ${content}<div>${button('teach','Teach me this in Iroha chat')}</div></section>`;
  }
  return {active,menu,render,complete,teach,chapters};
};
