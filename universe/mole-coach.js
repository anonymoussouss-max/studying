// Short, repeatable worked examples. Everything is computed locally from the same
// givens, with full precision retained between steps.
window.KgMoleCoach = function (M, redraw, paths) {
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

  // Keep the original five IDs stable for people resuming a worksheet.
  const route = [];
  function add(lecture, time, title, build) {
    route.push(lessons.push(['Lecture ' + lecture, title, build, time]) - 1);
  }
  function include(id, lecture, time) {
    lessons[id][0] = 'Lecture ' + lecture;
    lessons[id][3] = time;
    route.push(id);
  }
  function choose(ask, why, hint, correct, others, work, i) {
    const choices = [...others];
    const value = i % (choices.length + 1);
    choices.splice(value, 0, correct);
    return { ...step(ask, '', value, why, hint, work), choices };
  }
  add(1, '44:00', 'What are we measuring?', i => {
    const item = ['water', 'milk', 'juice'][i % 3];
    return { given: `Imagine a bottle of ${item}. You can weigh it, measure the space it takes up, or count the particles inside it.`, steps: [
      choose('A balance shows 500 g of liquid. What did you measure?', 'Grams (g) and kilograms (kg) are units of mass. A balance measures mass.', 'Look at the unit g.', 'Mass', ['Volume', 'Particle count'], '500 g describes mass. Weight is a force and uses newtons.', i + 1),
      choose(`The label says ${i % 5 + 1} L. What does L tell you?`, 'A litre (L) measures how much space something occupies.', 'Think about the size of the bottle.', 'Volume', ['Mass', 'Number of atoms'], 'Litres describe volume. You need more information to convert litres into grams.', i + 2),
      choose('Which unit would a chemist use to count a huge collection of particles?', 'A particle is a single thing we are counting. It could be an atom or a group of atoms.', 'The unit has the same name as this chapter.', 'Mole (mol)', ['Litre (L)', 'Gram (g)'], 'Moles tell us the amount of a specified kind of particle.', i)
    ] };
  });
  add(1, '62:00', 'A dozen, then a mole', i => {
    const n = 2 + i % 4;
    return { given: 'A dozen is a group of 12. A mole is a much bigger group. The counting idea is the same.', steps: [
      step(`How many objects are in ${n} dozen?`, 'objects', 12*n, 'Each row contains one dozen. Count the rows, then multiply by 12.', 'One dozen gives 12 objects.', `${n} × 12 = ${12*n} objects`),
      step(`How many dozens make ${12*n} objects?`, 'dozen', n, 'Now you know the total and want the number of groups.', 'Divide by 12 objects per group.', `${12*n} ÷ 12 = ${n} dozen`),
      choose('One mole of helium atoms and one mole of water molecules have the same…', 'One mole is about 6.022 × 10²³ particles. That means 6.022 multiplied by 10 twenty-three times.', 'A dozen grapes and a dozen oranges have something in common.', 'Number of particles', ['Mass', 'Volume'], 'Both have the same count. Their individual particles have different masses.', i+2)
    ], dots: n };
  });
  add(1, '67:00', 'Atoms, molecules and ions', i => {
    const n = 2 + i % 5;
    return { given: 'An atom is one unit of an element. In a molecule, atoms are joined together. An ion is a charged particle.', steps: [
      choose('Look at Cl₂. What does the small 2 mean?', 'Cl is one chlorine atom. The small number after a symbol counts atoms within a single particle.', 'Think of a pair joined together.', 'Two atoms in one molecule', ['Two separate molecules', 'Two grams'], 'Cl₂ is one molecule made from two Cl atoms.', i+1),
      step(`How many moles of chlorine atoms are in ${n} mol of Cl₂?`, 'mol', 2*n, 'Each molecule contains two atoms, so the number of atoms is twice the number of molecules.', 'Multiply the amount of molecules by 2.', `${n} mol Cl₂ × 2 = ${2*n} mol Cl atoms`),
      choose('What do we count in solid NaCl?', 'Solid salt has repeating positive sodium ions and negative chloride ions. NaCl gives the simplest ratio of these ions.', 'A repeating ionic structure is described by a formula unit.', 'Formula units', ['Separate NaCl molecules', 'Only neutral Na atoms'], 'One formula unit represents one Na⁺ and one Cl⁻.', i+2)
    ] };
  });
  add(1, '81:00', 'Count particles in groups', i => {
    const n = 7 + i % 6;
    return { given: `A sample contains ${fmt(n*0.6)} × 10²⁴ sodium atoms. Use the class approximation of 6 × 10²³ atoms per mole.`, steps: [
      step('How many groups of 10²³ fit into 10²⁴?', 'groups', 10, 'Increasing the exponent by one makes a power of ten ten times bigger.', 'Try 1000 ÷ 100 first.', '10²⁴ ÷ 10²³ = 10¹ = 10'),
      step(`Rewrite ${fmt(n*0.6)} × 10²⁴ as ___ × 10²³.`, '', n*6, 'Each large group is worth ten of the smaller ones.', 'Multiply the number in front by 10.', `${fmt(n*0.6)} × 10 = ${n*6}`),
      step('How many moles of sodium atoms is that?', 'mol', n, 'N is your particle count. Nₐ is the count in one mole. Divide to find how many groups fit.', `How many sixes fit in ${n*6}?`, `n = N / Nₐ = (${n*6} × 10²³) ÷ (6 × 10²³) = ${n} mol`)
    ] };
  });
  add(2, '05:20', 'Inside an atom', i => {
    const [name,z,a] = [['helium',2,4],['carbon',6,12],['oxygen',8,16],['chlorine',17,37]][i%4];
    return { given: `A neutral ${name} atom has atomic number Z = ${z} and mass number A = ${a}.`, steps: [
      step('How many protons does it have?', 'protons', z, 'Protons carry positive charge. Their number identifies the element.', 'Z counts protons.', `Z = ${z} protons`),
      step('How many neutrons are in the nucleus?', 'neutrons', a-z, 'Protons and neutrons together make up the mass number.', 'Subtract the protons from A.', `${a} − ${z} = ${a-z} neutrons`),
      step('How many electrons balance the charge?', 'electrons', z, 'Each electron has one negative charge. Neutral means the charges cancel.', 'Match the proton count.', `${z} positive charges balance ${z} negative charges.`)
    ] };
  });
  add(2, '30:30', 'Water by count and by mass', i => {
    const n = 1 + i%6;
    return { given: `Water is H₂O. For this sample the hydrogen contributes ${2*n} g and the oxygen contributes ${16*n} g.`, steps: [
      step('How many hydrogen atoms are in one water molecule?', 'atoms', 2, 'The small number belongs to H. No number after O means one oxygen.', 'Count the H atoms in H–O–H.', 'One H₂O molecule contains two H atoms and one O atom.'),
      step('What is the total mass?', 'g', 18*n, 'Add the mass of both elements.', 'Hydrogen mass plus oxygen mass.', `${2*n} + ${16*n} = ${18*n} g`),
      step('What percentage of this mass is hydrogen?', '%', 100/9, 'Percent means parts in a hundred. Divide the part by the whole, then multiply by 100.', 'Use the masses, not the number of atoms.', `${2*n} ÷ ${18*n} × 100 ≈ 11.11%. Oxygen supplies the remaining 88.89%.`)
    ] };
  });
  add(3, '11:55', 'From grams to atoms', i => {
    const mass = [28,14,112,84,7][i%5];
    return { given: `You have ${mass} g of iron. One mole of iron atoms weighs 56 g. Use Nₐ ≈ 6 × 10²³ mol⁻¹.`, steps: [
      step('How many moles of iron do you have?', 'mol', mass/56, 'A molar mass is the mass of one mole. The unit g/mol means grams per mole.', 'How many 56 g portions fit? A portion can be fractional.', `${mass} g ÷ 56 g/mol = ${mass/56} mol`),
      step('How many atoms is that? Give the number before × 10²³.', '× 10²³ atoms', 6*mass/56, 'To unpack groups into individual particles, multiply by the group size.', 'Multiply the previous answer by 6.', `${mass/56} × 6 × 10²³ = ${6*mass/56} × 10²³ atoms`)
    ] };
  });
  include(0, 3, '19:03');
  add(3, '40:06', 'Use density to find mass', i => {
    const v = i % 6 + 2;
    return { given: `A solid has volume ${v} cm³ and density 5.4 g/cm³. Density tells us how much mass fits in one unit of volume.`, steps: [
      choose('What does 5.4 g/cm³ mean?', 'Read the slash as “per”.', 'Imagine just one cube of volume 1 cm³.', 'Each cm³ weighs 5.4 g', ['Each gram occupies 5.4 cm³', 'The whole solid weighs 5.4 g'], 'Each cubic centimetre contributes 5.4 grams.', i+1),
      step('Find the mass of the entire solid.', 'g', v*5.4, 'You know how many cubes fit and the mass of each cube.', 'Multiply density by volume.', `5.4 g/cm³ × ${v} cm³ = ${fmt(v*5.4)} g`)
    ] };
  });
  add(4, '05:08', 'Why atomic masses have decimals', i => {
    const percent = 20 + i%6*10;
    return { given: `Isotopes are atoms of the same element with different neutron counts. In a model sample of 100 atoms, ${percent} have mass 10 u and the rest have mass 11 u. The symbol u is an atomic mass unit.`, steps: [
      step('How many atoms have mass 11 u?', 'atoms', 100-percent, 'The two groups together contain 100 atoms.', 'Subtract the lighter group from 100.', `100 − ${percent} = ${100-percent}`),
      step('What is the combined mass of all 100 atoms?', 'u', 1100-percent, 'Multiply each group size by the mass of one atom, then add.', 'Count the lighter atoms at 10 u and the heavier ones at 11 u.', `${percent} × 10 + ${100-percent} × 11 = ${1100-percent} u`),
      step('What is the average mass per atom?', 'u', (1100-percent)/100, 'The average must lie between 10 and 11.', 'Divide the combined mass by the count of atoms.', `${1100-percent} ÷ 100 = ${(1100-percent)/100} u`)
    ] };
  });
  include(1, 4, '35:54');
  add(4, '82:20', 'When can I use 22.4 L?', i => {
    const n = (i%5+1)/2;
    return { given: 'The space taken up by one mole of ideal gas depends on temperature and pressure. At 0 °C it is about 22.4 L at 1 atm, or 22.7 L at 1 bar.', steps: [
      choose('At 0 °C and 1 bar, which volume belongs to one mole?', 'Check the pressure unit before choosing a shortcut.', 'Look for bar in the two reference conditions.', '22.7 L', ['22.4 L', '1 L'], 'The 22.7 L value goes with 1 bar and 0 °C.', i+1),
      step(`At 0 °C and 1 atm, how many moles occupy ${fmt(22.4*n)} L?`, 'mol', n, 'Count the number of 22.4 L groups.', 'Divide the volume by 22.4 L/mol.', `${fmt(22.4*n)} ÷ 22.4 = ${n} mol`),
      choose('What if the gas is at 327 °C and 12 atm?', 'Neither reference condition matches. The gas law works with the supplied pressure and temperature.', 'Choose the rule with P and T.', 'Use PV = nRT', ['Divide by 22.4', 'Divide by 22.7'], 'Both conditions changed, so calculate n from the actual pressure, volume and temperature.', i)
    ] };
  });
  add(5, '29:11', 'Unpack PV = nRT', i => {
    const p = i%4+2;
    return { given: `An ideal gas occupies 12.3 L at ${p} atm and 27 °C. P is pressure, V volume, n moles, T absolute temperature. Use R = 0.082 L·atm/(mol·K).`, steps: [
      step('Convert the temperature to kelvin.', 'K', 300, 'Use the classroom approximation K = °C + 273.', 'Add 273.', '27 + 273 = 300 K'),
      step('Calculate the left side, PV.', 'L·atm', p*12.3, 'Letters next to each other mean multiplication.', 'Multiply pressure by volume.', `${p} × 12.3 = ${fmt(p*12.3)} L·atm`),
      step('Calculate RT, the amount of PV for one mole.', 'L·atm/mol', 24.6, 'Use the temperature in kelvin.', 'Multiply 0.082 by 300.', '0.082 × 300 = 24.6 L·atm/mol'),
      step('How many moles are present?', 'mol', p/2, 'PV equals n times RT. Divide both sides by RT to leave n alone.', 'Divide your PV result by your RT result.', `${fmt(p*12.3)} ÷ 24.6 = ${p/2} mol`)
    ] };
  });
  add(5, '53:17', 'Average molar mass of a gas mixture', i => {
    const n = 4 + i%5;
    return { given: `A mixture contains ${n} mol O₂ and ${10-n} mol N₂. Each mole weighs 32 g and 28 g respectively.`, steps: [
      step('What is the total mass?', 'g', 280+4*n, 'Find the mass of each gas separately and add them.', 'Multiply each mole count by its own molar mass.', `${n} × 32 + ${10-n} × 28 = ${280+4*n} g`),
      step('What is the average mass of one mole of this mixture?', 'g/mol', (280+4*n)/10, 'Divide the total grams by all the moles present.', 'There are 10 moles altogether.', `${280+4*n} ÷ 10 = ${(280+4*n)/10} g/mol`)
    ] };
  });
  add(6, '28:51', 'Balance before taking a ratio', i => ({
    given: 'KClO₃ → KCl + O₂. A balanced equation has the same number of atoms of each element on both sides.',
    steps: [
      step('Each KClO₃ has 3 oxygen atoms. Each O₂ has 2. What is the smallest positive total both can make?', 'atoms', 6, 'Count in threes on one side and twos on the other.', 'Compare 3, 6, 9 with 2, 4, 6.', 'Both lists reach 6.'),
      step('How many KClO₃ units supply those 6 oxygen atoms?', 'units', 2, 'Only change the large number in front of a formula.', 'Each unit supplies three.', '6 ÷ 3 = 2 units of KClO₃. This also requires 2 KCl.'),
      step('How many O₂ molecules contain the same 6 oxygen atoms?', 'molecules', 3, 'Oxygen gas comes in pairs.', 'Each pair takes two atoms.', '6 ÷ 2 = 3. The balanced equation is 2 KClO₃ → 2 KCl + 3 O₂.'),
      choose('Which quantities do the large numbers compare?', 'A large number counts copies of the formula that follows it.', 'We can count individual particles or mole-sized groups.', 'Moles', ['Grams', 'Temperatures'], 'Two moles of KClO₃ give three moles of O₂. Their masses per mole differ.', i)
    ]
  }));
  include(2, 6, '36:58');
  include(3, 6, '44:43');
  include(4, 6, '52:42');
  add(7, '05:38', 'Which reactant runs out?', i => {
    const n = i%5+1;
    return { given: `N₂ + 3 H₂ → 2 NH₃. You have ${n+1} mol N₂ and ${3*n} mol H₂. Think of one batch as one trip through this recipe.`, steps: [
      step('How many batches could the nitrogen supply?', 'batches', n+1, 'Each batch needs one mole of nitrogen.', 'Divide by its coefficient, 1.', `${n+1} ÷ 1 = ${n+1}`),
      step('How many batches could the hydrogen supply?', 'batches', n, 'Each batch needs three moles of hydrogen.', 'Divide by its coefficient, 3.', `${3*n} ÷ 3 = ${n}`),
      choose('Which reactant limits the production?', 'The smaller number of possible batches decides when the reaction stops.', 'Compare the two results, not the starting amounts.', 'H₂', ['N₂', 'Both run out together'], 'Hydrogen runs out first. One mole of nitrogen remains.', i+1),
      step('How much ammonia can form?', 'mol', 2*n, 'Each possible batch makes two moles of NH₃.', 'Double the smaller batch count.', `${n} × 2 = ${2*n} mol NH₃`)
    ] };
  });
  add(7, '31:02', 'Purity and yield', i => {
    const n = i%5+5;
    return { given: `A 10 g sample contains ${n} g of pure reactant. A complete reaction of that pure portion could produce 20 g of product. You collect ${2*n-2} g.`, steps: [
      step('What is the purity of the original sample?', '%', 10*n, 'Purity compares the useful starting material with the whole sample.', 'Divide pure mass by sample mass, then multiply by 100.', `${n} ÷ 10 × 100 = ${10*n}%`),
      step('What is the percentage yield?', '%', 10*n-10, 'Yield compares actual product with the predicted maximum.', 'Divide collected mass by theoretical product mass.', `${2*n-2} ÷ 20 × 100 = ${10*n-10}%`)
    ] };
  });
  add(8, '35:31', 'Two gases, two clues', i => {
    const n = 1+i%4;
    return { given: `Complete combustion of methane CH₄ and ethane C₂H₆ gives ${4*n} mol CO₂ and ${7*n} mol water. Let x and y be the starting moles of methane and ethane.`, steps: [
      step('How many CO₂ molecules come from each C₂H₆ molecule?', '', 2, 'Each carbon atom goes into one CO₂ molecule.', 'Count the carbon atoms.', `Carbon balance gives x + 2y = ${4*n}.`),
      step('How many H₂O molecules come from each C₂H₆ molecule?', '', 3, 'Each water molecule needs two hydrogen atoms.', 'Group the six hydrogen atoms into pairs.', `Hydrogen balance gives 2x + 3y = ${7*n}.`),
      step('Double the carbon equation and subtract the water equation. What is y?', 'mol', n, 'Both equations now contain 2x. Subtraction cancels it and leaves one y.', `Subtract ${7*n} from ${8*n}.`, `y = ${8*n} − ${7*n} = ${n} mol ethane.`),
      step('What is x?', 'mol', 2*n, 'Return to the carbon balance and subtract the carbon supplied by ethane.', 'x = total CO₂ − 2y.', `x = ${4*n} − 2 × ${n} = ${2*n} mol methane.`)
    ] };
  });
  add(9, '21:43', 'Trace carbon through combustion', i => {
    const n = i%5+1;
    return { given: `A ${6*n} g sample produces ${fmt(17.6*n)} g CO₂ on complete combustion. All its carbon ends up in CO₂.`, steps: [
      step('What is the molar mass of CO₂?', 'g/mol', 44, 'Carbon contributes 12 and each oxygen contributes 16.', 'Add 12 and twice 16.', '12 + 2 × 16 = 44 g/mol'),
      step('How many grams of that product are carbon?', 'g', 4.8*n, 'Of every 44 g of CO₂, 12 g is carbon.', 'Multiply the product mass by 12/44.', `${fmt(17.6*n)} × 12/44 = ${fmt(4.8*n)} g carbon`),
      step('What percentage of the original sample was carbon?', '%', 80, 'Use the original sample mass as the denominator.', 'Divide the carbon mass by sample mass and multiply by 100.', `${fmt(4.8*n)} ÷ ${6*n} × 100 = 80%`)
    ] };
  });
  add(9, '74:23', 'Simplest ratio or actual formula?', i => ({
    given: 'Glucose is C₆H₁₂O₆. Its molecular formula counts atoms in one molecule. Its empirical formula gives their simplest whole-number ratio.',
    steps: [
      step('What is the largest whole number that divides 6, 12 and 6?', '', 6, 'Divide all three subscripts by the same factor.', 'The largest possible factor is the smallest subscript here.', '6 : 12 : 6 becomes 1 : 2 : 1.'),
      choose('Which formula expresses that simplest ratio?', 'A subscript of one is normally left unwritten.', 'One C, two H and one O.', 'CH₂O', ['C₆H₁₂O₆', 'CHO'], 'CH₂O is the empirical formula. Six copies give the molecular formula of glucose.', i+2)
    ]
  }));
  add(10, '12:49', 'Build a formula from percentages', i => {
    const n = 2+i%5;
    return { given: `A compound is 40% C, about 6.67% H and the rest O. Use a 60 g sample and rounded masses of 24 g C, 4 g H and 32 g O. Its molar mass is ${30*n} g/mol.`, steps: [
      step('How many moles of C atoms are present?', 'mol', 2, 'The molar mass of carbon is 12 g/mol.', 'Divide grams by grams per mole.', '24 ÷ 12 = 2 mol C'),
      step('How many moles of H atoms?', 'mol', 4, 'Use individual H atoms because the formula counts atoms.', 'Use 1 g/mol for hydrogen atoms.', '4 ÷ 1 = 4 mol H'),
      step('How many moles of O atoms?', 'mol', 2, 'Use 16 g/mol for oxygen atoms.', 'Divide 32 by 16.', '32 ÷ 16 = 2 mol O. The ratio 2 : 4 : 2 reduces to CH₂O.'),
      step('How many CH₂O units make one molecule?', 'units', n, 'The empirical formula mass is 12 + 2 + 16 = 30. Compare the measured molar mass with this value.', 'Divide the given molar mass by 30.', `${30*n} ÷ 30 = ${n}. Each molecule has ${n} carbon, ${2*n} hydrogen and ${n} oxygen atoms.`)
    ] };
  });
  // Insert additional examples in teaching order without renumbering saved exercises.
  function after(id, ...args) {
    add(...args);
    const inserted = route.pop();
    route.splice(route.indexOf(id) + 1, 0, inserted);
  }
  after(9, 2, '13:58', 'How energy relates to mass', i => {
    const energy = [393, 180, 450, 810][i%4];
    return { given: `A system releases ${energy} kJ. The mass equivalent is tiny. Use E = Δm c², where c is the speed of light, about 3 × 10⁸ m/s.`, steps: [
      step('Convert the released energy to joules.', 'J', energy*1000, 'Kilo means a thousand. Use joules to get the mass in kilograms.', 'Multiply the kilojoules by 1000.', `${energy} kJ = ${energy*1000} J`),
      choose('How do we isolate the mass equivalent?', 'The energy is the mass change multiplied by c².', 'Undo multiplication by dividing.', 'E ÷ c²', ['E × c²', 'E ÷ c'], 'Δm = E ÷ c². Squaring 3 × 10⁸ gives 9 × 10¹⁶.', i+1),
      step('Give the coefficient of the mass equivalent in units of 10⁻¹² kg.', '× 10⁻¹² kg', energy/90, 'One unit of 10⁻¹² kg corresponds to 9 × 10⁴ J, or 90 kJ.', 'Divide the original energy in kJ by 90.', `${energy} ÷ 90 ≈ ${fmt(energy/90)}. The system loses that many trillionths of a kilogram.`)
    ] };
  });
  after(15, 5, '37:22', 'Find the density of a gas', i => {
    const [name, mass] = [['N₂',28],['O₂',32],['CO₂',44]][i%3];
    return { given: `At 0 °C and 1 atm, one mole of ideal ${name} occupies about 22.4 L and has a mass of ${mass} g.`, steps: [
      choose('Which calculation gives grams per litre?', 'The word “per” tells you what belongs underneath the fraction.', 'Put litres in the denominator.', 'Mass ÷ volume', ['Volume ÷ mass', 'Mass × volume'], 'Density = mass ÷ volume. The ideal gas law gives the same result through d = PM/(RT).', i+2),
      step('Calculate the gas density.', 'g/L', mass/22.4, 'Use the mass and volume of the same one-mole sample.', 'Divide the grams by 22.4.', `${mass} g ÷ 22.4 L ≈ ${fmt(mass/22.4)} g/L`)
    ] };
  });
  after(19, 7, '56:14', 'When molecules split apart', i => {
    const split = 2+i%7;
    return { given: `N₂O₄ → 2 NO₂. Start with 10 mol of N₂O₄. Only ${split} mol break apart. The fraction that breaks apart is called the degree of dissociation.`, steps: [
      step('What fraction of the original N₂O₄ splits?', '', split/10, 'Compare the amount that split with the amount you started with.', 'Divide the amount that reacted by 10.', `α = ${split}/10 = ${split/10}`),
      step('How much NO₂ forms?', 'mol', split*2, 'Each molecule that splits gives two smaller molecules.', 'Double only the part that split.', `2 × ${split} = ${2*split} mol NO₂`),
      step('How many total moles of gas are now present?', 'mol', 10+split, 'Include both the untouched molecules and the new ones.', 'Add unreacted N₂O₄ to the NO₂ formed.', `${10-split} + ${2*split} = ${10+split} mol. More particles, same total mass.`)
    ] };
  });
  after(20, 8, '58:27', 'Link two reactions', i => {
    const n = 2+i%6;
    return { given: `Two reactions share an intermediate. A → 2 B, then 3 B → C. Start with ${3*n} mol A and let each reaction finish.`, steps: [
      step('How much B does the first reaction supply?', 'mol', 6*n, 'Use the first equation alone. Every A gives two B.', 'Double the initial amount.', `${3*n} × 2 = ${6*n} mol B`),
      step('How much C can form from that B?', 'mol', 2*n, 'The output of the first reaction is the input to the second.', 'Every three B make one C.', `${6*n} ÷ 3 = ${2*n} mol C. Overall, 3 A gives 2 C.`)
    ] };
  });
  after(21, 9, '70:44', 'Gas collected over water', i => {
    const v = 820 + 20*(i%5);
    return { given: `${v} mL of wet nitrogen is at 27 °C and 785 mmHg. Water vapour contributes 25 mmHg. Use 760 mmHg = 1 atm.`, steps: [
      step('What pressure belongs to nitrogen alone?', 'mmHg', 760, 'The two gases share the total pressure.', 'Take away the contribution from water.', '785 − 25 = 760 mmHg = 1 atm.'),
      step('Convert the gas volume into litres.', 'L', v/1000, 'There are 1000 mL in one litre.', 'Divide by 1000.', `${v} mL = ${v/1000} L`),
      step('How many moles of nitrogen are present?', 'mol', v/24600, 'Use n = PV/(RT) with R = 0.082 L·atm/(mol·K) and T = 300 K.', 'Use only the dry nitrogen pressure.', `1 × ${v/1000} ÷ (0.082 × 300) ≈ ${fmt(v/24600)} mol`)
    ] };
  });
  after(23, 10, '74:12', 'Find an unknown molar mass', i => {
    const n = 1+i%4;
    return { given: `A ${fmt(2.2*n)} g gas sample occupies ${fmt(1.23*n)} L at 1 atm and 300 K. Use R = 0.082 L·atm/(mol·K).`, steps: [
      step('How much gas is present?', 'mol', n/20, 'First count the moles with the ideal gas law.', 'Use n = PV/(RT).', `1 × ${fmt(1.23*n)} ÷ (0.082 × 300) = ${n/20} mol`),
      step('How much would a whole mole weigh?', 'g/mol', 44, 'You know both the mass and the fraction of a mole it represents.', 'Divide grams by moles.', `${fmt(2.2*n)} ÷ ${n/20} = 44 g/mol. Combining both steps gives M = mRT/(PV).`)
    ] };
  });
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
    mcteach: () => {
      const s = state(), example = current(s);
      paths?.teach(lessons[s.lesson][1], example.given, s.solo ? 'Solve independently' : example.steps[s.index]?.ask || 'Review the method', s.worked.join(' '));
    },
    mcopen: () => state() ? update({ open: true }) : begin(route[0], 0),
    mcchoice: b => M.FORMS.mcanswer({ value: b.dataset.v }),
    mcpause: () => update({ open: false }),
    mclesson: b => begin(+b.dataset.v, 0),
    mcagain: () => begin(state().lesson, state().variant + 1),
    mcsolo: () => begin(state().lesson, state().variant + 1, true),
    mcguide: () => begin(state().lesson, state().variant),
    mchelp: () => update({ help: Math.min(2, state().help + 1), feedback: '' }),
    mcnext: () => {
      const s = state(), q = current(s).steps[s.index];
      if (!q || (!s.solved && s.help < 2)) return;
      const completed = { ...s.completed };
      if (s.index + 1 === current(s).steps.length) {
        completed[s.lesson] = true;
        if (s.solved) schedule(s);
      }
      update({ index: s.index + 1, worked: [...s.worked, q.work], help: 0, solved: false, feedback: '', completed });
    }
  });
  function schedule(s) {
    paths?.complete('c-mole-concept', s.lesson, 'Mole Concept - ' + lessons[s.lesson][1], current(s).steps.map(q => q.ask).join(' '));
  }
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
      if (s.solo) schedule(s);
      if (s.solo) return update({ solo: false, index: steps.length, worked: steps.map(x => x.work), feedback: '', completed: { ...s.completed, [s.lesson]: true } });
      return update({ solved: true, feedback: '' });
    }
    if (s.solo) return update({ feedback: 'Try again, or walk through this exact example one step at a time.' });
    const feedback = q.trap && close(q.trap[0]) ? q.trap[1] : q.hint;
    update({ help: 1, feedback });
  };
  function render() {
    const s = state();
    if (!s?.open) return `<div class="kl-row" style="flex-wrap:wrap;gap:12px;padding-block:8px">
      <div style="flex:1 1 210px"><b>Mole Concept · Learn with Iroha</b><p class="kl-small">10 lectures · One step at a time. No timer, grades or streaks.</p></div>
      ${btn('open', s ? 'Resume Mole Concept' : 'Start from zero', '', true)}${s ? btn('lesson', 'Start from zero', route[0]) : ''}</div>`;
    const lesson = lessons[s.lesson], example = current(s), q = example.steps[s.index];
    const row = 'class="kl-row" style="flex-wrap:wrap;gap:8px"';
    const ready = s.solved || s.help === 2;
    const position = route.indexOf(s.lesson), next = route[position + 1];
    const help = btn('help', s.help ? 'Show the working' : 'Give me a hint');
    return `<section class="kl-card kl-stack" data-kg="subject-focus" aria-label="Mole Concept practice">
      <div ${row}><p class="kl-eyebrow" style="flex:1">MOLE CONCEPT · IROHA</p>${btn('pause', 'Save & pause')}</div>
      <div class="kl-small">${lesson[0]} · Board at ${lesson[3]} · Part ${position + 1} of ${route.length}</div>
      <h3>${lesson[1]}</h3>
      <details><summary style="cursor:pointer">All 10 lectures · Choose where to practise</summary>
        <p class="kl-small">The times mark sampled boards in the recordings. Exercises are adapted for practice. Your two worksheet problems are in Lecture 6.</p>
        <div class="kl-stack" style="padding-block:12px">${route.map(i =>
          btn('lesson', (s.completed?.[i] ? '✓ ' : '') + lessons[i][0] + ' · ' + lessons[i][1], i, i === s.lesson)).join('')}</div></details>
      <p style="padding:12px 16px;border-inline-start:3px solid #ad8952;background:rgba(173,137,82,.09);line-height:1.6">${example.given}</p>
      ${example.dots ? `<div aria-hidden="true" style="letter-spacing:.16em;line-height:1.6;text-align:center">${'<div>●●●●　●●●●　●●●●</div>'.repeat(example.dots)}</div>` : ''}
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
          q.choices ? `<div ${row}>${q.choices.map((label,i) => btn('choice', label, i)).join('')}</div><div>${help}</div>` :
          `<form data-f="mcanswer" ${row}><input style="min-width:0;flex:1 1 120px" name="value" aria-label="Answer in ${q.unit || 'numbers'}" autocomplete="off" placeholder="Number or fraction" required>
          <b>${q.unit}</b><button class="kl-primary">Check step</button>${help}</form>`}` :
        `<h3>You’ve worked through the whole problem.</h3><p>Try another with different numbers, or leave it here for today.</p>
        <div ${row}>${next !== undefined ? btn('lesson', 'Next · ' + lessons[next][1], next, true) : ''}${btn('again', 'Practise again')}${[3,4].includes(s.lesson) ? btn('solo', 'Try without steps') : ''}${btn('lesson', 'Repeat this example', s.lesson)}</div>`}
      ${paths ? btn("teach", "Teach me this in Iroha chat") : ""}
    </section>`;
  }
  return { render, active: () => !!state()?.open };
};
