// Original exercises based on the checked ALLEN Solution module.
(window.KgPhysicalCourses ||= {})['c-solutions'] = {
  name: 'Solutions',
  source: 'ALLEN · Solution',
  lessons: [
    [1, "Identify the solvent", "The solvent is the medium that dissolves the solute. Here water is the solvent.", variant => {
      const n = 2 + variant % 4;
      return [
        `Dissolve ${n} g of sugar in 100 g of water without losing any material.`,
        [`How many grams of solvent were used?`, 100, `Identify the water rather than the sugar.`, `The solvent is all 100 g of water.`],
        [`Find the mass of the solution in grams.`, 100+n, `Add the solute and solvent masses.`, `100 + ${n} = ${100+n} g.`]
      ];
    }],
    [2, "Mass percent", "Mass percent compares solute mass with total solution mass.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample has ${4*n} g of solute and ${36*n} g of water.`,
        [`Find the solution mass in grams.`, 40*n, `Add both components.`, `${4*n} + ${36*n} = ${40*n} g.`],
        [`Find the solute percentage by mass.`, 10, `Divide solute mass by solution mass, then multiply by 100.`, `The solute is one tenth of the mixture by mass.`]
      ];
    }],
    [2, "Recover the solvent mass", "The water and solute percentages sum to 100 in a two-component solution.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${50*n} g aqueous mixture contains 20% solute by mass.`,
        [`Find the solute mass in grams.`, 10*n, `Take one fifth of the solution mass.`, `20% of ${50*n} g is ${10*n} g.`],
        [`Find the mass of water in grams.`, 40*n, `Subtract the solute from the mixture.`, `${50*n} − ${10*n} = ${40*n} g.`]
      ];
    }],
    [2, "Volume percent", "Volume percent uses the final solution volume. The component volumes need not add exactly.", variant => {
      const n = 2 + variant % 4;
      return [
        `A liquid contains ${5*n} mL of ethanol per ${25*n} mL of final solution.`,
        [`Find the ethanol volume fraction.`, 0.2, `Divide ethanol volume by final volume.`, `One fifth of the final volume is the ethanol volume used.`],
        [`Find the ethanol volume percentage.`, 20, `Multiply the fraction by 100.`, `0.2 × 100 = 20%.`]
      ];
    }],
    [2, "Count moles before finding mole fraction", "Mole fraction compares molecule counts. Equal masses generally have different mole counts.", variant => {
      const n = 2 + variant % 4;
      return [
        `A liquid mixture contains ${18*n} g water and ${46*n} g ethanol. Use 18 and 46 g/mol.`,
        [`Find the moles of water.`, n, `Divide its mass by 18 g/mol.`, `The water accounts for ${n} mol.`],
        [`Find the mole fraction of ethanol.`, 0.5, `Convert ethanol mass to moles as well.`, `Both components contribute ${n} mol, so ethanol's share is one half.`]
      ];
    }],
    [2, "Make a molar solution", "Molarity is moles of solute per litre of final solution.", variant => {
      const n = 2 + variant % 4;
      return [
        `Dissolve ${10*n} mmol solute and make up to 250 mL with water.`,
        [`Express the volume in litres.`, 0.25, `Divide millilitres by 1000.`, `250 mL = 0.25 L.`],
        [`Find the molarity in mol/L.`, 0.04*n, `Convert mmol into mol before dividing.`, `${n/100} mol ÷ 0.25 L = ${0.04*n} mol/L.`]
      ];
    }],
    [7, "Weigh the right amount", "Multiplying concentration by final volume gives solute amount. Convert that amount into grams.", variant => {
      const n = 2 + variant % 4;
      return [
        `Prepare 0.50 L of a ${n/10} M NaOH solution. Use 40 g/mol.`,
        [`Find the required moles of NaOH.`, 0.05*n, `Multiply molarity by 0.50 L.`, `The required amount is ${Number((0.05*n).toFixed(3))} mol.`],
        [`Find the required grams of NaOH.`, 2*n, `Multiply by 40 g/mol.`, `The mass is ${2*n} g.`]
      ];
    }],
    [3, "From mass percent to molarity", "Density gives the mass of a chosen solution volume. Choose one litre.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solution has density 1.20 g/mL and contains ${2*n}% by mass of a 60 g/mol solute.`,
        [`Find the solute mass in a litre in grams.`, 24*n, `One litre weighs 1200 g. Multiply by the mass fraction.`, `The litre contains ${24*n} g of solute.`],
        [`Find the molarity in mol/L.`, 0.4*n, `Convert the solute mass in that litre to moles.`, `${24*n} ÷ 60 = ${Number((0.4*n).toFixed(2))} mol/L.`]
      ];
    }],
    [3, "Dilute a stock solution", "Adding pure solvent keeps the solute amount fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `Bring 100 mL of ${n} M stock to a final volume of 400 mL.`,
        [`Find the amount in the stock aliquot in mol.`, n/10, `100 mL is 0.1 L.`, `The aliquot contains ${n/10} mol.`],
        [`Find the final molarity.`, n/4, `The same solute occupies 0.4 L.`, `Final molarity is ${n/4} mol/L.`]
      ];
    }],
    [3, "Mix two concentrations", "For the same nonreacting solute, add each sample's moles before dividing by total volume.", variant => {
      const n = 2 + variant % 4;
      return [
        `Mix 0.10 L of ${n} M and 0.30 L of ${3*n} M. Assume the volumes add.`,
        [`Find the total moles of solute.`, n, `Add each molarity times its own volume.`, `0.10 × ${n} + 0.30 × ${3*n} = ${n} mol.`],
        [`Find the final molarity.`, 2.5*n, `Divide by 0.40 L.`, `The mixture is ${2.5*n} mol/L.`]
      ];
    }],
    [4, "Count solute per kilogram", "Molality uses kilograms of solvent. Its denominator is a mass rather than the volume of the mixture.", variant => {
      const n = 2 + variant % 4;
      return [
        `Dissolve ${n/10} mol solute in 200 g of water.`,
        [`What is the solvent mass in kg?`, 0.2, `Divide grams by 1000.`, `200 g = 0.2 kg.`],
        [`Find the molality in mol/kg.`, n/2, `Divide solute moles by solvent kg.`, `${n/10} ÷ 0.2 = ${n/2} mol/kg.`]
      ];
    }],
    [6, "Separate molarity from molality", "First use the density to get solution mass, then remove solute mass to get solvent mass.", variant => {
      const n = 2 + variant % 4;
      return [
        `One litre of solution weighs 1.15 kg. It contains ${10*n} g solute of molar mass 50 g/mol.`,
        [`Find the solvent mass in kg.`, (115- n)/100, `Convert the solute mass to kg and subtract it.`, `The solvent mass is ${(115-n)/100} kg.`],
        [`Find the exact molality in mol/kg.`, 20*n/(115-n), `Get moles by dividing solute grams by 50. Divide by the solvent kg.`, `Use the ratio ${20*n}/${115-n} mol/kg.`]
      ];
    }],
    [5, "Parts per million by mass", "A mass fraction of one millionth is one part per million. This equals one mg per kg.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg sample of dilute solution contains ${5*n} mg of solute.`,
        [`Find the solute mass in grams.`, 5*n/1000, `Divide milligrams by 1000.`, `The sample holds ${5*n/1000} g of dissolved material.`],
        [`Find solute concentration in mass ppm.`, 5, `Use milligrams of solute per kilogram of solution.`, `${5*n} mg ÷ ${n} kg = 5 ppm.`]
      ];
    }],
    [4, "Normality depends on the reaction", "One mole of sulfuric acid supplies two acid equivalents when both protons are neutralised.", variant => {
      const n = 2 + variant % 4;
      return [
        `You have 0.20 L of ${n/10} M H₂SO₄ for complete neutralisation.`,
        [`Find the equivalents per mole for this reaction.`, 2, `Count both acidic protons.`, `Each mole supplies two equivalents in complete neutralisation.`],
        [`Find acid normality in equivalents per litre.`, n/5, `Multiply molarity by two.`, `The normality is ${n/5} eq/L for this reaction.`]
      ];
    }],
    [8, "A component's vapour pressure", "For an ideal solution, Raoult's law gives pᵢ = xᵢpᵢ°. Use the component's liquid mole fraction.", variant => {
      const n = 2 + variant % 4;
      return [
        `Pure A has vapour pressure ${4*n} kPa. A's liquid mole fraction in an ideal mixture is 0.25.`,
        [`By what factor is A's pressure scaled from its pure value?`, 0.25, `Use A's own liquid mole fraction.`, `A contributes one quarter of its pure vapour pressure.`],
        [`Find A's partial pressure in kPa.`, n, `Multiply the pure pressure by one quarter.`, `${4*n} × 0.25 = ${n} kPa.`]
      ];
    }],
    [9, "Add the vapour contributions", "Both components of an ideal volatile mixture contribute vapour pressure at the same temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `Ideal liquid A and B have equal mole fractions. Pure A and B pressures are ${2*n} and ${6*n} kPa.`,
        [`Find partial pressure of B in kPa.`, 3*n, `Multiply B's pure pressure by 0.5.`, `B contributes ${3*n} kPa.`],
        [`Find total vapour pressure in kPa.`, 4*n, `Also calculate A's partial pressure.`, `${n} + ${3*n} = ${4*n} kPa.`]
      ];
    }],
    [10, "Nonvolatile solute lowers vapour pressure", "A nonvolatile solute dilutes the solvent but contributes no vapour pressure. For ideal mixing the relative lowering equals the liquid solute mole fraction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solvent has pure vapour pressure ${10*n} kPa. Nonvolatile solute accounts for 10% of the liquid moles.`,
        [`Find solvent mole fraction.`, 0.9, `The mole fractions sum to one.`, `The solvent makes up 0.90 of the liquid moles.`],
        [`By how many kPa does vapour pressure fall?`, n, `The loss equals pure pressure times solute fraction.`, `${10*n} × 0.10 = ${n} kPa.`]
      ];
    }],
    [21, "Vapour composition differs from liquid", "Dalton's law gives yᵢ = pᵢ/P. The more volatile species can have a bigger share of the vapour than of the liquid.", variant => {
      const n = 2 + variant % 4;
      return [
        `An equimolar ideal liquid contains components A and B, with pure pressures ${6*n} and ${2*n} kPa.`,
        [`Find the total vapour pressure in kPa.`, 4*n, `Use half of each pure pressure and add.`, `${3*n} + ${n} = ${4*n} kPa.`],
        [`Find A's mole fraction in the vapour.`, 0.75, `Use its partial pressure divided by total pressure.`, `A contributes three of four equal pressure shares.`]
      ];
    }],
    [20, "Measure a deviation from ideality", "Positive deviation means the observed pressure exceeds the pressure predicted by ideal mixing at the same composition and temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `Raoult's law predicts ${4*n} kPa. The measured pressure is ${5*n} kPa.`,
        [`Find the signed deviation in kPa.`, n, `Subtract predicted pressure from observed pressure.`, `The difference is positive and equals ${n} kPa.`],
        [`Find the deviation as a percentage of the ideal pressure.`, 25, `Divide the difference by the prediction and multiply by 100.`, `The excess is one quarter of the prediction.`]
      ];
    }],
    [14, "Boiling point elevation", "A dilute solution of nonvolatile nonelectrolyte boils at a higher temperature. The rise is Kb times molality.", variant => {
      const n = 2 + variant % 4;
      return [
        `Molality is ${n/2} mol/kg, Kb = 0.50 K·kg/mol, and pure solvent boils at 80 °C.`,
        [`Find the boiling point increase in K.`, n/4, `Multiply Kb by molality.`, `The increase is ${n/4} K.`],
        [`Find the solution boiling point in °C.`, 80+n/4, `Temperature differences are the same size in kelvin and Celsius.`, `80 + ${n/4} = ${80+n/4} °C.`]
      ];
    }],
    [16, "Freezing point depression", "For a dilute nonelectrolyte, the positive freezing depression is Kf times molality. Subtract it from the pure freezing point.", variant => {
      const n = 2 + variant % 4;
      return [
        `Molality is ${n/10} mol/kg. A solvent freezes at 10 °C when pure and has Kf = 2 K·kg/mol.`,
        [`Find the freezing point depression in K.`, n/5, `Multiply Kf by molality.`, `The depression magnitude is ${n/5} K.`],
        [`Find the solution freezing point in °C.`, 10-n/5, `Subtract the depression.`, `10 − ${n/5} = ${10-n/5} °C.`]
      ];
    }],
    [16, "Get a molar mass from freezing data", "Freezing point lowering gives molality. Use solvent mass to find moles before dividing solute mass by moles.", variant => {
      const n = 2 + variant % 4;
      return [
        `Dissolve ${2*n} g of nonvolatile nonelectrolyte in 0.20 kg of solvent. It freezes 0.50 K below the pure solvent. Kf = 2 K·kg/mol.`,
        [`Find solute moles.`, 0.05, `Use ΔTf/Kf to get molality, then multiply by kg of solvent.`, `0.25 mol/kg × 0.20 kg = 0.05 mol.`],
        [`Find molar mass in g/mol.`, 40*n, `Divide solute mass by 0.05 mol.`, `${2*n} ÷ 0.05 = ${40*n} g/mol.`]
      ];
    }],
    [18, "Find an osmotic pressure", "A dilute nonelectrolyte follows π = cRT, with concentration in mol/L if RT uses litre-pressure units.", variant => {
      const n = 2 + variant % 4;
      return [
        `Dissolve ${n} mmol in a final volume of 0.50 L. Take RT = 25 L·bar/mol.`,
        [`Find the concentration in mol/L.`, n/500, `Convert mmol to mol, then divide by 0.50 L.`, `The concentration is ${n/500} mol/L.`],
        [`Find osmotic pressure in bar.`, n/20, `Multiply by 25 L·bar/mol.`, `The predicted osmotic pressure is ${n/20} bar.`]
      ];
    }],
    [18, "Match osmotic pressures", "Two dilute solutions at equal temperature have equal osmotic pressure if they have the same effective particle concentration.", variant => {
      const n = 2 + variant % 4;
      return [
        `Fully dissociated NaCl has concentration ${n/100} mol/L. Compare it with a dilute glucose solution at the same temperature.`,
        [`Find the effective particle concentration of the salt solution in mol/L.`, n/50, `Count two ions per dissolved NaCl formula unit.`, `The ideal ion concentration is ${n/50} mol/L.`],
        [`Find the glucose concentration for equal osmotic pressure in mol/L.`, n/50, `Glucose supplies one particle per molecule.`, `The glucose molarity must match the salt's effective particle molarity.`]
      ];
    }],
    [19, "Reverse the direction of osmosis", "A pressure difference greater than the osmotic pressure difference drives net flow toward the less concentrated side.", variant => {
      const n = 2 + variant % 4;
      return [
        `A dilute solution faces pure solvent through a membrane. Its osmotic pressure is ${n} bar and a solution-side pressure excess of ${n+2} bar is imposed.`,
        [`How many bar of pressure excess are just sufficient to balance osmosis?`, n, `At balance the pressure difference equals π.`, `The threshold is ${n} bar.`],
        [`By how many bar does the applied pressure exceed that threshold?`, 2, `Subtract the osmotic pressure.`, `The excess is 2 bar, driving reverse osmosis.`]
      ];
    }],
    [22, "Account for dissociation", "The van't Hoff factor counts effective solute particles per formula unit in the dilute ideal approximation.", variant => {
      const n = 2 + variant % 4;
      return [
        `A salt splits completely into one cation and two anions. Its formula-unit molality is ${n/100} mol/kg.`,
        [`Find the ideal van't Hoff factor.`, 3, `Count the three ions.`, `One formula unit gives three particles.`],
        [`Find effective particle molality in mol/kg.`, 3*n/100, `Multiply formula-unit molality by the factor.`, `${n/100} × 3 = ${3*n/100} mol/kg.`]
      ];
    }],
    [22, "Infer partial dissociation", "If fraction α of formula units each splits into two ions, the particle factor is 1 + α.", variant => {
      const n = 2 + variant % 4;
      return [
        `A dilute binary electrolyte has measured factor ${(10+n)/10}. Use the ideal particle-count model.`,
        [`Find the excess particle count per starting formula unit.`, n/10, `Subtract one from the measured factor.`, `The excess number is ${n/10} per original unit.`],
        [`Find the percentage dissociated.`, 10*n, `The excess per formula unit equals α. Convert to a percentage.`, `The model gives ${10*n}% dissociation.`]
      ];
    }],
    [23, "Account for dimer formation", "Every association event joining two monomers into one dimer removes one particle from the count.", variant => {
      const n = 2 + variant % 4;
      return [
        `Begin with ${4*n} mmol monomer. Exactly half the original monomers are incorporated into dimers.`,
        [`Find the amount of dimers in mmol.`, n, `Pair the associated ${2*n} mmol of monomer two at a time.`, `There are ${n} mmol dimers.`],
        [`Find the van't Hoff factor.`, 0.75, `Add the surviving monomers to the dimers, then divide by the original amount.`, `${3*n} mmol of particles from ${4*n} mmol of initial monomer gives 0.75.`]
      ];
    }],
    [23, "Apparent versus true molar mass", "Calculating molar mass from a colligative property while assuming one particle per formula unit gives M apparent = M true/i.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solute really has molar mass ${40*n} g/mol. In a dilute solution it fully dimerises and behaves ideally.`,
        [`Find i.`, 0.5, `Two original molecules become one particle.`, `There are half as many particles as expected without association.`],
        [`Find the apparent molar mass in g/mol.`, 80*n, `Divide the true molar mass by i.`, `The apparent molar mass doubles to ${80*n} g/mol.`]
      ];
    }],
    [24, "Split a solute between layers", "At equilibrium the distribution coefficient K compares solute concentration in two immiscible phases. Here K is organic over water.", variant => {
      const n = 2 + variant % 4;
      return [
        `Put ${5*n} mg solute in contact with 1 L water and 2 L organic solvent. Let K = 2, with constant volumes and no dissociation.`,
        [`Find the ratio of organic-phase solute mass to aqueous-phase solute mass.`, 4, `Combine the concentration ratio and the volume ratio.`, `2 × 2 = 4.`],
        [`Find the mass of solute left in water in mg.`, n, `Water holds one of the five equal mass shares.`, `${5*n} ÷ 5 = ${n} mg.`]
      ];
    }],
  ]
};
