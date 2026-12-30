// Original exercises based on the rendered ALLEN Redox Reaction and Equivalent Concept module.
(window.KgPhysicalCourses ||= {})['c-redox-reactions'] = {
  name: 'Redox Reactions',
  source: 'ALLEN · Redox Reaction and Equivalent Concept',
  lessons: [
    [1, "Recognise oxidation", "Oxidation is loss of electrons. The ion's charge increases when a negative electron leaves.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start with ${n} Fe²⁺ ions. Each becomes Fe³⁺.`,
        [`How many electrons does one iron ion lose?`, 1, `Find the increase from +2 to +3.`, `Each ion gives up one electron.`],
        [`How many electrons leave altogether?`, n, `Multiply by the iron count.`, `${n} ions each lose one, for ${n} electrons.`]
      ];
    }],
    [1, "Recognise reduction", "Reduction is gain of electrons. Gaining a negative electron lowers the charge.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} Cu²⁺ ions. Each is reduced to Cu metal.`,
        [`How many electrons does one copper ion take?`, 2, `The charge falls from +2 to zero.`, `Each ion gains two electrons.`],
        [`Count electrons gained in total.`, 2*n, `Use two electrons per copper ion.`, `${n} × 2 = ${2*n} electrons.`]
      ];
    }],
    [1, "Elements in their standard bookkeeping", "An element by itself has oxidation state zero. An individual atom may change oxidation state when combined.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} O₂ molecules before any reaction.`,
        [`Find the oxidation state of one atom in O₂.`, 0, `The molecule contains only the element oxygen.`, `O₂ is elemental oxygen, so each O is assigned zero.`],
        [`If every atom becomes O²⁻ in a simple oxide, how many electrons are accepted in the formal count?`, 4*n, `Each molecule has two atoms and each oxide ion gains two electrons.`, `${n} × 2 × 2 = ${4*n}.`]
      ];
    }],
    [2, "Match an ionic charge", "The sum of oxidation states is the overall ionic charge.", variant => {
      const n = 2 + variant % 4;
      return [
        `Examine ${n} sulfate ions, SO₄²⁻. Each O is assigned −2.`,
        [`Find the combined oxidation-state contribution of oxygen in one ion.`, -8, `Multiply −2 by four.`, `4 × (−2) = −8.`],
        [`Find sulfur's oxidation state in one sulfate ion.`, 6, `Choose sulfur's value so the sum is −2.`, `S + (−8) = −2, so S is +6.`]
      ];
    }],
    [2, "Find nitrogen in an ammonium ion", "Hydrogen attached to a nonmetal is assigned +1 in ammonium.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} NH₄⁺ ions. Work out the assignments within one ion.`,
        [`Find the total oxidation-state contribution from H.`, 4, `There are four hydrogens, each at +1.`, `Their assignments sum to +4.`],
        [`Find nitrogen's oxidation state.`, -3, `The total must be +1.`, `N + 4 = 1, so N is −3.`]
      ];
    }],
    [2, "Find carbon in a neutral molecule", "In neutral CO₂, the oxidation-state assignments sum to zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider ${n} CO₂ molecules. Assign carbon's oxidation state in one molecule.`,
        [`Find oxygen's combined contribution in one CO₂.`, -4, `Both oxygens are −2.`, `−2 + (−2) = −4.`],
        [`Find carbon's oxidation state.`, 4, `Balance oxygen's negative contribution.`, `C − 4 = 0, so C is +4.`]
      ];
    }],
    [1, "Recognise a peroxide", "An O–O peroxide bond gives oxygen an oxidation state of −1 in hydrogen peroxide.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} H₂O₂ molecules. Use the +1 assignment for hydrogen.`,
        [`Find the combined assignment of the two oxygen atoms in one molecule.`, -2, `Match the opposite of the two hydrogen contributions.`, `Neutral H₂O₂ has an O total of −2.`],
        [`Find the oxidation state of each oxygen in the peroxide.`, -1, `The two equivalent oxygens share the total.`, `−2 ÷ 2 = −1.`]
      ];
    }],
    [1, "Recognise a metal hydride", "Hydrogen in NaH is hydride, H⁻. Sodium carries +1.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} units of neutral NaH.`,
        [`Find the total sodium oxidation-state contribution across those units.`, n, `Each sodium contributes +1.`, `The sodium contribution across the units is +${n}.`],
        [`Find the oxidation state of one hydride hydrogen.`, -1, `The two assignments in one NaH must cancel.`, `One +1 sodium requires one −1 hydrogen.`]
      ];
    }],
    [3, "Find chromium in dichromate", "Write one charge balance for all atoms in the polyatomic ion.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} units of Cr₂O₇²⁻. Use −2 per oxygen.`,
        [`Find the combined assignment of chromium in one ion.`, 12, `The oxygen total is −14. The whole ion is −2.`, `−2 − (−14) = +12.`],
        [`What is the oxidation state of chromium in this ion?`, 6, `Two equivalent chromium atoms share +12.`, `12 ÷ 2 = +6.`]
      ];
    }],
    [3, "Interpret a mixed-valence average", "The average oxidation state need not describe an individual site.", variant => {
      const n = 2 + variant % 4;
      return [
        `The formal ionic count for each formula unit of Fe₃O₄ uses one Fe²⁺ and two Fe³⁺. Consider ${n} formula units.`,
        [`Find the sum of the three iron oxidation states per formula unit.`, 8, `Add +2 and twice +3.`, `The sum is +8 and balances the four oxygens.`],
        [`Find the mean oxidation state of iron.`, 8/3, `Divide the sum by the count of iron atoms.`, `The average is +8/3. The formal ionic count uses +2 and +3.`]
      ];
    }],
    [4, "Trace the reducing agent", "An electron donor is the reducing agent and is itself oxidised.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let ${n} Zn atoms each give electrons to Cu²⁺, becoming Zn²⁺.`,
        [`What is the increase in oxidation state of one Zn?`, 2, `Elemental Zn starts at zero.`, `The change is 0 to +2.`],
        [`Count the electrons donated by the zinc atoms.`, 2*n, `Each increase of one represents one electron lost.`, `The reducing agent supplies ${2*n} electrons in total.`]
      ];
    }],
    [4, "Trace the oxidising agent", "An oxidising agent receives electrons and is itself reduced.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let ${n} Ag⁺ ions react with a sufficient supply of electrons to form metallic silver.`,
        [`Find the signed oxidation-state change for one Ag, product minus reactant.`, -1, `Silver goes from +1 to zero.`, `0 − 1 = −1.`],
        [`How many electrons are taken in by all the Ag⁺ ions?`, n, `Each one-unit decrease corresponds to one electron gained.`, `The oxidising agent takes in ${n} electrons.`]
      ];
    }],
    [5, "Disproportionation", "During disproportionation, the same element from the same initial state goes both up and down in oxidation state.", variant => {
      const n = 2 + variant % 4;
      return [
        `For 2H₂O₂ → 2H₂O + O₂, consider ${n} copies of the balanced equation.`,
        [`How many oxygen atoms per equation are reduced to −2?`, 2, `The oxygens of the two waters are reduced.`, `The two waters contain two reduced oxygen atoms.`],
        [`What is the total formal electron transfer from the oxidised oxygens across these copies?`, 2*n, `Each oxygen in O₂ rises from −1 to 0.`, `Two electrons are lost formally per equation, giving ${2*n}.`]
      ];
    }],
    [6, "Comproportionation", "Two starting oxidation states can produce a common intermediate state.", variant => {
      const n = 2 + variant % 4;
      return [
        `Look at Fe + 2Fe³⁺ → 3Fe²⁺. Consider ${n} copies of the equation.`,
        [`Electrons lost by one neutral Fe atom?`, 2, `The neutral Fe becomes Fe²⁺.`, `Its oxidation state rises by two.`],
        [`How many Fe³⁺ ions are reduced across the copies?`, 2*n, `Each Fe³⁺ accepts one electron.`, `Each copy needs two Fe³⁺, giving ${2*n} in total.`]
      ];
    }],
    [7, "Balance a metal half-reaction", "Write electrons on the side required to balance charge after atoms are balanced.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start with ${n} Al atoms forming the same number of Al³⁺ ions.`,
        [`What is the positive product-side charge before adding electrons, in elementary-charge units?`, 3*n, `Multiply the number of ions by three.`, `The product ions carry +${3*n}.`],
        [`How many electrons must be on the product side?`, 3*n, `The net product-side charge needs to become zero.`, `${3*n} electrons cancel the product ionic charge.`]
      ];
    }],
    [7, "Balance permanganate in acid", "In an acidic half-reaction, balance O with H₂O, H with H⁺, and charge with electrons.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use ${n} MnO₄⁻ ions reducing to ${n} Mn²⁺.`,
        [`How many H₂O molecules go on the product side?`, 4*n, `Add one water for every oxygen on the left.`, `${n} × 4 = ${4*n} H₂O.`],
        [`How many electrons go on the reactant side after adding ${8*n} H⁺?`, 5*n, `Reactants now have charge +${7*n}, compared with +${2*n} on the product side.`, `Adding ${5*n} electrons balances charge.`]
      ];
    }],
    [8, "Balance oxalate oxidation", "Oxalate's two carbons can become two neutral CO₂ molecules without extra water.", variant => {
      const n = 2 + variant % 4;
      return [
        `Starts with ${n} C₂O₄²⁻ ions producing carbon dioxide.`,
        [`How many CO₂ molecules balance carbon and oxygen?`, 2*n, `Each oxalate has two carbons and four oxygens.`, `Two CO₂ form per oxalate.`],
        [`How many electrons go on the product side?`, 2*n, `The reactants carry charge −${2*n}.`, `${2*n} electrons balance the charge of the oxalate ions.`]
      ];
    }],
    [8, "Cancel electrons between half-reactions", "Multiply whole half-reactions so the electrons lost and gained match.", variant => {
      const n = 2 + variant % 4;
      return [
        `In acid, one MnO₄⁻ gains five electrons and one oxalate loses two. Start with ${2*n} permanganate ions.`,
        [`Find the electron demand.`, 10*n, `Multiply permanganate count by five.`, `The electron demand is ${10*n}.`],
        [`Find the oxalate ion count that supplies those electrons.`, 5*n, `One oxalate donates two.`, `${10*n} ÷ 2 = ${5*n} oxalate ions.`]
      ];
    }],
    [12, "Balance in basic solution", "A reduction half-reaction in base can use H₂O to supply H, then list excess oxygen as OH⁻.", variant => {
      const n = 2 + variant % 4;
      return [
        `Balance ${n} MnO₄⁻ → ${n} MnO₂ in aqueous base. There are ${4*n} OH⁻ on the product side.`,
        [`How many H₂O molecules on the reactant side balance hydrogen?`, 2*n, `Every reactant water supplies two H atoms.`, `${4*n} ÷ 2 = ${2*n} waters. Oxygen also balances.`],
        [`How many reactant electrons balance the charge?`, 3*n, `Reactants have charge −${n} before electrons. Products have charge −${4*n}.`, `The difference calls for ${3*n} electrons.`]
      ];
    }],
    [14, "Compare the same oxidant in different media", "A redox factor is tied to the actual reduction product. MnO₄⁻ takes five electrons to reach Mn²⁺, or three to reach MnO₂.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare ${n} mmol of permanganate in each of those two specified conversions.`,
        [`Find mmol of electrons needed for Mn²⁺.`, 5*n, `The manganese oxidation state drops from +7 to +2.`, `The acid conversion needs ${5*n} mmol electrons.`],
        [`Find the difference in electron demand between the two conversions in mmol.`, 2*n, `Subtract three electrons per ion from five.`, `The acid conversion takes ${2*n} mmol more electrons.`]
      ];
    }],
    [13, "Find acid equivalents", "The neutralisation factor counts how many protons are actually neutralised per molecule.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take ${n} mmol H₂SO₄ and neutralise both acidic protons completely.`,
        [`Find the neutralisation factor for H₂SO₄ here.`, 2, `Count both protons.`, `One mole contributes two acid equivalents in this reaction.`],
        [`Find the amount in milliequivalents.`, 2*n, `Multiply amount by the reaction factor.`, `${n} mmol × 2 = ${2*n} meq.`]
      ];
    }],
    [15, "Find equivalent mass", "Equivalent mass is molar mass divided by the reaction-specific factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `A reducing agent has molar mass ${20*n} g/mol and loses four electrons per molecule in the stated hypothetical reaction.`,
        [`Find the number of equivalents per mole.`, 4, `Use electrons transferred per formula unit.`, `One mole supplies four equivalents.`],
        [`Find equivalent mass in g/eq.`, 5*n, `Divide molar mass by four.`, `${20*n} ÷ 4 = ${5*n} g/eq.`]
      ];
    }],
    [16, "Convert redox molarity to normality", "Normality is equivalents per litre. Multiply molarity by the reduction or oxidation factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solution of permanganate is ${n/100} mol/L. In the intended acidic reaction, the product is Mn²⁺.`,
        [`Find equivalents per mole.`, 5, `Track Mn from +7 to +2.`, `Five electrons are gained per permanganate ion.`],
        [`Find normality in eq/L.`, n/20, `Multiply by the reduction factor.`, `${n/100} × 5 = ${n/20} eq/L.`]
      ];
    }],
    [21, "Use moles of electrons in a titration", "At the stoichiometric endpoint electron equivalents supplied equal equivalents accepted.", variant => {
      const n = 2 + variant % 4;
      return [
        `Titrate ${10*n} mL of 0.10 M Fe²⁺ to Fe³⁺ with 0.020 M permanganate in acid. Mn²⁺ is the manganese product.`,
        [`Find mmol of electrons donated by the sample.`, n, `M × mL gives mmol, with one electron per Fe²⁺.`, `The sample donates ${n} mmol electrons.`],
        [`Find the permanganate volume in mL.`, 10*n, `The titrant accepts five electrons per ion, or 0.10 mmol electrons per mL.`, `${n} ÷ 0.10 = ${10*n} mL.`]
      ];
    }],
    [23, "Work back from titrant to analyte", "Use reaction equivalents before converting to analyte molarity.", variant => {
      const n = 2 + variant % 4;
      return [
        `An Fe²⁺ sample of ${20*n} mL uses ${10*n} mL of 0.20 N oxidant for complete conversion to Fe³⁺.`,
        [`Find the delivered milliequivalents.`, 2*n, `Normality times volume in mL gives meq.`, `0.20 × ${10*n} = ${2*n} meq.`],
        [`Find the Fe²⁺ molarity in mol/L.`, 0.1, `There is one equivalent per mole of Fe²⁺.`, `${2*n} mmol ÷ ${20*n} mL = 0.10 mol/L.`]
      ];
    }],
    [24, "Back titration", "Subtract excess reagent measured by the back titrant from the initial amount.", variant => {
      const n = 2 + variant % 4;
      return [
        `An analyte is treated with ${10*n} meq of reagent. A 0.20 N back titrant requires ${10*n} mL to measure the excess.`,
        [`Find leftover reagent in meq.`, 2*n, `Multiply back titrant normality by volume in mL.`, `The back titrant accounts for ${2*n} meq.`],
        [`Find reagent consumed by the analyte, in meq.`, 8*n, `Subtract the excess from the amount added.`, `${10*n} − ${2*n} = ${8*n} meq.`]
      ];
    }],
    [28, "Count thiosulfate from iodine", "I₂ reacts with thiosulfate in a 1:2 molar ratio, forming iodide and tetrathionate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A measured sample contains ${n} mmol of iodine. Use I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻.`,
        [`Find mmol of iodide formed.`, 2*n, `Each iodine molecule becomes two iodide ions.`, `The iodine supplies ${2*n} mmol of iodide.`],
        [`Find mmol of thiosulfate consumed.`, 2*n, `Read the two-to-one coefficient relative to iodine.`, `The reaction consumes ${2*n} mmol thiosulfate.`]
      ];
    }],
    [28, "Follow the iodometry chain", "An indirect titration uses iodine formed by the analyte, then measures the iodine with thiosulfate.", variant => {
      const n = 2 + variant % 4;
      return [
        `An analyte aliquot produces ${n} mmol of I₂. Its thiosulfate titrant is 0.10 mol/L.`,
        [`Find mmol of thiosulfate needed.`, 2*n, `Use two thiosulfate ions per iodine molecule.`, `The aliquot needs ${2*n} mmol of titrant.`],
        [`Find the titrant volume in mL.`, 20*n, `Divide mmol by 0.10 mmol/mL.`, `The titration consumes ${20*n} mL.`]
      ];
    }],
    [21, "Find iron mass from an electron count", "A known number of electron equivalents determines how much of a one-electron analyte reacted.", variant => {
      const n = 2 + variant % 4;
      return [
        `The measured amount of Fe²⁺ is oxidised to Fe³⁺ by titrant supplying ${n} mmol of electron-accepting capacity. Take Fe = 56 g/mol.`,
        [`How many mmol of iron reacted?`, n, `Each iron ion loses one electron.`, `The capacity measures ${n} mmol Fe.`],
        [`Find the mass of iron in mg.`, 56*n, `One mmol of iron weighs 56 mg.`, `${n} × 56 = ${56*n} mg.`]
      ];
    }],
    [24, "Find the purity of an iron sample", "Find the mass of iron from redox stoichiometry, then compare it with total sample mass.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${70*n} mg sample yields ${n} mmol Fe²⁺ after preparation. Assume any other material contributes no iron. Use Fe = 56 g/mol.`,
        [`Find iron mass in mg.`, 56*n, `Multiply mmol by the mass of one mmol.`, `The measured iron is ${56*n} mg.`],
        [`Find iron mass percentage.`, 80, `Divide iron mass by sample mass and multiply by 100.`, `The ratio is 56/70, so the sample has 80% iron by mass.`]
      ];
    }],
  ]
};
