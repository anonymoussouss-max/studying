// Short, repeatable worked examples. Everything is computed locally from the same
// givens, with full precision retained between steps.
window.KgMoleCoach = function (M, redraw) {
  const fmt = x => String(+x.toFixed(6));
  const step = (ask, unit, value, why, hint, work, trap) =>
    ({ ask, unit, value, why, hint, work, trap });
  const lessons = [
    ['Start from zero', 'What is a mole?', i => {
      const m = [18, 44, 32, 40][i % 4], name = ['H₂O', 'CO₂', 'O₂', 'NaOH'][i % 4];
      const n = 2 + (i % 9), mass = m * n;
      return { given: `One mole of ${name} weighs ${m} g.`, steps: [
        step(`How much do ${n} moles weigh?`, 'g', mass,
          'A dozen means 12 things. A mole means about 6.022 × 10²³ things. Each substance has its own mass for one mole.',
          `Imagine ${n} packets, each weighing ${m} g. Add their masses.`, `${n} mol × ${m} g/mol = ${mass} g`),
        step(`Now go backwards. How many moles are in ${mass + m} g of ${name}?`, 'mol', n + 1,
          'Count how many one-mole packets fit in the total mass.', 'Divide the total grams by the grams in one mole.',
          `${mass + m} g ÷ ${m} g/mol = ${n + 1} mol`, [m * (mass + m), 'Multiplication gives mass when you know moles. Here you already have mass, so divide.'])
      ] };
    }],
    ['Build the basics', 'Read a chemical formula', i => {
      const [name, a, b, count, symbol] = [['KClO₃', 39 + 35.5, 16, 3, 'O'], ['Mg(OH)₂', 24, 17, 2, 'OH'], ['CO₂', 12, 16, 2, 'O'], ['Ca(OH)₂', 40, 17, 2, 'OH']][i % 4];
      const mass = a + b * count;
      return { given: `${name} · ${['K = 39, Cl = 35.5, O = 16','Mg = 24, O = 16, H = 1','C = 12, O = 16','Ca = 40, O = 16, H = 1'][i % 4]}`, steps: [
        step(`How many copies of ${symbol} appear in one formula unit?`, '', count,
          'The small number at the lower right multiplies the atom or bracket just before it.', 'Look at the last small number.',
          `${name} contains ${count} copies of ${symbol}.`),
        step(`What does ${symbol} contribute to the molar mass?`, 'g/mol', b * count,
          symbol === 'OH' ? 'One OH group contributes 16 + 1 = 17 g/mol.' : 'Each oxygen atom contributes 16 g/mol.',
          'Multiply the number of copies by the mass of one copy.', `${count} × ${b} = ${b * count} g/mol`),
        step(`What is the molar mass of ${name}?`, 'g/mol', mass,
          `The rest of the formula contributes ${a} g/mol.`, 'Add the two contributions.',
          `${a} + ${b * count} = ${mass} g/mol`)
      ] };
    }],
    ['Build the basics', 'Use a reaction ratio', i => {
      const n = [6, 3, 9, 1.5, 12, 4.5, 4][i % 7];
      return { given: '2 KClO₃ → 2 KCl + 3 O₂', steps: [
        step('For every 3 mol of O₂ formed, how many moles of KClO₃ react?', 'mol', 2,
          'The large numbers in front are a recipe in moles. Small numbers inside formulas describe atoms.',
          'Read the number before KClO₃.', '2 mol KClO₃ gives 3 mol O₂.'),
        step(`How much KClO₃ gives ${n} mol of O₂?`, 'mol', n * 2 / 3,
          'Start with the substance you know. Put it at the bottom of the ratio so its units cancel.',
          'Divide the oxygen amount by 3, then multiply by 2.', `${n} mol O₂ × (2 mol KClO₃ / 3 mol O₂) ≈ ${fmt(n * 2 / 3)} mol KClO₃`,
          [n * 1.5, 'That ratio runs from KClO₃ to oxygen. You are going back from oxygen, so flip it.'])
      ] };
    }],
    ['Your worksheet', 'Gas volume to mass', i => {
      const p = [12, 3, 6, 9, 4][i % 5], t = [600, 300, 400, 500][i % 4], v = 8.2 * (2 + i % 7);
      const gas = p * v / (0.082 * t), salt = gas * 2 / 3;
      return { given: `2 KClO₃ → 2 KCl + 3 O₂ · ${fmt(v)} L O₂ at ${p} atm and ${t - 273} °C. Find the mass of KClO₃. Use R = 0.082 L·atm/(mol·K).`, steps: [
        step('What is the temperature in kelvin?', 'K', t, 'The gas law uses absolute temperature. We’ll use the classroom approximation 273.',
          'Add 273 to the Celsius temperature.', `${t - 273} + 273 = ${t} K`, [t - 273, 'That is still Celsius. Add 273 first.']),
        step('How many moles of oxygen are in that volume?', 'mol', gas, 'Volume alone cannot tell us the amount because pressure and temperature change the space a gas occupies.',
          'PV = nRT. Divide both sides by RT to leave n alone.', `n = (${p} × ${fmt(v)}) ÷ (0.082 × ${t}) ≈ ${fmt(gas)} mol O₂`,
          [v / 22.4, '22.4 L per mole applies at 0 °C and 1 atm. Here the conditions differ, so use PV = nRT.']),
        step('How many moles of KClO₃ correspond to that oxygen?', 'mol', salt, 'The equation pairs 3 moles of O₂ with 2 moles of KClO₃.',
          'Multiply the oxygen amount by 2/3.', `${fmt(gas)} × 2/3 ≈ ${fmt(salt)} mol KClO₃`,
          [gas * 1.5, 'You flipped the ratio. The amount of KClO₃ should be smaller than the amount of oxygen.']),
        step('What mass of KClO₃ does that represent?', 'g', salt * 122.5, 'One mole weighs 39 + 35.5 + 3 × 16 = 122.5 g.',
          'Multiply moles by grams per mole. Keep the fraction until the end.', `${fmt(salt)} mol × 122.5 g/mol ≈ ${fmt(salt * 122.5)} g`)
      ] };
    }],
    ['Your worksheet', 'Neutralisation in a beaker', i => {
      const v = [2.5, 1.5, 3, 0.5, 2][i % 5], c = 3.65 * (1 + i % 4), g = v * c, acid = g / 36.5;
      const mg = [870, 580, 725, 290, 435, 1160, 1450][i % 7], base = mg / 1000 / 58, portions = acid / (2 * base);
      return { given: `${v} L of solution contains ${fmt(c)} g HCl per litre. Each lab portion contains ${mg} mg Mg(OH)₂. Find the minimum number of whole portions. This is a chemistry model only.`, steps: [
        step('How many grams of HCl are in the entire beaker?', 'g', g, '“Per litre” tells you the mass in just one litre.',
          'Multiply the number of litres by the grams in each litre.', `${v} L × ${fmt(c)} g/L = ${fmt(g)} g HCl`),
        step('How many moles of HCl is that?', 'mol', acid, 'One mole of HCl weighs 1 + 35.5 = 36.5 g.',
          'Divide grams by grams per mole.', `${fmt(g)} g ÷ 36.5 g/mol = ${fmt(acid)} mol HCl`),
        step('How many moles of Mg(OH)₂ are needed?', 'mol', acid / 2,
          'Mg(OH)₂ + 2 HCl → MgCl₂ + 2 H₂O. Each Mg(OH)₂ has two OH groups, so one neutralises two HCl.',
          'Divide the HCl amount by two.', `${fmt(acid)} ÷ 2 = ${fmt(acid / 2)} mol Mg(OH)₂`),
        step('How many grams of Mg(OH)₂ are in one portion?', 'g', mg / 1000, '1 g contains 1000 mg.',
          'Divide the milligrams by 1000.', `${mg} mg ÷ 1000 = ${fmt(mg / 1000)} g`),
        step('How many moles of Mg(OH)₂ are in one portion?', 'mol', base, 'Mg(OH)₂ weighs 24 + 2 × (16 + 1) = 58 g per mole.',
          'Divide the portion mass in grams by 58.', `${fmt(mg / 1000)} ÷ 58 = ${fmt(base)} mol`),
        step('How many whole lab portions cover the required amount?', 'portions', Math.ceil(portions - 1e-9),
          'Divide the total moles needed by the moles in one portion. A fraction of a portion requires another whole one.',
          'Round up only at the very end.', `${fmt(acid / 2)} ÷ ${fmt(base)} ≈ ${fmt(portions)} → ${Math.ceil(portions - 1e-9)} whole lab portions`)
      ] };
    }]
  ];

  const state = () => M.L.moleCoach;
  const btn = (a, label, value = '', primary = false) =>
    `<button type="button" class="${primary ? 'kl-primary' : 'kl-ghost'}" data-a="mc${a}" data-v="${value}">${label}</button>`;
  const current = s => lessons[s.lesson][2](s.variant);
  function update(patch) {
    M.L.moleCoach = { ...state(), ...patch };
    M.save?.();
    redraw();
  }
  function begin(lesson, variant, solo = false) {
    update({ open: true, lesson, variant, solo, index: 0, help: 0, feedback: '', solved: false, worked: [] });
  }
  Object.assign(M.ACTIONS, {
    mcopen: () => state() ? update({ open: true }) : begin(0, 0),
    mcpause: () => update({ open: false }),
    mclesson: b => begin(+b.dataset.v, 0),
    mcagain: () => begin(state().lesson, state().variant + 1),
    mcsolo: () => begin(state().lesson, state().variant + 1, true),
    mcguide: () => begin(state().lesson, state().variant),
    mchelp: () => update({ help: Math.min(2, state().help + 1), feedback: '' }),
    mcnext: () => {
      const s = state(), q = current(s).steps[s.index];
      if (!q || (!s.solved && s.help < 2)) return;
      update({ index: s.index + 1, worked: [...s.worked, q.work], help: 0, solved: false, feedback: '' });
    }
  });
  M.FORMS.mcanswer = ({ value }) => {
    const s = state(), steps = current(s).steps, q = s.solo ? steps.at(-1) : steps[s.index];
    if (!q || s.solved || s.help >= 2) return;
    const raw = String(value ?? '').trim().replace('−', '-');
    const parts = raw.split('/').map(x => x.trim());
    const valid = parts.length <= 2 && parts.every(x => /^(?:\d+\.?\d*|\.\d+)$/.test(x));
    const n = valid ? Number(parts[0]) / (parts.length === 2 ? Number(parts[1]) : 1) : NaN;
    if (!Number.isFinite(n)) return update({ feedback: 'Enter a number or fraction, like 0.5 or 1/2. The unit is already shown.' });
    const close = v => Math.abs(v - n) <= (Number.isInteger(v) ? 1e-8 : Math.abs(v) * 0.005);
    if (close(q.value)) {
      if (s.solo) return update({ solo: false, index: steps.length, worked: steps.map(x => x.work), feedback: '' });
      return update({ solved: true, feedback: '' });
    }
    if (s.solo) return update({ feedback: 'Try again, or walk through this exact example one step at a time.' });
    const feedback = q.trap && close(q.trap[0]) ? q.trap[1] : q.hint;
    update({ help: 1, feedback });
  };
  function render() {
    const s = state();
    if (!s?.open) return `<div class="kl-row" style="flex-wrap:wrap;gap:12px;padding-block:8px">
      <div style="flex:1 1 210px"><b>Mole Concept · Learn with Iroha</b><p class="kl-small">One step at a time. No timer, grades or streaks.</p></div>
      ${btn('open', s ? 'Resume Mole Concept' : 'Start from zero', '', true)}</div>`;
    const lesson = lessons[s.lesson], example = current(s), q = example.steps[s.index];
    const row = 'class="kl-row" style="flex-wrap:wrap;gap:8px"';
    const ready = s.solved || s.help === 2;
    return `<section class="kl-card kl-stack" data-kg="subject-focus" aria-label="Mole Concept practice">
      <div ${row}><p class="kl-eyebrow" style="flex:1">MOLE CONCEPT · IROHA</p>${btn('pause', 'Save & pause')}</div>
      <h3>${lesson[1]}</h3>
      <details><summary style="cursor:pointer">Choose a skill or worksheet problem</summary>
        <div class="kl-stack" style="padding-block:12px">${lessons.map(([group, title], i) =>
          btn('lesson', group + ' · ' + title, i, i === s.lesson)).join('')}</div></details>
      <p style="padding:12px 16px;border-inline-start:3px solid #ad8952;background:rgba(173,137,82,.09);line-height:1.6">${example.given}</p>
      ${s.worked.length ? `<div class="kl-small"><b>Your working</b>${s.worked.map(w => `<div style="padding-block:3px;overflow-wrap:anywhere">${w}</div>`).join('')}</div>` : ''}
      ${s.solo ? `<p class="kl-eyebrow">TRY IT YOURSELF</p>
        <p>${s.lesson === 3 ? 'Use 122.5 g/mol for KClO₃ and 273 for the Celsius conversion.' : 'Use 36.5 g/mol for HCl and 58 g/mol for Mg(OH)₂.'}</p>
        <p aria-live="polite">${s.feedback}</p>
        <form data-f="mcanswer" ${row}><input style="min-width:0;flex:1 1 120px" name="value" aria-label="Final answer" placeholder="Final answer" required>
        <b>${example.steps.at(-1).unit}</b><button class="kl-primary">Check answer</button>${btn('guide', 'Walk me through it')}</form>` :
        q ? `<p class="kl-eyebrow">STEP ${s.index + 1} OF ${example.steps.length}</p>
        <h3>${q.ask}</h3><p>${q.why}</p>
        <div aria-live="polite">${ready ? `<b>${s.solved ? 'That works.' : 'Worked step'}</b><p>${q.work}</p>` : s.help || s.feedback ? `<p>${s.feedback || q.hint}</p>` : ''}</div>
        ${ready ? btn('next', s.index + 1 === example.steps.length ? 'See the full solution' : 'Next step', '', true) :
          `<form data-f="mcanswer" ${row}><input style="min-width:0;flex:1 1 120px" name="value" aria-label="Answer in ${q.unit || 'numbers'}" autocomplete="off" placeholder="Number or fraction" required>
          <b>${q.unit}</b><button class="kl-primary">Check step</button>${btn('help', s.help ? 'Show the working' : 'Give me a hint')}</form>`}` :
        `<h3>You’ve worked through the whole problem.</h3><p>Try another with different numbers, or leave it here for today.</p>
        <div ${row}>${btn('again', 'Try a similar one', '', true)}${s.lesson >= 3 ? btn('solo', 'Try without steps') : ''}${btn('lesson', 'Repeat this example', s.lesson)}${lessons[s.lesson + 1] ? btn('lesson', lessons[s.lesson + 1][1], s.lesson + 1) : ''}</div>`}
    </section>`;
  }
  return { render, active: () => !!state()?.open };
};
