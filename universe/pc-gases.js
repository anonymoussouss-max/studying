// Original practice based on the gas chapters of the ALLEN State of Matter module.
(window.KgPhysicalCourses ||= {})['c-gaseous-state'] = {
  name: 'Gaseous State',
  source: 'ALLEN · State of Matter',
  lessons: [
    [2, "How a gas pushes", "Pressure is perpendicular force per unit area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas presses with ${12*n} N on a piston of area 3 m².`,
        [`What area in m² goes in the denominator?`, 3, `Use the face of the piston.`, `The force is spread over 3 m².`],
        [`What is the pressure in pascals?`, 4*n, `Divide force by area.`, `${12*n} ÷ 3 = ${4*n} Pa.`]
      ];
    }],
    [2, "Gauge and absolute pressure", "A gauge reports the difference from surrounding pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gauge reads −${10*n} kPa where atmospheric pressure is 100 kPa.`,
        [`Find the signed gauge reading in kPa.`, -10*n, `A negative reading means below the surroundings.`, `The difference from atmosphere is −${10*n} kPa.`],
        [`Find absolute pressure in kPa.`, 100-10*n, `Add atmospheric pressure.`, `100 − ${10*n} = ${100-10*n} kPa.`]
      ];
    }],
    [2, "Torr and atmospheres", "One atmosphere corresponds to 760 torr.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas is at ${190*n} torr.`,
        [`How many equal parts of 190 torr make one atmosphere?`, 4, `Divide 760 by 190.`, `760 ÷ 190 = 4.`],
        [`Convert the pressure to atm.`, n/4, `Each 190 torr is one quarter of an atmosphere.`, `${190*n} ÷ 760 = ${n/4} atm.`]
      ];
    }],
    [5, "Celsius and kelvin", "Gas laws use absolute temperature. For these exercises use T(K) ≈ t(°C) + 273.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cylinder goes from 27 °C to ${300*n-273} °C.`,
        [`What is the initial temperature in K?`, 300, `Add 273.`, `27 + 273 = 300 K.`],
        [`By what factor does absolute temperature increase?`, n, `Convert the final temperature, then divide.`, `${300*n} ÷ 300 = ${n}.`]
      ];
    }],
    [3, "Compression at constant temperature", "For fixed amount and temperature, PV is constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed ideal gas occupies ${2*n} L at 3 atm. Slowly halve its volume at constant temperature.`,
        [`Find the final volume in L.`, n, `Divide the original volume by two.`, `Half of ${2*n} L is ${n} L.`],
        [`Find the final pressure in atm.`, 6, `Use the reciprocal volume factor.`, `Halving the volume doubles pressure to 6 atm.`]
      ];
    }],
    [3, "Track density when pressure changes", "Density is mass divided by volume. For a fixed ideal gas at constant temperature, it scales with pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `A closed gas sample at 1 atm has density 2 g/L. Compress to ${n} atm at constant temperature.`,
        [`Find the factor by which pressure changes.`, n, `Divide final pressure by initial pressure.`, `The pressure increases by a factor of ${n}.`],
        [`Find the new density in g/L.`, 2*n, `The volume falls by the same factor.`, `The same mass occupies less volume, giving ${2*n} g/L.`]
      ];
    }],
    [5, "Heating with a moving piston", "For fixed amount and pressure, volume scales with absolute temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `A free piston holds ${n} L of gas at 200 K. Heat to 400 K at fixed pressure.`,
        [`Find the temperature ratio.`, 2, `Divide final kelvin by initial kelvin.`, `400 ÷ 200 = 2.`],
        [`Find the new volume in L.`, 2*n, `Scale volume by the ratio.`, `${n} × 2 = ${2*n} L.`]
      ];
    }],
    [5, "Heating in a rigid container", "At fixed volume and amount, pressure scales with absolute temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed rigid container is at ${n} bar and 300 K. Heat it to 450 K.`,
        [`Find the ratio of final to initial kelvin temperature.`, 1.5, `Use kelvin values.`, `450 ÷ 300 = 1.5.`],
        [`Find the new pressure in bar.`, 1.5*n, `Multiply the starting pressure by 1.5.`, `The resulting pressure is ${1.5*n} bar.`]
      ];
    }],
    [5, "Change pressure and temperature together", "With the amount fixed, PV/T stays constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas starts at 1 atm, ${2*n} L, and 300 K. It ends at 4 atm and 600 K.`,
        [`Find the temperature ratio.`, 2, `Use 600 ÷ 300.`, `The absolute temperature doubles.`],
        [`Find the final volume in L.`, n, `Volume changes by the temperature ratio divided by the pressure ratio.`, `${2*n} × 2 ÷ 4 = ${n} L.`]
      ];
    }],
    [6, "Volume follows moles", "At the same pressure and temperature, equal ideal-gas amounts occupy equal volumes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A piston contains ${n} mol at a volume of ${4*n} L. Add another ${n} mol at constant pressure and temperature.`,
        [`Find the volume per mole in L/mol.`, 4, `Divide the initial volume by the initial amount.`, `Each mole occupies 4 L.`],
        [`Find the final volume in L.`, 8*n, `Multiply by the new total of ${2*n} mol.`, `The new volume is ${8*n} L.`]
      ];
    }],
    [7, "Choose the right gas constant", "R must match the pressure, volume and temperature units. For litres and atm use 0.082 L·atm/(mol·K).", variant => {
      const n = 2 + variant % 4;
      return [
        `At 300 K, an ideal gas in a 24.6 L vessel is at ${n} atm. Take R = 0.082.`,
        [`Find RT in L·atm/mol.`, 24.6, `Multiply R by the absolute temperature.`, `0.082 × 300 = 24.6.`],
        [`Find the amount of gas in mol.`, n, `Divide PV by RT.`, `The volume and numerical RT cancel, leaving ${n} mol.`]
      ];
    }],
    [7, "Work with pascals and cubic metres", "In SI, PV and RT use the same energy unit since 1 Pa·m³ = 1 J.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed sample is at pressure ${1000*n} Pa and volume 0.5 m³. Take RT = 1000 J/mol.`,
        [`Find PV in joules.`, 500*n, `Multiply Pa by m³.`, `PV is ${500*n} J.`],
        [`Find the amount in mol.`, n/2, `Divide those joules by joules per mole.`, `${500*n} ÷ 1000 = ${n/2} mol.`]
      ];
    }],
    [8, "Turn mole counts into partial pressure", "In an ideal-gas mixture the pressure share equals the mole share.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} mol A and ${3*n} mol B at total pressure 8 bar.`,
        [`Find the mole fraction of A.`, 0.25, `Divide A's amount by both amounts combined.`, `One of four equal mole shares belongs to A.`],
        [`Find A's partial pressure in bar.`, 2, `Multiply the mole fraction by total pressure.`, `0.25 × 8 = 2 bar.`]
      ];
    }],
    [8, "Correct for water vapour", "Gas collected over water contains water vapour. Its partial pressure is included in the total.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wet gas mixture is at ${20*n+3} kPa and water vapour contributes 3 kPa.`,
        [`Find the dry gas partial pressure in kPa.`, 20*n, `Subtract water’s share from the total.`, `The dry gas contributes ${20*n} kPa.`],
        [`With V = 2 L and RT = 20 kPa·L/mol, find dry gas moles.`, 2*n, `Use the dry pressure in PV = nRT.`, `${20*n} × 2 ÷ 20 = ${2*n} mol.`]
      ];
    }],
    [8, "Relative humidity", "Relative humidity compares actual water vapour pressure with saturation pressure at the same temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `Saturation pressure is ${4*n} kPa. Water vapour partial pressure is ${n} kPa.`,
        [`Find the actual-to-saturation pressure ratio.`, 0.25, `Divide actual by saturation pressure.`, `The pressure has reached one quarter of saturation.`],
        [`Find relative humidity as a percentage.`, 25, `Multiply the fraction by 100.`, `One quarter is 25%.`]
      ];
    }],
    [10, "Pressure after connecting vessels", "At a common constant temperature, total moles are conserved. Add each initial PV to get the final PV.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 2 L vessel at ${n} bar connects to a 3 L vessel filled with ideal gas at ${2*n} bar and the same constant temperature.`,
        [`Find the initial sum of PV in bar·L.`, 8*n, `Multiply each pressure by its vessel volume and add.`, `The sum is ${8*n} bar·L.`],
        [`Find the final pressure in bar.`, 8*n/5, `Divide by the combined 5 L.`, `The final pressure is ${8*n/5} bar.`]
      ];
    }],
    [11, "Use density to find molar mass", "The ideal-gas density equation is ρ = PM/RT.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas has density ${n} g/L at 2 atm. Take RT = 24 L·atm/mol.`,
        [`Find RT/P in L/mol.`, 12, `Divide 24 by 2.`, `One mole occupies 12 L under these conditions.`],
        [`Find the molar mass in g/mol.`, 12*n, `Multiply grams per litre by litres per mole.`, `${n} × 12 = ${12*n} g/mol.`]
      ];
    }],
    [12, "Find a mixture's mean molar mass", "Mean molar mass is total mass divided by total moles.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal mixture contains ${n} mol of helium at 4 g/mol and ${3*n} mol of neon at 20 g/mol.`,
        [`Find the total mass in grams.`, 64*n, `Find the mass of each gas and add.`, `${4*n} + ${60*n} = ${64*n} g.`],
        [`Find the mean molar mass in g/mol.`, 16, `Divide by the total amount of ${4*n} mol.`, `${64*n} ÷ ${4*n} = 16 g/mol.`]
      ];
    }],
    [13, "Compare effusion speeds", "Through the same small opening at equal temperature and upstream pressure, rate scales as 1/√M.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two gases have molar masses ${n} and ${9*n} g/mol and effuse into a vacuum through identical holes.`,
        [`Find the heavy-to-light molar mass ratio.`, 9, `Divide the larger mass by the smaller.`, `The heavier molecules have nine times the molar mass.`],
        [`Find the light-to-heavy effusion rate ratio.`, 3, `Take the square root of the inverse mass relation.`, `The lighter gas effuses three times as fast under these conditions.`]
      ];
    }],
    [13, "Compare effusion times", "For the same small amount, time is inversely proportional to effusion rate.", variant => {
      const n = 2 + variant % 4;
      return [
        `Gas A of molar mass ${n} g/mol takes 10 s to effuse a small fixed amount. Gas B has molar mass ${4*n} g/mol. Compare equal, effectively constant upstream pressures and temperatures.`,
        [`By what factor is B's time larger?`, 2, `Time scales as the square root of molar mass.`, `√4 = 2.`],
        [`Find B's time in seconds.`, 20, `Multiply 10 s by that factor.`, `The slower gas takes 20 s.`]
      ];
    }],
    [22, "Relate molecular motion to pressure", "The kinetic model gives P = ρuᵣₘₛ²/3 for an ideal gas.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas has density ${n} kg/m³ and rms speed 60 m/s.`,
        [`Find the square of the speed in m²/s².`, 3600, `Multiply the speed by itself.`, `60² = 3600 m²/s².`],
        [`Find the pressure in Pa.`, 1200*n, `Multiply the square by density and divide by three.`, `The resulting pressure is ${1200*n} Pa.`]
      ];
    }],
    [24, "Temperature and rms speed", "For the same gas, rms speed scales as √T.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 250 K a gas has rms speed ${100*n} m/s. Heat it to 1000 K.`,
        [`Find the ratio of temperatures.`, 4, `Compare the two absolute temperatures.`, `1000 ÷ 250 = 4.`],
        [`Find the new rms speed in m/s.`, 200*n, `Scale the speed by √4.`, `The rms speed doubles to ${200*n} m/s.`]
      ];
    }],
    [24, "Molar mass and rms speed", "At equal temperature rms speed scales as 1/√M.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas of molar mass ${n} g/mol has rms speed 600 m/s. A second gas has molar mass ${4*n} g/mol at the same temperature.`,
        [`Find the ratio M₂/M₁.`, 4, `Divide the second molar mass by the first.`, `The second gas has four times the molar mass.`],
        [`Find the rms speed of the second gas in m/s.`, 300, `Divide the first speed by √4.`, `600 ÷ 2 = 300 m/s.`]
      ];
    }],
    [28, "Mean free path under compression", "At fixed temperature for the same hard-sphere gas, mean free path scales as 1/P.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 1 bar the mean distance between collisions is ${30*n} nm. Compress to 3 bar without changing temperature.`,
        [`Find the pressure multiplier.`, 3, `Divide final pressure by the original pressure.`, `The pressure triples.`],
        [`Find the new mean free path in nm.`, 10*n, `Divide the old distance by the pressure multiplier.`, `The mean free path contracts to ${10*n} nm.`]
      ];
    }],
    [30, "Measure departure from ideal behaviour", "The compressibility factor Z compares PV with nRT.", variant => {
      const n = 2 + variant % 4;
      return [
        `For a real gas, PV = ${8*n} J and nRT = ${10*n} J.`,
        [`Find the ideal benchmark for PV in J.`, 10*n, `Use nRT at these state conditions.`, `The ideal benchmark is ${10*n} J.`],
        [`Find Z.`, 0.8, `Divide measured PV by the ideal benchmark.`, `Z = 0.8 at this state.`]
      ];
    }],
    [31, "Correct for molecular size", "In the van der Waals equation, the effective volume is V − nb.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas occupies ${5*n} L, with ${n} mol and b = 0.25 L/mol.`,
        [`Find nb in litres.`, n/4, `Multiply moles by litres per mole.`, `The excluded volume correction is ${n/4} L.`],
        [`Find effective volume in litres.`, 4.75*n, `Subtract nb from the vessel volume.`, `${5*n} − ${n/4} = ${4.75*n} L.`]
      ];
    }],
    [31, "Correct for attractions", "Attractions pull molecules inward between collisions, so the van der Waals pressure expression subtracts a(n/V)² from nRT/(V−nb).", variant => {
      const n = 2 + variant % 4;
      return [
        `Let the effective-volume pressure term be ${9*n} bar and the attraction term be ${n} bar.`,
        [`Which term is reduced by attractions? Enter the effective-volume pressure in bar.`, 9*n, `Identify the first pressure term in the equation.`, `The effective-volume term is ${9*n} bar.`],
        [`Find the predicted pressure in bar.`, 8*n, `Subtract the attraction term.`, `${9*n} − ${n} = ${8*n} bar.`]
      ];
    }],
    [34, "Connect the critical volume to b", "For a van der Waals gas, critical molar volume is 3b.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas follows the van der Waals model with critical molar volume ${0.12*n} L/mol.`,
        [`Find b in L/mol.`, 0.04*n, `Divide the critical molar volume by three.`, `b = ${0.04*n} L/mol.`],
        [`For 2 moles, find the excluded volume term in litres.`, 0.08*n, `Multiply b by the amount of gas.`, `The excluded volume term is ${0.08*n} L.`]
      ];
    }],
    [35, "Use reduced variables", "A reduced variable is the observed quantity divided by its critical value.", variant => {
      const n = 2 + variant % 4;
      return [
        `For a gas with T꜀ = 150 K and P꜀ = 20 bar, consider T = ${150*n} K and P = ${10*n} bar.`,
        [`Find the reduced temperature.`, n, `Divide by T꜀.`, `${150*n} ÷ 150 = ${n}.`],
        [`Find the reduced pressure.`, n/2, `Divide by P꜀.`, `${10*n} ÷ 20 = ${n/2}.`]
      ];
    }],
    [37, "Energy from translational motion", "For an ideal monatomic gas the molar internal energy is 3RT/2. The three directions contribute equally in the classical model.", variant => {
      const n = 2 + variant % 4;
      return [
        `A monatomic ideal gas has ${n} mol. Temperature rises enough to increase RT by 400 J/mol.`,
        [`Find the increase in internal energy per mole in J/mol.`, 600, `Multiply the increase in RT by 3/2.`, `400 × 3/2 = 600 J/mol.`],
        [`Find the increase in total internal energy in J.`, 600*n, `Multiply by the number of moles.`, `The total increase is ${600*n} J.`]
      ];
    }],
  ]
};
