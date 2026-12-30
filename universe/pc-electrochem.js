// Original exercises based on the rendered ALLEN Electrochemistry module.
(window.KgPhysicalCourses ||= {})['c-electrochemistry'] = {
  name: 'Electrochemistry',
  source: 'ALLEN · Electrochemistry',
  lessons: [
    [1, "Current carried by ions", "Each elementary charge contributes a signed amount. Charge magnitude is the number of carriers times the magnitude per carrier.", variant => {
      const n = 2 + variant % 4;
      return [
        `Imagine ${n} separate Mg²⁺ ions in an electrolyte.`,
        [`What is the charge of one Mg²⁺ in elementary-charge units?`, 2, `The superscript is the net charge.`, `One ion carries +2e.`],
        [`Find the total charge in units of e.`, 2*n, `Multiply by the number of ions.`, `${n} × 2 = +${2*n}.`]
      ];
    }],
    [2, "Find reduction at the cathode", "Reduction consumes electrons at the cathode in both galvanic and electrolytic cells.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal cathode reaction converts ${n} Cu²⁺ ions into neutral Cu atoms.`,
        [`How many electrons are accepted per ion?`, 2, `The copper charge changes from +2 to zero.`, `One Cu²⁺ needs two electrons.`],
        [`Find the total number of electrons accepted.`, 2*n, `Multiply ions by electrons per ion.`, `The copper ions accept ${2*n} electrons.`]
      ];
    }],
    [7, "Find oxidation at the anode", "Oxidation gives up electrons at the anode.", variant => {
      const n = 2 + variant % 4;
      return [
        `A galvanic anode converts ${n} zinc atoms to Zn²⁺.`,
        [`What is the oxidation-state change per zinc atom?`, 2, `Subtract the starting oxidation state, zero.`, `Zinc goes from 0 to +2.`],
        [`How many electrons are released in total?`, 2*n, `Each atom releases two electrons.`, `${n} zinc atoms release ${2*n} electrons.`]
      ];
    }],
    [3, "Separate resistance from conductance", "Conductance is the reciprocal of resistance. A large resistance gives a small conductance.", variant => {
      const n = 2 + variant % 4;
      return [
        `An electrolyte cell has R = ${100*n} Ω.`,
        [`Find the resistance as a coefficient of 100 Ω.`, n, `Divide the measured resistance by 100.`, `R = ${n} × 100 Ω.`],
        [`Find conductance in mS.`, 10/n, `Invert R in ohms, then multiply siemens by 1000.`, `G = 1000/${100*n} mS = 10/${n} mS.`]
      ];
    }],
    [4, "Use the cell constant", "Cell constant is separation divided by electrode area. Conductivity equals conductance times this constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `A simple cell has electrode separation ${n} cm and electrode area 2 cm². Its conductance is 4 mS.`,
        [`Find the cell constant in cm⁻¹.`, n/2, `Divide the distance by the area.`, `The constant is ${n/2} cm⁻¹.`],
        [`Find conductivity in mS/cm.`, 2*n, `Multiply the cell constant by conductance.`, `4 × ${n/2} = ${2*n} mS/cm.`]
      ];
    }],
    [4, "Calibrate with a known solution", "A reference conductivity solution gives the cell constant. Use the same cell geometry for the unknown.", variant => {
      const n = 2 + variant % 4;
      return [
        `A reference has conductivity ${4*n} mS/cm and conductance 4 mS. The same cell measures unknown conductance 3 mS.`,
        [`Find the cell constant in cm⁻¹.`, n, `Divide known conductivity by measured conductance.`, `${4*n} ÷ 4 = ${n} cm⁻¹.`],
        [`Find unknown conductivity in mS/cm.`, 3*n, `Multiply the unknown conductance by the cell constant.`, `The unknown conductivity is ${3*n} mS/cm.`]
      ];
    }],
    [3, "Convert resistivity to conductivity", "Resistivity describes how strongly a material resists current. Conductivity is its reciprocal.", variant => {
      const n = 2 + variant % 4;
      return [
        `An electrolyte has resistivity ${50*n} Ω·cm.`,
        [`Find conductivity in S/cm.`, 1/(50*n), `Invert the full resistivity.`, `Conductivity is 1/${50*n} S/cm.`],
        [`Express conductivity in mS/cm.`, 20/n, `Multiply siemens by 1000.`, `1000/${50*n} = 20/${n} mS/cm.`]
      ];
    }],
    [4, "Compute molar conductivity", "With κ in S/cm and concentration c in mol/L, Λₘ = 1000κ/c in S·cm²/mol.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solution has κ = ${n} mS/cm and c = 0.050 mol/L.`,
        [`Find κ in S/cm.`, n/1000, `Convert millisiemens to siemens.`, `κ = ${n/1000} S/cm.`],
        [`Find molar conductivity in S·cm²/mol.`, 20*n, `Multiply κ by 1000 and divide by concentration.`, `${n} ÷ 0.050 = ${20*n} S·cm²/mol.`]
      ];
    }],
    [5, "Distinguish bulk from per-mole conductivity", "Dilution can lower κ while increasing conductivity per mole because c falls by a larger factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample has κ = ${4*n} mS/cm at 0.10 M. After dilution κ = ${n} mS/cm at 0.010 M.`,
        [`Find initial Λₘ in S·cm²/mol.`, 40*n, `When κ is in mS/cm, divide its numerical value by mol/L.`, `Initial Λₘ = ${4*n} ÷ 0.10 = ${40*n}.`],
        [`Find the ratio of final to initial Λₘ.`, 2.5, `Calculate the final Λₘ using the lower concentration.`, `Final Λₘ is ${100*n}, which is 2.5 times larger.`]
      ];
    }],
    [6, "Add limiting ionic contributions", "At infinite dilution, multiply each limiting ionic molar conductivity by its stoichiometric count and add.", variant => {
      const n = 2 + variant % 4;
      return [
        `For a model salt AB₂, ionic contributions are ${10*n} for A²⁺ and 35 for B⁻, in S·cm²/mol of ions.`,
        [`Find the total contribution from B⁻ per mole of salt.`, 70, `There are two B⁻ per formula unit.`, `2 × 35 = 70.`],
        [`Find limiting molar conductivity of the salt in S·cm²/mol.`, 10*n+70, `Add both ionic contributions, counting each ion.`, `The limit is ${10*n+70} S·cm²/mol.`]
      ];
    }],
    [6, "Recover a weak electrolyte limit", "Combine strong-electrolyte limiting conductivities so unwanted ions cancel.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a model data set, Λ∞(NaA) = ${10*n+80}, Λ∞(HCl) = 425 and Λ∞(NaCl) = 125. All use S·cm²/mol.`,
        [`Find Λ∞(HCl) − Λ∞(NaCl) in these units.`, 300, `Chloride cancels in the difference.`, `The result replaces Na⁺ by H⁺.`],
        [`Find Λ∞(HA) in these units.`, 10*n+380, `Add the replacement difference to Λ∞(NaA).`, `Λ∞(HA) is ${10*n+80} + 300 = ${10*n+380}.`]
      ];
    }],
    [6, "Estimate weak-electrolyte dissociation", "A simple weak 1:1 electrolyte has α ≈ Λₘ/Λ∞ when ionic mobility effects at the working concentration are negligible.", variant => {
      const n = 2 + variant % 4;
      return [
        `A weak electrolyte has measured Λₘ = ${n} and limiting value Λ∞ = 100 in the same units.`,
        [`Find the approximate fractional dissociation.`, n/100, `Divide by the limiting value of the fully split ions.`, `α ≈ ${n}/100.`],
        [`Find the approximate percent dissociation.`, n, `Multiply by 100.`, `The estimate is ${n}%.`]
      ];
    }],
    [7, "Read a Daniell cell's electron balance", "The zinc anode and copper cathode each transfer two electrons per atom converted.", variant => {
      const n = 2 + variant % 4;
      return [
        `Ideal reaction Zn + Cu²⁺ → Zn²⁺ + Cu converts ${n} mmol zinc.`,
        [`Find mmol of electrons through the wire.`, 2*n, `Each zinc oxidation delivers two electrons.`, `The external circuit transfers ${2*n} mmol of electrons.`],
        [`Find mmol of metallic copper formed.`, n, `Two electrons are required per Cu.`, `The copper amount is ${2*n} ÷ 2 = ${n} mmol.`]
      ];
    }],
    [8, "Follow salt-bridge charge balance", "Anions migrate toward the galvanic anode to balance positive charge created there. Use monovalent counterions for this ideal bookkeeping.", variant => {
      const n = 2 + variant % 4;
      return [
        `An anode generates ${n} mmol Zn²⁺. Assume only a monovalent anion crossing the bridge balances this compartment.`,
        [`Find millimoles of positive elementary-charge units produced.`, 2*n, `Each zinc ion carries two positive charges.`, `The charge increase is ${2*n} mmol of unit charges.`],
        [`Find mmol of monovalent anions that must arrive.`, 2*n, `Each arriving anion supplies one negative unit charge.`, `The bridge must deliver ${2*n} mmol of anions under the stated assumption.`]
      ];
    }],
    [9, "Calculate a standard cell voltage", "With reduction potentials as tabulated, subtract the anode reduction potential from the cathode reduction potential.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model galvanic cell has cathode E° = +0.10 V and anode reduction E° = −${n/10} V.`,
        [`Find the oxidation potential corresponding to the anode reaction in V.`, n/10, `Reverse the reduction reaction and its potential sign.`, `The oxidation potential is +${n/10} V.`],
        [`Find E°cell in V.`, (n+1)/10, `Add the reversed anode potential to cathode reduction potential.`, `0.10 + ${n/10} = ${(n+1)/10} V.`]
      ];
    }],
    [13, "Scale a half-reaction without scaling voltage", "Multiplying half-reaction coefficients scales transferred charge and Gibbs energy, while electrode voltage stays fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A half-reaction takes two electrons per unit and has E° = +0.30 V. Multiply its coefficients by ${n}.`,
        [`Find electrons per rescaled reaction event.`, 2*n, `Multiply the electron coefficient too.`, `The rescaled event transfers ${2*n} electrons.`],
        [`Find the rescaled reduction potential in V.`, 0.3, `Voltage is energy per unit charge.`, `The ratio remains +0.30 V.`]
      ];
    }],
    [11, "Build Q for a cell reaction", "In a reaction quotient the powers follow the balanced coefficients. Pure solids have unit activity.", variant => {
      const n = 2 + variant % 4;
      return [
        `For Zn(s) + Cu²⁺ → Zn²⁺ + Cu(s), use zinc ion activity 0.10 and copper ion activity 10^−${n}.`,
        [`How many ion-activity terms appear explicitly in Q?`, 2, `Leave out both pure solids.`, `Zn²⁺ is in the numerator and Cu²⁺ in the denominator.`],
        [`Find log₁₀Q.`, n-1, `Use 10⁻¹ divided by 10^−${n}.`, `Q = 10^${n-1}, so its base-ten log is ${n-1}.`]
      ];
    }],
    [12, "Apply the Nernst correction", "At about 298 K, E = E° − (0.0592 V/z) log₁₀Q, with z the electron count per balanced reaction.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take E°cell = 1.00 V, z = 2 and Q = 10^${n}.`,
        [`Find log₁₀Q.`, n, `Read the exponent on ten.`, `log₁₀Q = ${n}.`],
        [`Find Ecell in V to four decimal places.`, 1-0.0296*n, `Subtract 0.0296 times the logarithm.`, `The positive log reduces the voltage to ${(1-0.0296*n).toFixed(4)} V.`]
      ];
    }],
    [12, "Understand a concentration cell", "Identical electrodes can give a cell voltage because ion activities differ. For metal-ion reduction, the richer side has the higher reduction potential.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two M²⁺/M electrodes have richer-to-leaner activity ratio 10^${n} at about 298 K. Use coefficient 0.0592 V.`,
        [`Find the logarithm of the richer-to-leaner ratio.`, n, `Take log₁₀ of the power of ten.`, `The log ratio is ${n}.`],
        [`Find cell voltage in V to four decimal places.`, 0.0296*n, `Divide 0.0592 by two, then multiply by the log ratio.`, `The concentration difference gives ${(0.0296*n).toFixed(4)} V.`]
      ];
    }],
    [14, "Relate voltage to Gibbs energy", "For the stated reaction, ΔG = −zFE. A positive cell voltage implies a negative Gibbs energy change.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take E = ${n/10} V, electron count z = 2 and F ≈ 96.5 kC/mol of electrons.`,
        [`Find charge transferred per mole of reaction in kC/mol.`, 193, `Multiply z by F.`, `2 × 96.5 = 193 kC/mol.`],
        [`Find ΔG in kJ/mol of reaction.`, -19.3*n, `Multiply charge by voltage with the minus sign.`, `ΔG = −193 × ${n/10} = ${Number((-19.3*n).toFixed(2))} kJ/mol.`]
      ];
    }],
    [13, "Relate standard voltage to K", "At about 298 K, E° = (0.0592 V/z) log₁₀K. At equilibrium actual E for the cell reaction is zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A two-electron model reaction has E° = ${(0.0296*n).toFixed(4)} V. Use coefficient 0.0592 V.`,
        [`Find log₁₀K.`, n, `Multiply E° by z and divide by 0.0592 V.`, `The log is ${n}.`],
        [`Find K.`, 10**n, `Raise ten to that exponent.`, `K = 10^${n} = ${10**n}.`]
      ];
    }],
    [6, "Get charge from a current", "An ampere equals one coulomb per second. For steady current, Q = It.", variant => {
      const n = 2 + variant % 4;
      return [
        `A current of ${n} A flows for 3 minutes.`,
        [`Find the elapsed time in seconds.`, 180, `Multiply minutes by 60.`, `3 minutes is 180 s.`],
        [`Find charge in coulombs.`, 180*n, `Multiply current by time.`, `Q = ${n} × 180 = ${180*n} C.`]
      ];
    }],
    [6, "Convert charge to moles of electrons", "One mole of electrons has charge magnitude approximately 96,500 C.", variant => {
      const n = 2 + variant % 4;
      return [
        `An electrolysis transfers ${965*n} C. Use F = 96,500 C/mol.`,
        [`Find charge as a fraction of one Faraday.`, n/100, `Compare the transferred charge with F.`, `The ratio is ${n}/100.`],
        [`Find millimoles of electrons transferred.`, 10*n, `Convert the fractional mole to mmol.`, `${n}/100 mol = ${10*n} mmol of electrons.`]
      ];
    }],
    [7, "Predict metal deposition mass", "Use electron amount to get metal amount, then multiply by molar mass. Assume all current goes to the stated deposition.", variant => {
      const n = 2 + variant % 4;
      return [
        `A copper cathode receives ${1930*n} C. Use Cu²⁺ + 2e⁻ → Cu, F = 96,500 C/mol and M(Cu) = 64 g/mol.`,
        [`Find the copper deposited in mmol.`, 10*n, `Convert charge to moles of electrons and divide by two.`, `The charge supplies ${20*n} mmol electrons, or ${10*n} mmol copper.`],
        [`Find copper mass in grams.`, 0.64*n, `Each mmol of Cu weighs 0.064 g.`, `${10*n} × 0.064 = ${Number((0.64*n).toFixed(2))} g.`]
      ];
    }],
    [7, "Compare metals at equal charge", "For equal charge and complete current efficiency, compare molar masses divided by their electron counts.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two cells each receive ${1930*n} C. One deposits Ag from Ag⁺, M = 108 g/mol. The other deposits Cu from Cu²⁺, M = 64 g/mol. Use F = 96,500 C/mol.`,
        [`Find the mass of silver in grams.`, 2.16*n, `One electron deposits one Ag atom.`, `${20*n} mmol of Ag gives ${Number((2.16*n).toFixed(2))} g.`],
        [`Find the silver-to-copper mass ratio.`, 27/8, `The Cu cell deposits half as many moles of metal.`, `Compare 108 to 64/2. The ratio is 108/32 = 27/8.`]
      ];
    }],
    [24, "Include current efficiency", "If only a fraction of the current forms the target, use that fraction of the total charge for its stoichiometry.", variant => {
      const n = 2 + variant % 4;
      return [
        `Total charge is ${1930*n} C in a copper deposition, with 50% efficiency. Use F = 96,500 C/mol and Cu²⁺ at the cathode.`,
        [`Find the useful charge in C.`, 965*n, `Only half the supplied charge deposits copper.`, `Useful charge is ${965*n} C.`],
        [`Find mmol of copper produced.`, 5*n, `Convert useful charge to electron amount and divide by two.`, `The useful electrons amount to ${10*n} mmol, which deposits ${5*n} mmol Cu.`]
      ];
    }],
    [16, "Add voltage for cells in series", "Series cells add their potential differences when their polarities aid one another.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model battery contains ${n} identical series cells, each 2.0 V.`,
        [`Find the pack voltage in V.`, 2*n, `Add voltages of all cells.`, `The cells contribute ${2*n} V together.`],
        [`How much electrical energy in joules is released when the pack moves 3 C across that potential?`, 6*n, `Energy equals charge times potential difference.`, `3 × ${2*n} = ${6*n} J.`]
      ];
    }],
    [16, "Balance fuel-cell charge transfer", "Use the overall reaction and half-reactions together. Each H₂ molecule loses two electrons when converted to water.", variant => {
      const n = 2 + variant % 4;
      return [
        `In an ideal H₂/O₂ cell, ${2*n} mmol H₂ reacts by 2H₂ + O₂ → 2H₂O.`,
        [`Find mmol of oxygen consumed.`, n, `One O₂ reacts for every two H₂.`, `The oxygen amount is ${n} mmol.`],
        [`Find mmol of electrons passed through the external circuit.`, 4*n, `Each H₂ transfers two electrons.`, `${2*n} × 2 = ${4*n} mmol electrons.`]
      ];
    }],
    [17, "Account for sacrificial metal loss", "In sacrificial protection the added metal is the oxidised anode, supplying electrons to the protected metal.", variant => {
      const n = 2 + variant % 4;
      return [
        `In an idealised charge-balance exercise, ${n} mmol Zn becomes Zn²⁺ at the sacrificial anode.`,
        [`Find electrons transferred in mmol.`, 2*n, `Zinc oxidation releases two electrons per zinc atom.`, `The anode supplies ${2*n} mmol electrons.`],
        [`Find charge delivered in C using F = 96,500 C/mol.`, 193*n, `Convert millimoles of electrons to moles before multiplying by F.`, `${2*n/1000} mol × 96,500 = ${193*n} C.`]
      ];
    }],
    [13, "Use the hydrogen reference electrode", "At about 298 K and unit hydrogen gas activity, the hydrogen reduction potential is −0.0592 V times pH relative to the standard hydrogen electrode.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hydrogen electrode has unit hydrogen gas activity at about 298 K and [H₃O⁺] ≈ 10^−${n} M.`,
        [`Find pH using the concentration approximation.`, n, `Take the negative logarithm.`, `The pH is ${n}.`],
        [`Find the reduction potential in V to four decimal places.`, -0.0592*n, `Multiply pH by −0.0592 V.`, `The reduction potential is ${(-0.0592*n).toFixed(4)} V.`]
      ];
    }],
  ]
};
