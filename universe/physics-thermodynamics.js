// Original guided problems based on ALLEN’s Thermal Physics module.
(window.KgPhysicalCourses ||= {})['p-thermodynamics'] = {
  name: 'Thermodynamics',
  source: 'ALLEN · Thermal Physics',
  lessons: [
    [53, "Start with the first law", "Take heat into the gas as positive and work done by the gas as positive. Then ΔU = Q − W.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas absorbs ${12*n} J of heat and does ${5*n} J of work on a piston.`,
        [`Find the total signed energy entering as heat in J.`, 12*n, `Heat absorbed is positive in this convention.`, `Q = +${12*n} J.`],
        [`Find the change in internal energy in J.`, 7*n, `Subtract the energy leaving as work.`, `ΔU = ${12*n} − ${5*n} = ${7*n} J.`]
      ];
    }],
    [50, "Assign signs during compression", "Compression makes work done by the gas negative. Heat leaving also has a negative sign.", variant => {
      const n = 2 + variant % 4;
      return [
        `An external piston does ${10*n} J of work on a gas. During the process the gas releases ${3*n} J of heat.`,
        [`Find the signed work done by the gas in J.`, -10*n, `The surroundings did positive work on the gas.`, `Wby = −${10*n} J.`],
        [`Find the signed change in internal energy in J.`, 7*n, `Use Q = −${3*n} J and subtract the negative work.`, `ΔU = −${3*n} − (−${10*n}) = ${7*n} J.`]
      ];
    }],
    [51, "Find expansion work at constant pressure", "Work by a gas expanding quasistatically at constant pressure is PΔV.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas expands at ${20*n} kPa from 2 L to 5 L.`,
        [`Find the signed volume change in L.`, 3, `Subtract initial volume from final volume.`, `ΔV = 5 − 2 = 3 L.`],
        [`Find work done by the gas in J.`, 60*n, `Multiply kPa by litres to obtain joules.`, `W = ${20*n} × 3 = ${60*n} J.`]
      ];
    }],
    [52, "Read compression work on a P–V diagram", "The pressure can stay positive while the work is negative because volume decreases.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas is compressed at constant pressure ${15*n} kPa from 7 L to 3 L.`,
        [`Find the signed volume change in L.`, -4, `Final minus initial gives a negative change.`, `ΔV = 3 − 7 = −4 L.`],
        [`Find work done by the gas in J.`, -60*n, `Use PΔV without dropping the volume sign.`, `W = ${15*n} × (−4) = −${60*n} J.`]
      ];
    }],
    [53, "Use a trapezoidal pressure path", "On a straight P–V segment, work is average pressure times the signed volume change.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas expands from 1 L to 4 L. Pressure increases linearly with volume from ${4*n} to ${8*n} kPa.`,
        [`Find the average pressure over the volume interval in kPa.`, 6*n, `Average its initial and final pressure.`, `Pavg = (${4*n} + ${8*n})/2 = ${6*n} kPa.`],
        [`Find work done by the gas in J.`, 18*n, `Multiply average pressure by the 3 L expansion.`, `W = ${6*n} × 3 = ${18*n} J.`]
      ];
    }],
    [54, "Separate a state change from the path", "For fixed initial and final equilibrium states, ΔU is fixed even when heat and work differ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas goes from A to B along path 1 with Q = ${12*n} J and Wby = ${4*n} J. On path 2 from A to B the gas does ${7*n} J of work.`,
        [`Find ΔU for path 1 in J.`, 8*n, `Subtract the path’s work from its heat input.`, `ΔU = ${12*n} − ${4*n} = ${8*n} J.`],
        [`Find heat absorbed along path 2 in J.`, 15*n, `Use the same ΔU and add the new path’s work.`, `Q₂ = ${8*n} + ${7*n} = ${15*n} J.`]
      ];
    }],
    [55, "Heat a gas at fixed volume", "Rigid walls allow no boundary work. With heating only, Q = ΔU = nCVΔT.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed rigid vessel holds ${n} mol of ideal gas with CV = 12 J/(mol·K). It receives ${120*n} J of heat.`,
        [`Find work done by the gas in J.`, 0, `The volume does not change.`, `P–V work is zero.`],
        [`Find its temperature rise in K.`, 10, `Set the input heat equal to nCVΔT.`, `ΔT = ${120*n}/(${n} × 12) = 10 K.`]
      ];
    }],
    [56, "Heat an ideal gas at fixed pressure", "At fixed pressure, the gas does expansion work nRΔT in addition to gaining internal energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas warms by 10 K at constant pressure. Its amount is ${n} mol and CV = 12 J/(mol·K). Use R = 8 J/(mol·K).`,
        [`Find its internal energy increase in J.`, 120*n, `Even at fixed pressure, ΔU uses CV for an ideal gas.`, `ΔU = ${n} × 12 × 10 = ${120*n} J.`],
        [`Find heat supplied in J.`, 200*n, `Add W = nRΔT to ΔU.`, `Q = ${120*n} + ${80*n} = ${200*n} J.`]
      ];
    }],
    [65, "Connect the two molar heat capacities", "For an ideal gas CP − CV = R. At constant pressure some heating also pays for expansion work.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas has CP = 28 J/(mol·K). Take R = 8 J/(mol·K). A ${n} mol sample warms by 5 K.`,
        [`Find CV in J/(mol·K).`, 20, `Subtract R from CP.`, `CV = 28 − 8 = 20 J/(mol·K).`],
        [`Find heat at constant pressure minus heat at constant volume for this rise in J.`, 40*n, `The difference equals n(CP − CV)ΔT.`, `The difference is ${n} × 8 × 5 = ${40*n} J.`]
      ];
    }],
    [64, "Find gamma from active degrees of freedom", "With f active quadratic terms, CV = fR/2 and γ = CP/CV = 1 + 2/f.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} mol rigid diatomic gas has five active terms per molecule and no vibration. Use R = 8 J/(mol·K).`,
        [`Find its total heat capacity at constant volume in J/K.`, 20*n, `Multiply the molar value 5R/2 by the amount.`, `The sample’s total capacity is ${20*n} J/K.`],
        [`Find γ.`, 1.4, `Use 1 + 2/5.`, `γ = 1.4.`]
      ];
    }],
    [65, "Calculate the gamma of a gas mixture", "For an ideal mixture of fixed composition, add total CV and total CP separately before taking their ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mixture has ${n} mol of monatomic gas and ${n} mol of rigid diatomic gas. Ignore vibration and use R = 8 J/(mol·K).`,
        [`Find the total heat capacity at fixed volume in J/K.`, 32*n, `The component molar capacities are 12 and 20 J/(mol·K).`, `CV,total = ${n} × (12 + 20) = ${32*n} J/K.`],
        [`Find γ for the mixture.`, 1.5, `Add one R per mole to get total CP = ${48*n} J/K.`, `γ = ${48*n}/${32*n} = 1.5.`]
      ];
    }],
    [57, "Expand an ideal gas isothermally", "For an ideal gas, internal energy depends on temperature. Under an isotherm, Q equals W.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a reversible isothermal expansion the constant value of nRT is ${200*n} J. The gas expands until Vf/Vi = e, where ln e = 1.`,
        [`Find work by the gas in J.`, 200*n, `Use W = nRT ln(Vf/Vi).`, `W = ${200*n} × 1 = ${200*n} J.`],
        [`Find heat absorbed in J.`, 200*n, `At constant ideal-gas temperature, ΔU = 0.`, `The absorbed heat equals the work, ${200*n} J.`]
      ];
    }],
    [57, "Find heat during isothermal compression", "For reversible isothermal compression, the volume ratio is below one and its logarithm is negative.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas is compressed isothermally and reversibly. Its nRT is ${150*n} J and Vf/Vi = e⁻².`,
        [`Find work by the gas in J.`, -300*n, `The natural logarithm of e⁻² is −2.`, `W = −2 × ${150*n} = −${300*n} J.`],
        [`Find heat released to the surroundings in J as a positive amount.`, 300*n, `Because ΔU = 0, Q has the same negative sign as Wby.`, `The gas releases ${300*n} J.`]
      ];
    }],
    [60, "Follow energy in an adiabatic expansion", "Adiabatic means zero heat exchange. If the gas does work, that energy comes from internal energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} mol ideal gas expands adiabatically and does ${120*n} J of work. Take CV = 12 J/(mol·K).`,
        [`Find its internal energy change in J.`, -120*n, `With Q = 0, ΔU = −W.`, `ΔU = −${120*n} J.`],
        [`Find the signed temperature change in K.`, -10, `Use ΔU = nCVΔT.`, `ΔT = −${120*n}/(${n} × 12) = −10 K.`]
      ];
    }],
    [59, "Use the reversible adiabatic temperature law", "For a reversible adiabatic ideal gas with constant γ, TV^(γ−1) stays fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas with γ = 1.5 starts at ${100*n} K. Its volume increases reversibly and adiabatically to four times the original volume.`,
        [`Find Tf/Ti.`, 0.5, `Use (Vi/Vf)^(γ−1) = (1/4)^(1/2).`, `The temperature halves.`],
        [`Find final temperature in K.`, 50*n, `Multiply the initial temperature by 1/2.`, `Tf = ${50*n} K.`]
      ];
    }],
    [61, "Compare two paths to the same smaller volume", "A reversible adiabat is steeper than an isotherm when they pass through the same positive-pressure state.", variant => {
      const n = 2 + variant % 4;
      return [
        `Starting at ${20*n} kPa, compress an ideal gas to one quarter of its original volume. Compare isothermal compression with reversible adiabatic compression for γ = 1.5.`,
        [`Find the isothermal final pressure in kPa.`, 80*n, `Use the inverse volume ratio, 4.`, `Pf,isothermal = ${80*n} kPa.`],
        [`Find the reversible adiabatic final pressure in kPa.`, 160*n, `Use (Vi/Vf)^γ = 4^1.5 = 8.`, `Pf,adiabatic = ${160*n} kPa.`]
      ];
    }],
    [60, "Compare local slopes on a P–V plot", "At a shared state, an isotherm has slope −P/V while a reversible adiabat has slope −γP/V.", variant => {
      const n = 2 + variant % 4;
      return [
        `At P = ${20*n} kPa and V = 4 L, compare the local slopes for an ideal gas with γ = 1.4.`,
        [`Find the isothermal slope in kPa/L.`, -5*n, `Divide the pressure by volume and apply a minus sign.`, `The slope is −${20*n}/4 = −${5*n} kPa/L.`],
        [`Find the reversible adiabatic slope in kPa/L.`, -7*n, `Multiply the isothermal slope by γ.`, `The slope is 1.4 × (−${5*n}) = −${7*n} kPa/L.`]
      ];
    }],
    [63, "Expand freely into a vacuum", "In insulated free expansion, Q = 0 and external pressure is zero. For an ideal gas, constant internal energy implies constant temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rigid insulated container initially confines ideal gas to one half at pressure ${20*n} kPa. A partition is removed and the gas reaches equilibrium.`,
        [`Find work by the gas on the surroundings in J.`, 0, `Expansion into the evacuated half pushes against no external pressure.`, `No work is transferred out.`],
        [`Find the final pressure in kPa.`, 10*n, `The temperature stays fixed while the occupied volume doubles.`, `The pressure halves to ${10*n} kPa.`]
      ];
    }],
    [52, "Find the work of a rectangular cycle", "Net work for a clockwise P–V loop is the positive enclosed area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas expands at ${12*n} kPa from 2 to 5 L and compresses at ${4*n} kPa back to 2 L. Vertical legs complete the cycle.`,
        [`Find the work of the upper expansion in J.`, 36*n, `Multiply its pressure by +3 L.`, `The expansion does ${36*n} J.`],
        [`Find net work by the gas over the cycle in J.`, 24*n, `Subtract ${12*n} J for the compression. The vertical legs do no work.`, `Wnet = ${36*n} − ${12*n} = ${24*n} J.`]
      ];
    }],
    [59, "Return to the same state", "For a completed cycle, ΔU is zero and net heat equals net work.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas completes a cycle. It absorbs ${30*n} J of heat on some legs and releases ${20*n} J on others.`,
        [`Find net heat into the gas in J.`, 10*n, `Subtract the heat released from the heat absorbed.`, `Qnet = ${10*n} J.`],
        [`Find net work by the gas in J.`, 10*n, `A full cycle returns internal energy to its initial value.`, `Wnet = Qnet = ${10*n} J.`]
      ];
    }],
    [67, "Find work for a triangular cycle", "The magnitude of net cycle work equals the geometric area enclosed on a P–V diagram.", variant => {
      const n = 2 + variant % 4;
      return [
        `A clockwise P–V triangle has horizontal span 4 L and vertical span ${6*n} kPa. The horizontal and vertical legs meet at a right angle.`,
        [`Find its enclosed area in kPa·L.`, 12*n, `Multiply half the base by the perpendicular height.`, `Area = ½ × 4 × ${6*n} = ${12*n} kPa·L.`],
        [`Find the signed work by the gas for the reverse cycle in J.`, -12*n, `Reversing the cycle reverses the work sign.`, `The reverse cycle gives −${12*n} J.`]
      ];
    }],
    [54, "Combine phase-change heat with expansion work", "If a phase change at fixed pressure changes volume, internal energy changes by latent heat input minus boundary work.", variant => {
      const n = 2 + variant % 4;
      return [
        `A liquid absorbs ${250*n} J as it boils at 100 kPa. The sample’s volume increases by ${n/2} L.`,
        [`Find work by the system in J.`, 50*n, `Multiply constant pressure by the positive volume change.`, `W = 100 × ${n}/2 = ${50*n} J.`],
        [`Find the internal energy change in J.`, 200*n, `Apply the first law using the phase-change heat.`, `ΔU = ${250*n} − ${50*n} = ${200*n} J.`]
      ];
    }],
    [64, "Link a power-law path to the temperature change", "For PV^s = constant, TV^(s−1) is constant for an ideal gas.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas obeys PV² = constant while expanding from 2 L to 4 L. Its initial temperature is ${100*n} K.`,
        [`Find the final pressure divided by initial pressure.`, 0.25, `Pressure scales inversely with squared volume.`, `The pressure falls to 1/4 of its initial value.`],
        [`Find final temperature in K.`, 50*n, `The product PV falls to half its initial value.`, `Tf = ${100*n}/2 = ${50*n} K.`]
      ];
    }],
    [64, "Find the effective heat capacity along a process", "Along PV^s = constant, P dV = nR dT/(1 − s). For an ideal gas add this work term to nCV dT to get heat.", variant => {
      const n = 2 + variant % 4;
      return [
        `A monatomic ideal gas of ${n} mol follows a quasistatic path with s = 2, so PV² is constant. Its temperature increases by 10 K. Use CV = 12 J/(mol·K) and R = 8 J/(mol·K).`,
        [`Find the signed work by the gas in J.`, -80*n, `Use W = nRΔT/(1 − 2) for this path.`, `W = −${80*n} J, which corresponds to compression.`],
        [`Find the heat supplied in J.`, 40*n, `Add that signed work to ΔU = ${120*n} J.`, `Q = ${120*n} − ${80*n} = ${40*n} J.`]
      ];
    }],
    [69, "Calculate efficiency from heat flow", "A cyclic engine turns part of the hot-side heat input into work and releases the remainder to a cold sink.", variant => {
      const n = 2 + variant % 4;
      return [
        `An engine absorbs ${100*n} J per cycle and rejects ${60*n} J per cycle.`,
        [`Find the work output per cycle in J.`, 40*n, `Subtract rejected heat from absorbed heat.`, `Wout = ${40*n} J.`],
        [`Find the thermal efficiency as a fraction.`, 0.4, `Divide the output work by the heat absorbed from the hot reservoir.`, `η = ${40*n}/${100*n} = 0.4.`]
      ];
    }],
    [69, "Use the Carnot efficiency limit", "An engine between two thermal reservoirs cannot exceed 1 − TC/TH, using kelvin temperatures.", variant => {
      const n = 2 + variant % 4;
      return [
        `An engine operates between a hot reservoir at 600 K and a cold reservoir at 300 K. The engine absorbs ${80*n} J per cycle.`,
        [`Find the maximum possible efficiency as a fraction.`, 0.5, `Subtract the ratio of absolute temperatures from one.`, `ηmax = 1 − 300/600 = 0.5.`],
        [`Find maximum work output per cycle in J.`, 40*n, `Multiply the hot-side heat input by the maximum efficiency.`, `Wmax = ${80*n} × 0.5 = ${40*n} J.`]
      ];
    }],
    [70, "Infer the source temperature needed for an efficiency", "Carnot’s inequality gives a lower bound on the hot temperature for a target efficiency and fixed cold reservoir.", variant => {
      const n = 2 + variant % 4;
      return [
        `An engine with cold reservoir 300 K takes in ${100*n} J of heat and delivers ${25*n} J of work in a cycle.`,
        [`Find its measured efficiency as a fraction.`, 0.25, `Divide output work by the heat input.`, `η = 1/4.`],
        [`Find the minimum possible hot-reservoir temperature in K.`, 400, `Solve 0.25 = 1 − 300/TH at the reversible limit.`, `TH must be at least 300/0.75 = 400 K.`]
      ];
    }],
    [71, "Balance refrigerator heat and work", "A refrigerator moves heat from cold to hot by consuming work. Its coefficient of performance is QC/Win.", variant => {
      const n = 2 + variant % 4;
      return [
        `A refrigerator extracts ${30*n} J per cycle from a cold space using ${10*n} J per cycle of work.`,
        [`Find its coefficient of performance.`, 3, `Divide heat extracted from the cold space by work input.`, `COP = ${30*n}/${10*n} = 3.`],
        [`Find the heat rejected to the hot space in J.`, 40*n, `Add the work input to the extracted heat.`, `QH = ${30*n} + ${10*n} = ${40*n} J.`]
      ];
    }],
    [71, "Apply the reversible refrigerator limit", "The maximum refrigerator COP between two reservoirs is TC/(TH − TC).", variant => {
      const n = 2 + variant % 4;
      return [
        `A refrigerator removes ${70*n} J from a 280 K cold space each cycle and rejects heat to a 320 K room.`,
        [`Find the reversible COP.`, 7, `Use 280/(320 − 280).`, `The maximum COP is 7.`],
        [`Find the minimum possible work per cycle in J.`, 10*n, `Divide the requested heat removal by the maximum COP.`, `Wmin = ${70*n}/7 = ${10*n} J.`]
      ];
    }],
    [69, "Check a claimed engine against the second law", "A cyclic engine may satisfy energy conservation yet exceed the efficiency allowed by its reservoir temperatures.", variant => {
      const n = 2 + variant % 4;
      return [
        `An engine operating between 500 K and 350 K claims to take in ${100*n} J and deliver ${40*n} J of work each cycle.`,
        [`Find the greatest work output consistent with the Carnot bound in J.`, 30*n, `The maximum efficiency is 1 − 350/500 = 0.3.`, `Wmax = ${100*n} × 0.3 = ${30*n} J.`],
        [`Find by how much the claimed work exceeds the bound in J.`, 10*n, `Subtract the maximum feasible work from the claimed work.`, `The claim exceeds the bound by ${40*n} − ${30*n} = ${10*n} J.`]
      ];
    }]
  ]
};
