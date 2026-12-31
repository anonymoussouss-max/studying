// Original guided problems based on ALLEN’s Thermal Physics module.
(window.KgPhysicalCourses ||= {})['p-kinetic-theory-of-gases'] = {
  name: 'Kinetic Theory of Gases',
  source: 'ALLEN · Thermal Physics',
  lessons: [
    [35, "Start with pressure times volume", "In SI, pressure times volume is in joules. An ideal gas obeys PV = nRT.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas has pressure 100 kPa and fills ${n} L at 300 K. Use R = 8.3 J/(mol·K).`,
        [`Find PV in J.`, 100*n, `A kilopascal times a litre is one joule.`, `PV = 100 × ${n} = ${100*n} J.`],
        [`Find the amount of gas in mol.`, 100*n/2490, `Divide PV by RT at the given temperature.`, `The amount is ${100*n}/2490 mol.`]
      ];
    }],
    [35, "Convert mass into amount of gas", "Use the same mass units in n = m/M before applying the equation of state.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed sample contains ${4*n} g of helium, whose molar mass is 4 g/mol. Assume ideal behaviour at 300 K and use R = 8.3 J/(mol·K).`,
        [`Find the gas amount in mol.`, n, `Divide its mass by 4 g/mol.`, `The sample contains ${n} mol.`],
        [`Find PV in J.`, 2490*n, `Multiply the amount by RT.`, `PV = ${n} × 8.3 × 300 = ${2490*n} J.`]
      ];
    }],
    [35, "Connect molecules to pressure", "The microscopic equation is PV = NkBT, where N counts molecules.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed box contains ${2*n} × 10²² molecules. At one temperature kBT equals 4 × 10⁻²¹ J per molecule.`,
        [`Give PV in J.`, 80*n, `Multiply the number of molecules by kBT.`, `PV = ${2*n} × 4 × 10 = ${80*n} J.`],
        [`Find the pressure in kPa if the box volume is 2 L.`, 40*n, `In kPa and litres, PV has the same numerical value in J.`, `P = ${80*n}/2 = ${40*n} kPa.`]
      ];
    }],
    [36, "Compress at constant temperature", "At fixed gas amount and temperature, volume and pressure are inversely proportional.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas begins at ${20*n} kPa and 6 L. A piston compresses it slowly to 2 L at constant temperature.`,
        [`Find the initial PV in J.`, 120*n, `Multiply initial pressure in kPa by volume in L.`, `Initial PV = ${120*n} J.`],
        [`Find final pressure in kPa.`, 60*n, `The volume is one third as large, so the pressure triples.`, `Pfinal = ${60*n} kPa.`]
      ];
    }],
    [37, "Expand at constant pressure", "At fixed pressure and amount, volume is proportional to absolute temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas occupies ${3*n} L at 300 K. It warms to 400 K under the same pressure.`,
        [`Find the ratio of final to initial temperature.`, 4/3, `Use the kelvin values directly.`, `Tfinal/Tinitial = 400/300 = 4/3.`],
        [`Find the final volume in litres.`, 4*n, `Multiply the starting volume by the temperature ratio.`, `Vfinal = ${3*n} × 4/3 = ${4*n} L.`]
      ];
    }],
    [38, "Warm a rigid container", "At fixed volume and gas amount, pressure is proportional to absolute temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed rigid container initially holds ideal gas at 250 K and ${40*n} kPa. It is warmed to 300 K.`,
        [`Find the ratio of final to initial pressure.`, 1.2, `The pressure ratio equals the kelvin temperature ratio.`, `Pfinal/Pinitial = 300/250 = 1.2.`],
        [`Find the final pressure in kPa.`, 48*n, `Multiply the initial pressure by 1.2.`, `Pfinal = ${48*n} kPa.`]
      ];
    }],
    [37, "Change pressure and volume together", "At fixed amount, PV/T is the same at any two equilibrium states of an ideal gas.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas initially has pressure ${10*n} kPa, volume 2 L and temperature 300 K. At the final state pressure is ${15*n} kPa and volume is 3 L.`,
        [`Find final PV divided by initial PV.`, 2.25, `Multiply the pressure ratio by the volume ratio.`, `The ratio is 1.5 × 1.5 = 2.25.`],
        [`Find final temperature in K.`, 675, `The absolute temperature changes by the same factor as PV.`, `Tfinal = 300 × 2.25 = 675 K.`]
      ];
    }],
    [37, "Track amount lost from a rigid vessel", "With temperature and volume fixed, remaining amount is proportional to remaining absolute pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rigid vessel initially contains ${4*n} mol of gas at 200 kPa. It leaks until pressure reaches 150 kPa, while temperature stays fixed.`,
        [`Find the amount still in the vessel in mol.`, 3*n, `The final pressure is 3/4 of the original.`, `The remaining amount is ${3*n} mol.`],
        [`Find the amount that escaped in mol.`, n, `Subtract the final amount from the original amount.`, `Escaped amount = ${4*n} − ${3*n} = ${n} mol.`]
      ];
    }],
    [38, "Use equal volumes at equal conditions", "Avogadro’s law gives equal amounts for equal volumes of ideal gases at the same pressure and temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `At matched pressure and temperature, one cylinder contains ${4*n} g of helium with molar mass 4 g/mol. An equal-volume cylinder contains neon with molar mass 20 g/mol.`,
        [`Find the amount of neon in mol.`, n, `Use the helium amount and the equal-volume condition.`, `Both contain ${n} mol.`],
        [`Find the neon mass in g.`, 20*n, `Multiply its amount by its own molar mass.`, `mNe = ${n} × 20 = ${20*n} g.`]
      ];
    }],
    [36, "Relate pressure to gas density", "Combining ρ = m/V and PV = nRT gives ρ = PM/(RT).", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas with M = 0.020 kg/mol is at 300 K and pressure ${(24.9*n).toFixed(1)} kPa. Use R = 8.3 J/(mol·K).`,
        [`Find molar concentration in mol/m³.`, 10*n, `Divide absolute pressure in Pa by RT.`, `P/RT = ${24900*n}/2490 = ${10*n} mol/m³.`],
        [`Find mass density in kg/m³.`, 0.2*n, `Multiply molar concentration by mass per mole.`, `ρ = ${10*n} × 0.020 = ${n}/5 kg/m³.`]
      ];
    }],
    [38, "Find a partial pressure from a mole fraction", "An ideal mixture has Pi = xiP. Use amount fractions rather than mass fractions.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas mixture has ${n} mol of helium and ${3*n} mol of argon. Total pressure is ${40*n} kPa.`,
        [`Find the helium mole fraction.`, 0.25, `Divide the helium amount by the total amount.`, `xHe = ${n}/${4*n} = 1/4.`],
        [`Find helium partial pressure in kPa.`, 10*n, `Multiply total pressure by the helium mole fraction.`, `PHe = ${40*n}/4 = ${10*n} kPa.`]
      ];
    }],
    [38, "Turn masses into partial pressures", "Convert each mass to moles before calculating mixture composition.", variant => {
      const n = 2 + variant % 4;
      return [
        `A vessel at total pressure 150 kPa contains ${4*n} g of helium and ${80*n} g of argon. Use helium M = 4 g/mol and argon M = 40 g/mol.`,
        [`Find the argon mole fraction.`, 2/3, `The amounts are ${n} mol of helium and ${2*n} mol of argon.`, `xAr = ${2*n}/${3*n} = 2/3.`],
        [`Find the argon partial pressure in kPa.`, 100, `Use PAr = xArPtotal.`, `PAr = 150 × 2/3 = 100 kPa.`]
      ];
    }],
    [35, "Use pressure balance in two connected vessels", "At a common pressure, ideal gas in separate temperature zones has amount proportional to V/T in each zone.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two connected vessels have equal volume. One is held at 300 K and the other at 600 K. The total gas amount is ${3*n} mol. Neglect connecting-tube volume.`,
        [`Give the ratio of the cold vessel’s amount to the hot vessel’s amount.`, 2, `At equal pressure and volume, amount varies as 1/T.`, `The cold vessel contains twice as much gas.`],
        [`Find the amount in the cold vessel in mol.`, 2*n, `Split the total amount in the ratio 2 to 1.`, `The cold vessel contains ${2*n} mol.`]
      ];
    }],
    [40, "Follow an elastic bounce off a wall", "Elastic reflection reverses the normal momentum. The wall receives the opposite impulse.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas molecule arrives at a wall with normal momentum +${n} × 10⁻²³ kg·m/s, toward the wall. It reflects elastically.`,
        [`Give the molecule’s signed momentum change as a multiple of 10⁻²³ kg·m/s.`, -2*n, `Subtract +p from −p.`, `The change is −${2*n} × 10⁻²³ kg·m/s.`],
        [`Give the signed impulse on the wall as a multiple of 10⁻²³ N·s.`, 2*n, `The wall receives the opposite momentum change.`, `The wall’s impulse is +${2*n} × 10⁻²³ N·s.`]
      ];
    }],
    [41, "Build pressure from many collisions", "Force is normal impulse per unit time. Divide force by wall area for pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a surface of area 0.01 m², each elastic collision delivers normal impulse 2 × 10⁻²³ N·s. A total of ${5*n} × 10²¹ collisions occur each second.`,
        [`Find the mean normal force in N.`, 0.1*n, `Multiply impulse per collision by collision rate.`, `Mean force is ${n}/10 N.`],
        [`Find pressure in Pa.`, 10*n, `Divide by the given wall area.`, `Pressure is (${n}/10)/0.01 = ${10*n} Pa.`]
      ];
    }],
    [40, "Link microscopic speed to pressure", "For isotropic motion, P = ρvrms²/3.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas of density ${n} kg/m³ has molecular RMS speed 300 m/s.`,
        [`Find the mean squared molecular speed in m²/s².`, 90000, `Square the RMS speed.`, `The mean squared speed is 90000 m²/s².`],
        [`Find the pressure in kPa.`, 30*n, `Multiply by density and divide by 3, then convert Pa to kPa.`, `P = ${n} × 90000/3 Pa = ${30*n} kPa.`]
      ];
    }],
    [40, "Use isotropy to find one component", "In an isotropic gas, the mean squares of three perpendicular velocity components are equal.", variant => {
      const n = 2 + variant % 4;
      return [
        `A motionless gas sample has mean squared molecular speed ${3*n*10000} m²/s².`,
        [`Find mean square of its x velocity component in m²/s².`, 10000*n, `Each perpendicular component contributes one third to the total mean square.`, `Mean vx² = ${10000*n} m²/s².`],
        [`Find the mean signed x velocity in m/s.`, 0, `For every direction, the opposite direction is equally represented on average.`, `Mean vx = 0 even though mean vx² is positive.`]
      ];
    }],
    [47, "Separate mean velocity and mean speed", "Average signed velocity keeps direction. Mean speed averages nonnegative magnitudes.", variant => {
      const n = 2 + variant % 4;
      return [
        `Four particles move along x with velocities −${n}, −${3*n}, +${n} and +${3*n} m/s.`,
        [`Find their mean signed velocity in m/s.`, 0, `Opposite signed velocities cancel in the sum.`, `The mean signed velocity is 0 m/s.`],
        [`Find their mean speed in m/s.`, 2*n, `Average the four magnitudes.`, `The mean speed is (${n} + ${3*n} + ${n} + ${3*n})/4 = ${2*n} m/s.`]
      ];
    }],
    [48, "Compute RMS speed from measurements", "Square the speeds, average the squares, then take the square root.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two observed particles have speeds ${n} and ${7*n} m/s.`,
        [`Find their mean squared speed in m²/s².`, 25*n*n, `The average of 1 and 49 is 25, multiplied by the speed scale squared.`, `Mean v² = ${25*n*n} m²/s².`],
        [`Find their RMS speed in m/s.`, 5*n, `Take the square root of the mean square.`, `vrms = ${5*n} m/s.`]
      ];
    }],
    [46, "Compare two gases at the same temperature", "For an ideal gas, RMS speed is proportional to 1/√M at fixed absolute temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `Gas A has molar mass 4 g/mol and RMS speed ${400*n} m/s. Gas B at the same temperature has molar mass 16 g/mol.`,
        [`Find the ratio of RMS speeds, B to A.`, 0.5, `Take the square root of 4/16.`, `The ratio is 1/2.`],
        [`Find gas B’s RMS speed in m/s.`, 200*n, `Multiply gas A’s speed by the ratio.`, `vrms,B = ${400*n}/2 = ${200*n} m/s.`]
      ];
    }],
    [48, "Change RMS speed by heating", "For the same gas, vrms scales as √T in kelvin.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 200 K, a gas has RMS speed ${100*n} m/s. Its temperature is raised without changing molecular mass.`,
        [`Find the temperature in K needed to double RMS speed.`, 800, `Doubling the speed requires four times the absolute temperature.`, `The target is 4 × 200 = 800 K.`],
        [`Find RMS speed in m/s when the gas is instead at 450 K.`, 150*n, `Use the speed factor √(450/200) = 1.5.`, `The speed becomes ${150*n} m/s.`]
      ];
    }],
    [47, "Read a Maxwell speed distribution", "For a Maxwell gas, the most probable speed is √(2kBT/m), mean speed is √(8kBT/πm), and RMS speed is √(3kBT/m).", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas in Maxwell equilibrium has kBT/m = ${10000*n} m²/s².`,
        [`Find the most probable speed squared in m²/s².`, 20000*n, `Multiply the given scale by 2.`, `vmp² = ${20000*n} m²/s².`],
        [`Find RMS speed squared divided by the most probable speed squared.`, 1.5, `The two squared speeds have coefficients 3 and 2.`, `Their ratio is 3/2. The mean speed lies between the most probable and RMS speeds.`]
      ];
    }],
    [47, "Predict how the speed distribution changes with heating", "For fixed mass per molecule, all characteristic speeds scale as √T. If particle count is fixed, area under a number-versus-speed curve stays fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed gas contains ${n} × 10²³ molecules and heats from 250 K to 1000 K in ideal equilibrium.`,
        [`Find the ratio of new to old most probable speed.`, 2, `The kelvin temperature quadruples. Take its ratio’s square root.`, `The peak shifts to twice the speed.`],
        [`Give the area under the new number-versus-speed distribution as a multiple of 10²³ molecules.`, n, `The integral counts all the molecules in the sealed sample.`, `The area still represents ${n} × 10²³ molecules.`]
      ];
    }],
    [43, "Calculate translational kinetic energy from pressure", "Total translational kinetic energy in an ideal gas is 3PV/2 regardless of molecular rotation.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas occupies 2 L at ${10*n} kPa.`,
        [`Find PV in J.`, 20*n, `Multiply kPa by litres.`, `PV = ${20*n} J.`],
        [`Find the total translational kinetic energy in J.`, 30*n, `Multiply PV by 3/2.`, `Ktrans = ${30*n} J.`]
      ];
    }],
    [42, "Count active energy contributions", "Each active quadratic term contributes kBT/2 per molecule. A rigid diatomic molecule with rotation active and vibration frozen has three translational and two rotational terms.", variant => {
      const n = 2 + variant % 4;
      return [
        `For ${n} mol of rigid diatomic ideal gas at a certain temperature, RT = 2400 J/mol. Ignore vibration.`,
        [`Find translational energy in J.`, 3600*n, `Three translational terms contribute 3nRT/2.`, `Ktrans = ${3600*n} J.`],
        [`Find internal energy in J in the rigid-molecule model.`, 6000*n, `Include two rotational terms for a total of five.`, `U = 5nRT/2 = ${6000*n} J.`]
      ];
    }],
    [42, "Compare linear and nonlinear rigid molecules", "With translation and rotation active and vibration frozen, linear molecules have two rotational degrees of freedom, and nonlinear molecules have three.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two samples each have ${n} mol. One is a linear triatomic ideal gas and the other is nonlinear. Both are at a temperature with RT = 2000 J/mol. Neglect vibration.`,
        [`Find the internal energy of the linear sample in J.`, 5000*n, `It has three translational and two rotational energy terms.`, `Ulinear = 5nRT/2 = ${5000*n} J.`],
        [`Find how much larger the nonlinear sample’s internal energy is in J.`, 1000*n, `It adds one more rotational energy term per molecule.`, `The additional energy is nRT/2 = ${1000*n} J.`]
      ];
    }],
    [42, "Count both parts of an active vibration", "A harmonic vibrational mode adds one kinetic and one potential quadratic term when fully excited.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider ${n} mol of ideal diatomic gas at a temperature with RT = 3000 J/mol. Compare frozen vibration with one fully active harmonic vibrational mode.`,
        [`Find the energy added by the vibrational mode in J.`, 3000*n, `The two terms each contribute nRT/2.`, `The extra energy is nRT = ${3000*n} J.`],
        [`Find the total internal energy with vibration active in J.`, 10500*n, `Add the two vibrational terms to the five translation and rotation terms.`, `U = 7nRT/2 = ${10500*n} J.`]
      ];
    }],
    [43, "Use a mixture’s energy to find its effective degree count", "For ideal components at one temperature and fixed modes, molar internal energy gives an amount-weighted average of active quadratic terms.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mixture contains ${n} mol of monatomic gas and ${3*n} mol of rigid diatomic gas with vibration frozen. Both are at the same temperature.`,
        [`Find the amount-weighted effective number of quadratic terms per molecule.`, 4.5, `Weight 3 and 5 by the respective mole fractions.`, `feff = (3 + 3 × 5)/4 = 4.5.`],
        [`Find U/(RT), expressed in mol.`, 9*n, `Divide the summed contributions by RT. Use half the weighted total term count.`, `U/(RT) = (3 × ${n} + 5 × ${3*n})/2 = ${9*n} mol.`]
      ];
    }],
    [44, "Mix gases in an insulated rigid vessel", "If an ideal mixture exchanges no heat or work, final common temperature follows conservation of total internal energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `An insulated rigid vessel initially separates ${n} mol of monatomic gas at 300 K from ${n} mol of rigid diatomic gas at 460 K. Open the divider. Vibration stays frozen.`,
        [`Give the warm gas’s heat capacity divided by the cool gas’s heat capacity.`, 5/3, `Equal amounts give total capacities proportional to 5 and 3.`, `The ratio is 5/3.`],
        [`Find the final equilibrium temperature in K.`, 400, `Weight 300 K by 3 and 460 K by 5, then divide by the sum of weights.`, `Tfinal = (3 × 300 + 5 × 460)/8 = 400 K.`]
      ];
    }],
    [47, "Compare sound speed with molecular motion", "An ideal gas has sound speed squared γP/ρ and molecular RMS speed squared 3P/ρ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A monatomic ideal gas has P/ρ = ${9*n*10000} m²/s² and γ = 5/3.`,
        [`Find the sound speed squared in m²/s².`, 150000*n, `Multiply P/ρ by γ.`, `cs² = 5/3 × ${90000*n} = ${150000*n} m²/s².`],
        [`Find sound speed squared divided by molecular RMS speed squared.`, 5/9, `Divide γP/ρ by 3P/ρ.`, `The ratio is γ/3 = 5/9.`]
      ];
    }]
  ]
};
