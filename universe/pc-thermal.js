// Original exercises based on the checked ALLEN Thermodynamics and Thermochemistry modules.
(window.KgPhysicalCourses ||= {})['c-thermodynamics-thermochemistry'] = {
  name: 'Thermodynamics & Thermochemistry',
  source: 'ALLEN · Thermodynamics and Thermochemistry',
  lessons: [
    ["7 (Thermodynamics PDF)", "Heat crossing a boundary", "In chemistry a system takes positive heat when energy enters it as heat.", variant => {
      const n = 2 + variant % 4;
      return [
        `A closed system absorbs ${12*n} J of heat and later releases ${3*n} J.`,
        [`What signed q in J describes the second step?`, -3*n, `Energy leaving the system is negative.`, `The second step has q = −${3*n} J.`],
        [`Find net q in J.`, 9*n, `Add the two signed heats.`, `${12*n} − ${3*n} = ${9*n} J.`]
      ];
    }],
    ["6 (Thermodynamics PDF)", "Expansion work", "At constant external pressure, work on the system is w = −PₑₓₜΔV. A kPa·L equals a joule.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas expands from 2 L to ${n+2} L against a constant 100 kPa.`,
        [`Find the signed volume change in L.`, n, `Subtract initial volume from final volume.`, `ΔV = ${n} L.`],
        [`Find the work on the system in J.`, -100*n, `Use a minus sign for expansion.`, `w = −100 × ${n} = −${100*n} J.`]
      ];
    }],
    ["6 (Thermodynamics PDF)", "Compression work", "Compression gives negative ΔV and transfers energy to the system by work.", variant => {
      const n = 2 + variant % 4;
      return [
        `A piston compresses gas from ${n+3} L to 3 L at constant external pressure 120 kPa.`,
        [`Find ΔV in L.`, -n, `Final volume minus initial volume is negative.`, `3 − ${n+3} = −${n} L.`],
        [`Find work on the system in J.`, 120*n, `Negate the pressure times the signed volume change.`, `−120 × (−${n}) = ${120*n} J.`]
      ];
    }],
    ["7 (Thermodynamics PDF)", "Free expansion", "Pressure-volume work depends on the external pressure. A vacuum exerts zero opposing pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas in an insulated rigid vessel expands into a vacuum and occupies ${n} additional litres. No other work occurs.`,
        [`Find w in J.`, 0, `What pressure opposes expansion?`, `At zero external pressure, pressure-volume work is zero.`],
        [`Find ΔU in J.`, 0, `Insulation also makes q zero.`, `ΔU = q + w = 0.`]
      ];
    }],
    ["8 (Thermodynamics PDF)", "Balance heat and work", "The first law for a closed system uses ΔU = q + w. Both contributions must use the system's sign convention.", variant => {
      const n = 2 + variant % 4;
      return [
        `A system receives ${15*n} J of heat and does ${4*n} J of work on its surroundings.`,
        [`Find signed w in J.`, -4*n, `Work done by the system takes energy out.`, `The work on the system is −${4*n} J.`],
        [`Find ΔU in J.`, 11*n, `Add heat and signed work.`, `${15*n} − ${4*n} = ${11*n} J.`]
      ];
    }],
    ["8 (Thermodynamics PDF)", "Recover a missing heat", "Rearrange the first law only after giving work the correct sign.", variant => {
      const n = 2 + variant % 4;
      return [
        `Internal energy rises ${8*n} J while the surroundings do ${11*n} J of work on the system.`,
        [`Find signed w in J.`, 11*n, `Energy enters by work.`, `w = +${11*n} J.`],
        [`Find signed q in J.`, -3*n, `Use ΔU − w.`, `${8*n} − ${11*n} = −${3*n} J, so heat is released.`]
      ];
    }],
    ["8 (Thermodynamics PDF)", "Close an energy cycle", "After a full cycle the system returns to its initial state, so net ΔU is zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A system completes a cycle and absorbs net heat ${10*n} J.`,
        [`Find ΔU for the cycle in J.`, 0, `Compare the beginning and end states.`, `Internal energy is a state function.`],
        [`Find the net work on the system in J.`, -10*n, `Use w = ΔU − q.`, `The system does ${10*n} J of net work on its surroundings.`]
      ];
    }],
    ["9 (Thermodynamics PDF)", "Heat at fixed volume", "At fixed volume a closed system doing only pressure-volume work has w = 0, hence qᵥ = ΔU.", variant => {
      const n = 2 + variant % 4;
      return [
        `A process in a rigid vessel releases heat of magnitude ${9*n} J. There is no other work.`,
        [`Find signed qᵥ in J.`, -9*n, `Heat is leaving.`, `qᵥ = −${9*n} J.`],
        [`Find ΔU in J.`, -9*n, `The volume cannot change.`, `The internal energy decreases by the heat released.`]
      ];
    }],
    ["9 (Thermodynamics PDF)", "Heat at fixed pressure", "At constant pressure with only pressure-volume work, qₚ = ΔH for the closed system.", variant => {
      const n = 2 + variant % 4;
      return [
        `A process absorbs ${30*n} J of heat at fixed pressure. Its signed pressure-volume work is −${7*n} J.`,
        [`Find ΔH in J.`, 30*n, `Use the fixed-pressure heat relation.`, `The heat supplied is the enthalpy rise.`],
        [`Find ΔU in J.`, 23*n, `Apply the first law to heat and signed work.`, `${30*n} − ${7*n} = ${23*n} J.`]
      ];
    }],
    ["9 (Thermodynamics PDF)", "Calculate an enthalpy change", "Enthalpy is H = U + PV. At constant P, ΔH = ΔU + PΔV.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 100 kPa, ΔU = ${25*n} J and the volume grows by ${n/10} L.`,
        [`Find PΔV in joules.`, 10*n, `Use kPa·L as joules.`, `100 × ${n/10} = ${10*n} J.`],
        [`Find ΔH in J.`, 35*n, `Add the change of PV to ΔU.`, `${25*n} + ${10*n} = ${35*n} J.`]
      ];
    }],
    ["10 (Thermodynamics PDF)", "Heat capacity versus molar heat capacity", "Multiply the molar heat capacity by the amount to get the heat capacity of the sample.", variant => {
      const n = 2 + variant % 4;
      return [
        `At constant volume, ${n} mol of a gas has Cᵥ,ₘ = 20 J/(mol·K). Raise its temperature by 5 K.`,
        [`Find the sample heat capacity in J/K.`, 20*n, `Multiply the per-mole value by the amount.`, `The sample has ${20*n} J/K of heat capacity.`],
        [`Find the heat supplied in J.`, 100*n, `Multiply by the temperature rise.`, `${20*n} × 5 = ${100*n} J.`]
      ];
    }],
    ["13 (Thermodynamics PDF)", "Relate Cₚ to Cᵥ", "For an ideal gas, molar Cₚ − Cᵥ = R. Heating at constant pressure also allows expansion.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take molar Cᵥ = 20 J/(mol·K) and R ≈ 8 J/(mol·K). Heat ${n} mol by 10 K at constant pressure.`,
        [`Find molar Cₚ in J/(mol·K).`, 28, `Add R to Cᵥ.`, `20 + 8 = 28 J/(mol·K).`],
        [`Find qₚ in J.`, 280*n, `Multiply Cₚ by amount and temperature rise.`, `28 × ${n} × 10 = ${280*n} J.`]
      ];
    }],
    ["12 (Thermodynamics PDF)", "Equipartition for a monatomic gas", "In the classical ideal model, three translational degrees each contribute RT/2 per mole.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take ${n} moles of a monatomic ideal gas. Its value of RT is 2400 J/mol.`,
        [`Find its molar internal thermal energy in J/mol.`, 3600, `Multiply RT by 3/2.`, `Three equal translational contributions sum to 3600 J/mol.`],
        [`Find the total internal thermal energy in J.`, 3600*n, `Multiply by moles.`, `The total in this model is ${3600*n} J.`]
      ];
    }],
    ["13 (Thermodynamics PDF)", "Reversible isothermal expansion", "For an ideal gas at constant temperature, ΔU = 0. Reversible expansion work is −nRT ln(V₂/V₁).", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} mol at constant T. RT = 2400 J/mol and V₂/V₁ = e.`,
        [`Find the natural logarithm of the volume ratio.`, 1, `ln and the exponential undo each other.`, `ln(e) = 1.`],
        [`Find the work on the system in J.`, -2400*n, `Use negative nRT times the logarithm.`, `The system does ${2400*n} J of work, so its w is negative.`]
      ];
    }],
    ["14 (Thermodynamics PDF)", "Irreversible isothermal expansion", "For an ideal gas, isothermal ΔU = 0 even against a fixed external pressure. Use that actual external pressure to find work.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas expands by ${n} L at constant temperature against 50 kPa.`,
        [`Find the work on the gas in J.`, -50*n, `Use −PₑₓₜΔV.`, `The work on the system is −${50*n} J.`],
        [`Find q in J.`, 50*n, `Set q + w to zero.`, `Heat of ${50*n} J enters to balance the work out.`]
      ];
    }],
    ["15 (Thermodynamics PDF)", "Adiabatic expansion", "An adiabatic system exchanges no heat. Its internal energy falls if it does work.", variant => {
      const n = 2 + variant % 4;
      return [
        `An insulated gas does ${60*n} J of expansion work and no other work. Treat heat transfer as zero.`,
        [`Find signed w in J.`, -60*n, `Work leaves the gas.`, `Work on the gas is −${60*n} J.`],
        [`Find ΔU in J.`, -60*n, `For adiabatic change q = 0.`, `Internal energy falls by ${60*n} J.`]
      ];
    }],
    ["15 (Thermodynamics PDF)", "Temperature after reversible adiabatic expansion", "For a reversible adiabatic ideal-gas change with constant γ, TV^(γ−1) stays fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take γ = 1.5, initial T = ${200*n} K, and V₂/V₁ = 4.`,
        [`Find (V₂/V₁)^(γ−1).`, 2, `The exponent is one half.`, `The square root of four is two.`],
        [`Find final T in K.`, 100*n, `Temperature is multiplied by the inverse of that factor.`, `${200*n} ÷ 2 = ${100*n} K.`]
      ];
    }],
    ["18 (Thermodynamics PDF)", "Connect reaction ΔH and ΔU", "At common temperature for ideal gases, neglecting condensed-phase PV, ΔH − ΔU = Δn(g)RT.", variant => {
      const n = 2 + variant % 4;
      return [
        `A reaction consumes ${3*n} mol gas and forms ${n} mol gas at fixed T. Use RT = 2.5 kJ/mol and ΔU = −${10*n} kJ.`,
        [`Find signed Δn(g) in mol.`, -2*n, `Subtract gas reactant moles from gas product moles.`, `${n} − ${3*n} = −${2*n} mol.`],
        [`Find ΔH in kJ.`, -15*n, `Add Δn(g)RT with its sign.`, `−${10*n} − ${5*n} = −${15*n} kJ.`]
      ];
    }],
    ["24 (Thermodynamics PDF)", "Entropy of melting", "For reversible melting at the transition temperature, entropy increases by ΔHfus/T.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample melts reversibly at 300 K and absorbs ${6*n} kJ.`,
        [`Convert its heat intake to joules.`, 6000*n, `Multiply kJ by 1000.`, `The melting sample takes in ${6000*n} J.`],
        [`Find ΔS in J/K.`, 20*n, `Divide the heat by the transition temperature.`, `${6000*n} ÷ 300 = ${20*n} J/K.`]
      ];
    }],
    ["23 (Thermodynamics PDF)", "Entropy under isothermal expansion", "An ideal gas has ΔS = nR ln(V₂/V₁) at constant temperature. Use a reversible reference path even if the actual path differs.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas of ${n} mol expands isothermally to e times its volume. Use R ≈ 8 J/(mol·K).`,
        [`Find ln(V₂/V₁).`, 1, `The ratio is e.`, `The natural log is one.`],
        [`Find ΔS in J/K.`, 8*n, `Multiply nR by the logarithm.`, `${n} × 8 × 1 = ${8*n} J/K.`]
      ];
    }],
    ["25 (Thermodynamics PDF)", "Entropy of the surroundings", "A large reservoir at fixed T gains the heat the system loses. Its entropy change is qₛᵤᵣᵣ/T.", variant => {
      const n = 2 + variant % 4;
      return [
        `A system releases ${9*n} kJ into a 300 K reservoir. The system entropy change is −${10*n} J/K.`,
        [`Find the reservoir entropy change in J/K.`, 30*n, `The reservoir gains ${9000*n} J.`, `${9000*n} ÷ 300 = ${30*n} J/K.`],
        [`Find total entropy change in J/K.`, 20*n, `Add the system's signed entropy change.`, `${30*n} − ${10*n} = ${20*n} J/K.`]
      ];
    }],
    ["21 (Thermodynamics PDF)", "Carnot efficiency", "The maximum heat-engine efficiency between two reservoirs is 1 − T꜀/Tₕ, with both in kelvin.", variant => {
      const n = 2 + variant % 4;
      return [
        `A reversible heat engine receives ${20*n} kJ at 600 K and rejects heat to 300 K.`,
        [`Find the efficiency as a fraction.`, 0.5, `Subtract the cold-to-hot ratio from one.`, `1 − 300/600 = 0.5.`],
        [`Find the useful work output in kJ.`, 10*n, `Multiply heat input by efficiency.`, `Half of ${20*n} kJ becomes work.`]
      ];
    }],
    ["27 (Thermodynamics PDF)", "Keep entropy and enthalpy units consistent", "At constant temperature, ΔG = ΔH − TΔS. Convert J to kJ before combining energy terms.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 300 K a reaction has ΔH = ${5*n} kJ and ΔS = ${20*n} J/K.`,
        [`Find TΔS in kJ.`, 6*n, `Multiply by kelvin, then divide by 1000.`, `300 × ${20*n} J = ${6*n} kJ.`],
        [`Find ΔG in kJ.`, -n, `Subtract TΔS from ΔH.`, `${5*n} − ${6*n} = −${n} kJ.`]
      ];
    }],
    ["28 (Thermodynamics PDF)", "Find the sign-change temperature", "If both ΔH and ΔS are positive and nearly constant, the condition ΔG = 0 gives the crossover temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model process has ΔH = ${12*n} kJ/mol and ΔS = ${30*n} J/(mol·K).`,
        [`Convert ΔH to J/mol.`, 12000*n, `Multiply by 1000.`, `ΔH = ${12000*n} J/mol.`],
        [`Find the crossover temperature in K.`, 400, `Use ΔH divided by ΔS in matched units.`, `${12000*n} ÷ ${30*n} = 400 K.`]
      ];
    }],
    ["1 (Thermochemistry PDF)", "Scale and reverse a thermochemical equation", "Multiplying a reaction by a factor scales its enthalpy. Reversing a reaction changes its sign.", variant => {
      const n = 2 + variant % 4;
      return [
        `A → B releases ${10*n} kJ per mole of A at constant pressure.`,
        [`Find ΔH in kJ for converting 3 mol A to B.`, -30*n, `Release is negative, and three times as much reacts.`, `3 × (−${10*n}) = −${30*n} kJ.`],
        [`Find ΔH in kJ for the reverse change of those same amounts.`, 30*n, `Reverse the sign without changing the amount.`, `The reverse process absorbs ${30*n} kJ.`]
      ];
    }],
    ["2 (Thermochemistry PDF)", "Add enthalpies with Hess's law", "Reaction enthalpy depends on endpoints. An intermediate can cancel when the steps add.", variant => {
      const n = 2 + variant % 4;
      return [
        `A → B has ΔH = −${40*n} kJ/mol. C → B has ΔH = −${10*n} kJ/mol.`,
        [`Find ΔH for B → C in kJ/mol.`, 10*n, `Reverse the given C → B reaction.`, `Its reverse absorbs ${10*n} kJ/mol.`],
        [`Find ΔH for A → C in kJ/mol.`, -30*n, `Add A → B and B → C so B cancels.`, `−${40*n} + ${10*n} = −${30*n} kJ/mol.`]
      ];
    }],
    ["4 (Thermochemistry PDF)", "Use standard formation enthalpies", "Sum product formation enthalpies with stoichiometric coefficients and subtract the corresponding reactant sum.", variant => {
      const n = 2 + variant % 4;
      return [
        `For model reaction A₂ + B₂ → 2AB, A₂ and B₂ are elements in their standard states. ΔHf°(AB) = −${15*n} kJ/mol.`,
        [`Find the summed formation enthalpy of the reactants in kJ for one mole of reaction as written.`, 0, `Standard states of elements have zero formation enthalpy by convention.`, `Both reactant contributions are zero.`],
        [`Find ΔH° in kJ for one mole of reaction as written.`, -30*n, `Count two moles of the product.`, `2 × (−${15*n}) − 0 = −${30*n} kJ.`]
      ];
    }],
    ["5 (Thermochemistry PDF)", "Interpret a bomb calorimeter", "At fixed volume, a reaction's heat equals its ΔU when there is no other work. The reaction and calorimeter exchange equal and opposite heat.", variant => {
      const n = 2 + variant % 4;
      return [
        `A calibrated bomb calorimeter has C = ${n} kJ/K and warms by 2 K. Neglect heat leaks and ignition corrections.`,
        [`Find the heat gained by the calorimeter in kJ.`, 2*n, `Multiply its calibrated heat capacity by the rise in temperature.`, `The calorimeter gains ${2*n} kJ.`],
        [`Find the reaction's ΔU in kJ for the amount reacted.`, -2*n, `At constant volume, q for the reaction is ΔU.`, `The reaction lost the heat gained by the apparatus, so ΔU = −${2*n} kJ.`]
      ];
    }],
    ["7 (Thermochemistry PDF)", "Estimate enthalpy from bond energies", "Bond breaking requires energy. Bond formation releases energy. Average gas-phase bond energies give an estimate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model gas-phase change breaks two bonds of ${20*n} kJ/mol each and forms two of ${30*n} kJ/mol each per mole of reaction.`,
        [`Find the energy needed to break the bonds in kJ/mol.`, 40*n, `Multiply the energy per bond by two.`, `Breaking requires +${40*n} kJ/mol.`],
        [`Estimate ΔH in kJ/mol.`, -20*n, `Subtract the sum for bonds formed.`, `${40*n} − ${60*n} = −${20*n} kJ/mol.`]
      ];
    }],
    ["11 (Thermochemistry PDF)", "Close an ionic enthalpy cycle", "In a Born–Haber cycle, add all signed steps to reach the standard formation enthalpy. State the lattice sign convention explicitly.", variant => {
      const n = 2 + variant % 4;
      return [
        `For a model salt, steps to make gaseous ions sum to +${15*n} kJ/mol and ΔHf° of the solid is −${25*n} kJ/mol.`,
        [`Find the difference ΔHf° minus the gaseous-ion step sum in kJ/mol.`, -40*n, `Use the signed formation enthalpy.`, `−${25*n} − ${15*n} = −${40*n} kJ/mol.`],
        [`Find the lattice dissociation enthalpy in kJ/mol.`, 40*n, `The previous step was solid formation from gaseous ions. Reverse that step.`, `The dissociation enthalpy is +${40*n} kJ/mol.`]
      ];
    }],
  ]
};
