// Original guided problems based on ALLEN’s Thermal Physics module.
(window.KgPhysicalCourses ||= {})['p-heat-transfer'] = {
  name: 'Heat Transfer',
  source: 'ALLEN · Thermal Physics',
  lessons: [
    [8, "Start with a temperature difference", "Heat conducts from higher temperature to lower temperature. A temperature difference has the same numerical value in kelvin and Celsius degrees.", variant => {
      const n = 2 + variant % 4;
      return [
        `A slab has a hot face at ${20+5*n} °C and a cold face at 20 °C. Its resistance is 0.5 K/W.`,
        [`Find the temperature difference in K.`, 5*n, `Subtract the two readings.`, `ΔT = ${5*n} K.`],
        [`Find the steady heat rate in W.`, 10*n, `Divide ΔT by the resistance.`, `Heat flows toward the cold face at ${5*n}/0.5 = ${10*n} W.`]
      ];
    }],
    [8, "Give the gradient a sign", "Fourier’s law gives signed heat rate −kA dT/dx.", variant => {
      const n = 2 + variant % 4;
      return [
        `A straight rod’s temperature drops from ${30+4*n} °C to 30 °C over 2 m in the positive x direction. Its kA is 3 W·m/K.`,
        [`Find dT/dx in K/m for a linear temperature profile.`, -2*n, `Subtract upstream temperature from downstream temperature and divide by length.`, `dT/dx = −${4*n}/2 = −${2*n} K/m.`],
        [`Find signed heat rate along x in W.`, 6*n, `Multiply the gradient by −kA.`, `Heat rate = −3 × (−${2*n}) = +${6*n} W.`]
      ];
    }],
    [8, "Convert heat rate into energy", "A constant heat rate gives energy transfer equal to the rate times time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A slab transfers ${4*n} W steadily for 5 minutes.`,
        [`Find the elapsed time in seconds.`, 300, `Each minute is 60 s.`, `The elapsed time is 300 s.`],
        [`Find the transferred energy in J.`, 1200*n, `One watt is one joule per second.`, `Q = ${4*n} × 300 = ${1200*n} J.`]
      ];
    }],
    [9, "Read a slab’s thermal resistance", "For one-dimensional steady conduction, R = L/(kA).", variant => {
      const n = 2 + variant % 4;
      return [
        `A slab has thickness ${2*n} cm, area 0.2 m², and conductivity 0.5 W/(m·K).`,
        [`Find the slab’s resistance in K/W.`, 0.2*n, `Convert thickness to metres and divide by kA = 0.1 W·m/K.`, `R = (${2*n}/100)/0.1 = ${n}/5 K/W.`],
        [`Find the conductance in W/K.`, 5/n, `Conductance is the reciprocal of resistance.`, `G = 5/${n} W/K.`]
      ];
    }],
    [9, "Change an insulation layer’s thickness", "Heat rate is inversely proportional to thickness when material, area and the temperature difference stay fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `An insulated enclosure has steady heat loss ${6*n} W through its uniform wall. Only the wall thickness is changed.`,
        [`Find the new rate in W when thickness triples.`, 2*n, `Tripling L triples the wall’s resistance.`, `The rate is ${6*n}/3 = ${2*n} W.`],
        [`Find the new rate in W if thickness is instead half its original value.`, 12*n, `Halving resistance doubles the original rate.`, `The rate becomes ${12*n} W.`]
      ];
    }],
    [10, "Put two resistances in series", "The same heat rate crosses each lossless series layer. The separate temperature drops add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two layers with resistances 1 and 3 K/W lie between faces with a temperature difference of ${8*n} K.`,
        [`Find the series heat rate in W.`, 2*n, `Add the resistances before dividing ΔT by the total.`, `Rate = ${8*n}/4 = ${2*n} W.`],
        [`Find the temperature drop across the higher resistance in K.`, 6*n, `Multiply rate by that layer’s resistance.`, `The drop is ${2*n} × 3 = ${6*n} K.`]
      ];
    }],
    [11, "Find a temperature at an interface", "The temperature drop across each series section is proportional to its resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `The hot face is at ${20+8*n} °C and the cold face at 20 °C. The hot-side layer has R = 3 K/W and the cold-side layer has R = 1 K/W.`,
        [`Find the steady conduction rate in W.`, 2*n, `The complete resistance is 4 K/W.`, `Rate = ${8*n}/4 = ${2*n} W.`],
        [`Find the interface temperature in °C.`, 20+2*n, `Add the cold-side drop to the cold-face temperature.`, `Tinterface = 20 + ${2*n} = ${20+2*n} °C.`]
      ];
    }],
    [11, "Find the effective conductivity of a composite slab", "For equal areas in series, conductivity is the total thickness divided by the sum of L/k for the separate materials.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wall has two layers of equal thickness ${n} cm, with conductivities 0.2 and 0.6 W/(m·K).`,
        [`Find the resistance of the lower-conductivity layer divided by that of the higher-conductivity layer.`, 3, `At equal thickness and area, use the inverse conductivity ratio.`, `The resistance ratio is 0.6/0.2 = 3.`],
        [`Find effective conductivity in W/(m·K).`, 0.3, `For equal thicknesses use 2/(1/k₁ + 1/k₂).`, `The effective conductivity is 0.3 W/(m·K).`]
      ];
    }],
    [12, "Put two paths in parallel", "Parallel branches share the same temperature difference. Their heat rates add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two panels bridge the same hot and cold spaces, with resistances 2 and 6 K/W. The difference is ${12*n} K.`,
        [`Find the heat rate through the higher-resistance branch in W.`, 2*n, `Use the common temperature difference and resistance 6 K/W.`, `The branch carries ${2*n} W.`],
        [`Find the total heat rate in W.`, 8*n, `The other panel carries ${6*n} W.`, `The combined heat rate is ${8*n} W.`]
      ];
    }],
    [12, "Use area weighting in a composite window", "Slabs of equal thickness in parallel have an effective conductivity weighted by face area.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two panels of equal thickness connect the same reservoirs. Their areas are ${n} m² and ${3*n} m². Their conductivities are 0.4 and 0.8 W/(m·K), respectively.`,
        [`Find the second panel’s conductance divided by the first’s.`, 6, `At fixed thickness, conductance scales as kA.`, `The ratio is (0.8 × 3)/0.4 = 6.`],
        [`Find the area-weighted effective conductivity in W/(m·K).`, 0.7, `Divide the sum of kA by total area.`, `keff = (0.4 + 0.8 × 3)/4 = 0.7 W/(m·K).`]
      ];
    }],
    [10, "Balance heat flow at a junction", "In steady state the junction temperature is a conductance-weighted average of reservoir temperatures.", variant => {
      const n = 2 + variant % 4;
      return [
        `Three rods meet at an insulated junction. Their conductances are 2, 1 and 1 W/K, and their reservoir temperatures are ${20+12*n}, 20 and 20 °C.`,
        [`Find the junction temperature in °C.`, 20+6*n, `The two cool branches together have the same conductance as the hot branch.`, `The junction lies midway between hot and cold temperatures at ${20+6*n} °C.`],
        [`Find the power arriving from the hot rod in W.`, 12*n, `Multiply its conductance by the hot-to-junction temperature drop.`, `The hot branch supplies 2 × ${6*n} = ${12*n} W.`]
      ];
    }],
    [13, "Reduce a series–parallel network", "Replace parallel branches by their combined resistance, then add any common series resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 1 K/W link in series feeds two parallel branches of 2 K/W each. The whole network spans a difference of ${8*n} K.`,
        [`Find the equivalent resistance of the two branches in K/W.`, 1, `Two identical parallel resistors halve the individual resistance.`, `The branch pair is 1 K/W.`],
        [`Find the heat rate in either parallel branch in W.`, 2*n, `The total resistance is 2 K/W. Split the total rate equally.`, `Each branch carries ${8*n}/2/2 = ${2*n} W.`]
      ];
    }],
    [15, "Follow radial conduction through a shell", "With steady radial flow, spherical area grows as 4πr², giving R = (1/a − 1/b)/(4πk) between radii a and b.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spherical shell with conductivity 1 W/(m·K) lies between radii ${n} m and ${2*n} m. Its temperature difference is 10 K.`,
        [`Give its thermal resistance multiplied by π, in K/W.`, 1/(8*n), `The reciprocal-radius difference is 1/(2a).`, `The resistance is 1/(8π × ${n}) K/W.`],
        [`Give the heat rate as a multiple of π W.`, 80*n, `Divide the 10 K drop by the shell’s resistance.`, `The rate is ${80*n}π W.`]
      ];
    }],
    [13, "Estimate how an ice layer slows its own growth", "With fixed outside temperature, conduction through thicker ice slows freezing. The simple model gives t proportional to x² from zero thickness.", variant => {
      const n = 2 + variant % 4;
      return [
        `Ice takes ${n} hours to grow from zero thickness to 1 cm under fixed conditions in the conduction-limited model.`,
        [`Find the total time from zero thickness to 2 cm in hours.`, 4*n, `Doubling the thickness multiplies time by four.`, `The total is ${4*n} hours.`],
        [`Find the extra time in hours to grow from 1 cm to 2 cm.`, 3*n, `Subtract the time already spent growing the first centimetre.`, `Extra time = ${4*n} − ${n} = ${3*n} hours.`]
      ];
    }],
    [16, "Model convective heat loss", "An effective convection coefficient h gives surface heat loss hA(Tsurface − Tfluid).", variant => {
      const n = 2 + variant % 4;
      return [
        `A plate of area ${n} m² is 15 K warmer than the air, with convection coefficient 8 W/(m²·K).`,
        [`Find the convective power loss in W.`, 120*n, `Multiply the coefficient by the area and temperature excess.`, `P = 8 × ${n} × 15 = ${120*n} W.`],
        [`Find the heat lost in 10 s in kJ if the conditions stay fixed.`, 1.2*n, `Multiply power by time and divide J by 1000.`, `Q = ${1200*n} J = ${6*n}/5 kJ.`]
      ];
    }],
    [16, "Compare natural and forced convection", "Air can circulate through buoyancy or through forcing by a fan. The coefficient can change with the flow.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plate of area ${n} m² is held 20 K above air temperature. Its natural convection coefficient is 5 W/(m²·K). With a fan it is 15 W/(m²·K).`,
        [`Find the heat-loss power in W with the fan.`, 300*n, `Use the forced convection coefficient in hAΔT.`, `The forced rate is 15 × ${n} × 20 = ${300*n} W.`],
        [`Find the increase over natural convection in W.`, 200*n, `Subtract the no-fan rate computed with coefficient 5.`, `The increase is ${300*n} − ${100*n} = ${200*n} W.`]
      ];
    }],
    [19, "Account for absorbed, reflected and transmitted energy", "The three fractions of incoming radiation add to one.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sheet receives ${200*n} J of radiant energy. It reflects 30% and transmits 20%.`,
        [`Find the absorbed fraction as a decimal.`, 0.5, `Subtract both fractions from one.`, `Absorptance is 1 − 0.30 − 0.20 = 0.50.`],
        [`Find the absorbed energy in J.`, 100*n, `Apply the absorbed fraction to the incident energy.`, `The sheet absorbs ${100*n} J.`]
      ];
    }],
    [20, "Use the blackbody as a reference", "At a common temperature, gray-body emission is emissivity times blackbody emission for the same area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A black reference surface emits ${50*n} W. An equal-area gray surface at the same temperature has emissivity 0.6.`,
        [`Find the gray surface’s emitted power in W.`, 30*n, `Multiply the reference power by emissivity.`, `Pgray = 0.6 × ${50*n} = ${30*n} W.`],
        [`Find emitted power in W if only the gray surface’s emissivity is increased to 0.8.`, 40*n, `Keep area and absolute temperature fixed.`, `The new emission is 0.8 × ${50*n} = ${40*n} W.`]
      ];
    }],
    [21, "Use the fourth-power law", "Gross thermal emission at fixed area and emissivity is proportional to absolute temperature to the fourth power.", variant => {
      const n = 2 + variant % 4;
      return [
        `A surface emits ${2*n} W at 300 K. Treat its emissivity as temperature independent.`,
        [`Find gross emitted power in W at 600 K.`, 32*n, `The kelvin temperature doubles, so the power grows by 2⁴.`, `The gross emission is ${32*n} W.`],
        [`Find gross emitted power in W if the surface is instead at 150 K.`, n/8, `Halving absolute temperature divides power by 16.`, `The new emission is ${2*n}/16 = ${n}/8 W.`]
      ];
    }],
    [22, "Subtract incoming radiation for a net rate", "For a gray surface surrounded by a large black enclosure, use Pnet = εσA(T⁴ − Ts⁴).", variant => {
      const n = 2 + variant % 4;
      return [
        `A surface emits ${16*n} W at 600 K in a large black enclosure at 300 K. Its emissivity is constant.`,
        [`Find absorbed power from the enclosure in W.`, n, `The wall’s absolute temperature is half that of the emitting surface.`, `Incoming absorbed power is ${16*n}/16 = ${n} W.`],
        [`Find the net radiative loss in W.`, 15*n, `Subtract absorption from gross emission.`, `Net loss = ${16*n} − ${n} = ${15*n} W.`]
      ];
    }],
    [20, "Distinguish thermal exchange from net transfer", "At thermal equilibrium the object can still absorb and emit radiation, with equal rates.", variant => {
      const n = 2 + variant % 4;
      return [
        `A surface at the same temperature as a large black enclosure emits ${4*n} W.`,
        [`Find its absorbed power in W.`, 4*n, `Equal temperatures give no change in energy from the exchange.`, `It absorbs ${4*n} W.`],
        [`Find the net radiative exchange over 20 s in J.`, 0, `Subtract the equal rates before multiplying by time.`, `The net exchanged energy is zero.`]
      ];
    }],
    [22, "Convert net radiation to a cooling rate", "Cooling speed depends on heat loss per second divided by the body’s heat capacity.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two isolated test objects each lose ${12*n} W of thermal energy. Their heat capacities are ${n} and ${3*n} J/K.`,
        [`Find the instantaneous cooling-rate magnitude of the first in K/s.`, 12, `Divide the first power loss by the first heat capacity.`, `The cooling rate is ${12*n}/${n} = 12 K/s.`],
        [`Find the second’s cooling-rate magnitude in K/s.`, 4, `Its heat capacity is three times larger for the same power loss.`, `Its cooling rate is 4 K/s.`]
      ];
    }],
    [23, "Use Newton’s law near ambient temperature", "The cooling-rate magnitude is proportional to temperature excess above the surroundings in the linear regime.", variant => {
      const n = 2 + variant % 4;
      return [
        `A small body in a room at 20 °C is at ${20+2*n} °C. Its Newton cooling constant is 0.1 per minute.`,
        [`Find its temperature excess in K.`, 2*n, `Subtract the room temperature.`, `Excess = ${2*n} K.`],
        [`Find its instantaneous cooling-rate magnitude in K/min.`, 0.2*n, `Multiply the excess by the cooling constant.`, `The initial cooling rate is ${n}/5 K/min.`]
      ];
    }],
    [23, "Track equal fractions of the temperature excess", "In the constant-coefficient Newton cooling model, the excess falls by the same fraction in every equal time interval.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object is initially ${4*n} K warmer than the room. Its temperature excess halves every 5 minutes.`,
        [`Find the excess after 10 minutes in K.`, n, `Two half-times divide the excess by four.`, `The excess after 10 minutes is ${n} K.`],
        [`Find the time in minutes to reach an excess of ${n}/2 K.`, 15, `That target is one eighth of the initial excess.`, `It takes three half-times, or 15 minutes.`]
      ];
    }],
    [24, "Compare heat capacities through cooling times", "With the same steady heat-loss law, the time to cool through the same temperature interval scales with heat capacity.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two samples cool in identical vessels with equal external heat transfer. Including the vessel, one has heat capacity ${2*n} J/K and the other ${3*n} J/K. The smaller capacity crosses the chosen interval in 8 minutes.`,
        [`Find the ratio of times, larger capacity to smaller.`, 1.5, `The samples follow the same heat-loss rate at each temperature.`, `The ratio is 3/2.`],
        [`Find the time for the larger heat capacity in minutes.`, 12, `Multiply 8 minutes by 3/2.`, `The larger takes 12 minutes.`]
      ];
    }],
    [23, "Linearise radiation near room temperature", "For a small excess Δ over Ts, (Ts + Δ)⁴ − Ts⁴ ≈ 4Ts³Δ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gray surface sits ${n} K above a black enclosure at 300 K. For this area and emissivity, 4εσATs³ equals 0.4 W/K.`,
        [`Find the approximate net radiation loss in W.`, 0.4*n, `Multiply the linear coefficient by the kelvin excess.`, `Pnet ≈ 0.4 × ${n} = ${2*n}/5 W.`],
        [`Find approximate net loss in W when the excess doubles and remains small.`, 0.8*n, `In the near-equilibrium approximation, power is linear in excess.`, `The approximate rate doubles to ${4*n}/5 W.`]
      ];
    }],
    [25, "Find a blackbody’s peak wavelength", "Wien’s displacement law for the wavelength spectrum is λpeakT = b.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use b ≈ 3000 μm·K. A blackbody is initially at ${100*n} K.`,
        [`Find its approximate peak wavelength in μm.`, 30/n, `Divide Wien’s constant by absolute temperature.`, `λpeak ≈ 30/${n} μm.`],
        [`Find the peak wavelength in μm after the absolute temperature triples.`, 10/n, `The peak wavelength is inversely proportional to T.`, `The new peak is 10/${n} μm.`]
      ];
    }],
    [25, "Use both Wien and Stefan–Boltzmann", "The spectral peak shifts with temperature, while total emission per unit area scales as T⁴.", variant => {
      const n = 2 + variant % 4;
      return [
        `A blackbody’s wavelength peak moves from ${2*n} μm to ${n} μm.`,
        [`Find the new absolute temperature divided by the old temperature.`, 2, `The peak wavelength halves, so temperature doubles.`, `The ratio is 2.`],
        [`Find the ratio of new to old gross emitted power per unit area.`, 16, `Raise the temperature ratio to the fourth power.`, `The power ratio is 2⁴ = 16.`]
      ];
    }],
    [26, "Spread radiation over a larger sphere", "For isotropic emission, irradiance at distance r is power divided by 4πr².", variant => {
      const n = 2 + variant % 4;
      return [
        `A distant spherical source delivers irradiance ${9*n} W/m² at radius r. Its thermal luminosity stays constant.`,
        [`Find irradiance in W/m² at 3r.`, n, `Tripling distance increases the enclosing area by nine.`, `Irradiance is ${9*n}/9 = ${n} W/m².`],
        [`Find the incident power in W on a 2 m² surface normal to the radial direction at 3r.`, 2*n, `Multiply irradiance by receiving area.`, `The surface receives ${2*n} W.`]
      ];
    }],
    [22, "Balance radiative input and output", "In steady state with negligible other losses, absorbed power equals emitted power. At fixed area and emissivity, temperature scales as the fourth root of absorbed power.", variant => {
      const n = 2 + variant % 4;
      return [
        `A small gray object in a very cold enclosure absorbs ${n} W from a lamp. It settles at 250 K. The lamp is adjusted so absorbed power rises to ${16*n} W. Treat incoming radiation from the enclosure as negligible.`,
        [`Find steady emitted power in W after the adjustment.`, 16*n, `In equilibrium internal energy is constant.`, `It emits the full absorbed ${16*n} W.`],
        [`Find its new steady temperature in K.`, 500, `A sixteenfold power increase doubles absolute temperature.`, `The new temperature is 2 × 250 = 500 K.`]
      ];
    }]
  ]
};
