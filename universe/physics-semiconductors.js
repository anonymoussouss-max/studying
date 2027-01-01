// Original guided problems based on ALLEN’s Semiconductor Electronics and Logic Gates modules.
(window.KgPhysicalCourses ||= {})['p-semiconductors'] = {
  name: 'Semiconductors',
  source: 'ALLEN · Semiconductor Electronics and Logic Gates',
  lessons: [
    [1, "Measure the energy gap between bands", "The band gap is the energy difference from the top of the valence band to the bottom of the conduction band.", variant => {
      const n = 2 + variant % 4;
      return [
        `An illustrative semiconductor’s valence-band edge is at −${n/10} eV relative to a chosen reference. Its conduction-band edge is at +0.8 eV.`,
        [`Find the band gap in eV.`, (8+n)/10, `Subtract the signed valence edge from the conduction edge.`, `The gap is 0.8 − (−${n/10}) = ${(8+n)/10} eV.`],
        [`If both energy edges shift upward by 0.5 eV, find the new gap in eV.`, (8+n)/10, `A common change of reference cancels in the difference.`, `The gap stays ${(8+n)/10} eV.`]
      ];
    }],
    [2, "Count electron–hole pairs", "Promoting a valence electron to the conduction band creates one mobile electron and one hole. Recombination removes one of each.", variant => {
      const n = 2 + variant % 4;
      return [
        `A test pulse creates ${12*n} electron–hole pairs in an intrinsic sample. Then ${3*n} pairs recombine.`,
        [`Find the number of added conduction electrons remaining.`, 9*n, `Each recombination removes one conduction electron.`, `There are ${12*n} − ${3*n} = ${9*n} added electrons.`],
        [`Find the number of added holes remaining.`, 9*n, `Promotion and recombination change the electron and hole counts together.`, `There are ${9*n} added holes as well.`]
      ];
    }],
    [3, "Recognize intrinsic charge balance", "In a pure semiconductor at thermal equilibrium, electrons and holes have equal densities. Raising temperature can increase both densities.", variant => {
      const n = 2 + variant % 4;
      return [
        `An intrinsic sample at one temperature has electron density ${n} × 10¹⁵ m⁻³. A temperature change triples the intrinsic carrier density.`,
        [`Find the initial hole density in units of 10¹⁵ m⁻³.`, n, `The intrinsic hole density equals the electron density.`, `The initial hole density is ${n} × 10¹⁵ m⁻³.`],
        [`Find the total density of mobile electrons plus holes at the higher temperature in the same units.`, 6*n, `Each carrier density has tripled, and the two densities still match.`, `The total density is ${3*n} + ${3*n} = ${6*n} in the requested units.`]
      ];
    }],
    [4, "Identify a donor’s mobile carrier", "A fully ionized donor in a tetravalent host supplies one mobile electron and leaves one fixed positive ion. This is n-type doping when donors dominate.", variant => {
      const n = 2 + variant % 4;
      return [
        `In an ideal model, ${4*n} million donors fully ionize. Ignore intrinsic carriers and other impurities.`,
        [`Find the added mobile electron count in millions.`, 4*n, `Each donor supplies one conduction electron.`, `The mobile electron count rises by ${4*n} million.`],
        [`Give the net charge of the supplied electrons plus the fixed donor ions in units of e.`, 0, `For each new negative mobile charge there is one positive ion.`, `The two charges cancel, giving zero net charge.`]
      ];
    }],
    [4, "Identify an acceptor’s mobile carrier", "A fully ionized acceptor creates one mobile hole and leaves one fixed negative ion in the lattice. This is p-type doping when acceptors dominate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A simple sample contains ${3*n} million ionized acceptors and negligible intrinsic electron–hole pairs.`,
        [`Find the added mobile hole count in millions.`, 3*n, `Each acceptor ion corresponds to one mobile hole.`, `There are ${3*n} million holes.`],
        [`Give the fixed ion charge in units of a million elementary charges, with its sign.`, -3*n, `Acceptor ions are negative after accepting electrons.`, `The signed charge is −${3*n} million elementary charges.`]
      ];
    }],
    [5, "Find the minority carrier density", "At equilibrium and fixed temperature, electron density times hole density is the square of intrinsic density for the nondegenerate model.", variant => {
      const n = 2 + variant % 4;
      return [
        `Intrinsic density is ${n} × 10¹⁵ m⁻³. At the same temperature an n-type sample has electron density ${n} × 10¹⁷ m⁻³.`,
        [`Find hole density in units of 10¹³ m⁻³.`, n, `Divide the square of intrinsic density by the majority electron density.`, `The density is ${n} × 10¹³ m⁻³.`],
        [`Find the ratio of majority electron density to minority hole density.`, 10000, `The two densities have the same coefficient and differ by four powers of ten.`, `The ratio is 10⁴.`]
      ];
    }],
    [7, "Add contributions to conductivity", "Electron and hole drift currents both contribute to conductivity, σ = e(nₑμₑ + pμₕ).", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample has electron density ${n} × 10¹⁹ m⁻³ and hole density ${2*n} × 10¹⁹ m⁻³. Their respective mobilities are 0.20 and 0.05 m²/(V s). Use e = 1.6 × 10⁻¹⁹ C.`,
        [`Find the electron contribution to conductivity in S/m.`, 32*n/100, `Multiply electron density, elementary charge and electron mobility.`, `The electron contribution is ${32*n/100} S/m.`],
        [`Find the total conductivity in S/m.`, 48*n/100, `Add the hole contribution 1.6 × ${2*n} × 0.05 S/m.`, `The total is ${32*n/100} + ${16*n/100} = ${48*n/100} S/m.`]
      ];
    }],
    [7, "Turn material conductivity into sample resistance", "Resistivity is 1/σ. A uniform sample of length L and cross-sectional area A has resistance ρL/A.", variant => {
      const n = 2 + variant % 4;
      return [
        `A semiconductor bar has conductivity ${2*n} S/m, length 0.020 m, and cross-sectional area 2 × 10⁻⁵ m².`,
        [`Find resistivity in Ω m.`, 1/(2*n), `Invert the conductivity.`, `The resistivity is 1/${2*n} Ω m.`],
        [`Find resistance in Ω along the length.`, 500/n, `Multiply the resistivity by L/A = 1000 m⁻¹.`, `The resistance is 1000/${2*n} = 500/${n} Ω.`]
      ];
    }],
    [9, "Connect depletion layers to built-in field", "A junction has fixed ions in its depletion region. In a uniform-field estimate, field magnitude is the barrier voltage divided by the depletion width.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model junction has barrier voltage ${n/10} V across a width of 0.20 μm.`,
        [`Find the field magnitude in units of 10⁶ V/m.`, n/2, `Convert 0.20 μm to 0.20 × 10⁻⁶ m.`, `The field estimate is ${n/2} × 10⁶ V/m.`],
        [`If the width doubles at unchanged barrier voltage in the estimate, find the field in the same units.`, n/4, `Field magnitude varies inversely with width for fixed voltage.`, `The estimate halves to ${n/4} × 10⁶ V/m.`]
      ];
    }],
    [10, "Read forward and reverse bias from terminal signs", "A p–n diode is forward biased when its p side is at higher voltage than its n side. Reverse bias widens the depletion layer.", variant => {
      const n = 2 + variant % 4;
      return [
        `A diode has p-side potential +${n+1} V and n-side potential +${n} V in a polarity exercise.`,
        [`Find the signed voltage Vp − Vn in V.`, 1, `Subtract the n-side voltage from the p-side voltage.`, `Vp − Vn = 1 V, which is forward bias.`],
        [`The two leads are swapped. Give 1 if the new bias tends to widen the layer or 0 if it tends to narrow it.`, 1, `Swapping the leads makes the p side negative relative to the n side.`, `The diode is reverse biased and the layer widens, code 1.`]
      ];
    }],
    [11, "Use a constant-drop diode in a loop", "In the conducting constant-drop model, subtract the diode’s fixed forward voltage before applying Ohm’s law to the series resistor.", variant => {
      const n = 2 + variant % 4;
      return [
        `A forward-connected diode with modeled drop 0.7 V is in series with ${100*n} Ω and a source of ${(7+2*n)/10} V.`,
        [`Find the resistor voltage in V.`, n/5, `Apply the loop rule with a 0.7 V diode drop.`, `The resistor has ${(7+2*n)/10} − 0.7 = ${n/5} V.`],
        [`Find the loop current in mA.`, 2, `Divide by ${100*n} Ω and multiply by 1000.`, `The current is 2 mA.`]
      ];
    }],
    [12, "Choose an ideal diode’s switch state", "An ideal diode carries forward current with zero voltage drop and blocks reverse current. Check that the assumed current direction is consistent.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal diode and a 1 kΩ resistor are in series across a source of ${n} V. Initially the diode’s anode faces the positive terminal through the resistor.`,
        [`Find the current in mA in the initial state.`, n, `Use a closed switch model for the forward diode.`, `The current is ${n} V/1 kΩ = ${n} mA.`],
        [`Find the current magnitude in mA if the diode alone is reversed.`, 0, `The reverse ideal diode is an open circuit.`, `The loop current is zero.`]
      ];
    }],
    [11, "Choose the conducting branch in a clamp", "In a constant-drop circuit, a diode branch with the lower turn-on voltage can clamp a node below a second diode’s turn-on voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n+1} V source feeds a node through a 1 kΩ resistor. Two same-orientation clamp diodes connect the node to ground at modeled drops 0.6 V and 1.1 V.`,
        [`Find the clamped node voltage in V.`, 0.6, `The lower-drop diode can conduct at a voltage below the second diode’s threshold.`, `The node clamps at 0.6 V.`],
        [`Find the resistor current in mA.`, (10*n+4)/10, `Subtract the clamp voltage from the source. A volt across 1 kΩ gives a milliamp.`, `Current is ${n+1} − 0.6 = ${(10*n+4)/10} mA.`]
      ];
    }],
    [10, "Distinguish static and incremental diode resistance", "Static resistance is V/I at one operating point. Incremental resistance is ΔV/ΔI over a small nearby interval.", variant => {
      const n = 2 + variant % 4;
      return [
        `A diode operating at 0.60 V carries ${2*n} mA. A nearby measurement changes diode voltage by ${2*n} mV and current by ${n} mA.`,
        [`Find the static resistance in Ω at the stated operating point.`, 300/n, `Use total voltage divided by total current in amperes.`, `Rstatic = 0.60/(${2*n} × 10⁻³) = 300/${n} Ω.`],
        [`Find the incremental resistance in Ω for the measured change.`, 2, `Divide the voltage change in mV by current change in mA.`, `The incremental value is ${2*n}/${n} = 2 Ω.`]
      ];
    }],
    [15, "Count rectifier output pulses", "A half-wave rectifier has one output pulse per input cycle. A full-wave rectifier uses both half-cycles and gives two pulses per input cycle.", variant => {
      const n = 2 + variant % 4;
      return [
        `An alternating source has frequency ${10*n} Hz. Compare half-wave and full-wave rectification without a smoothing filter.`,
        [`Find the half-wave output pulse frequency in Hz.`, 10*n, `Only one of the input half-cycles makes an output pulse.`, `The pulse rate is ${10*n} Hz.`],
        [`Find the full-wave pulse frequency in Hz.`, 20*n, `Both input halves give same-polarity pulses.`, `The pulse rate doubles to ${20*n} Hz.`]
      ];
    }],
    [15, "Find the average rectified sine output", "For ideal diodes without filtering, a sine of peak Vm gives half-wave mean Vm/π and full-wave mean 2Vm/π.", variant => {
      const n = 2 + variant % 4;
      return [
        `The AC waveform has peak ${n}π V. Use ideal rectifiers and average each output over a whole input period.`,
        [`Find the half-wave mean voltage in V.`, n, `Divide the peak by π.`, `The mean is ${n} V.`],
        [`Find the full-wave mean voltage in V.`, 2*n, `Using both half-cycles doubles the mean at the same peak.`, `The mean is ${2*n} V.`]
      ];
    }],
    [14, "Account for two forward drops in a bridge", "In a full-wave bridge, a conducting path crosses two series diodes. Both forward drops come out of the instantaneous input magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bridge sees input peak magnitude ${n+4} V. Each conducting diode has modeled drop 0.7 V. The directly connected resistive load is 1 kΩ.`,
        [`Find the load’s peak voltage in V.`, (10*n+26)/10, `Subtract two drops of 0.7 V from the peak.`, `The load peak is ${n+4} − 1.4 = ${(10*n+26)/10} V.`],
        [`Find peak load current in mA.`, (10*n+26)/10, `The peak voltage in volts across 1 kΩ gives the peak in mA.`, `The load peak current is ${(10*n+26)/10} mA.`]
      ];
    }],
    [15, "Compare peak inverse voltages in rectifiers", "In ideal unfiltered rectifiers with resistive loads, a blocked bridge diode sees the full secondary peak. A centre-tap diode sees twice its own half-secondary peak.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare a bridge whose full secondary peak is ${4*n} V with a centre-tap circuit whose peak from either end to the tap is also ${4*n} V.`,
        [`Find the peak reverse voltage on one bridge diode in V.`, 4*n, `Use the bridge’s full secondary peak.`, `Its peak reverse voltage is ${4*n} V.`],
        [`Find the peak reverse voltage on one centre-tap diode in V.`, 8*n, `At peak, the conducting end is one half-peak above the tap while the opposite end is one half-peak below.`, `The blocked diode sees 2 × ${4*n} = ${8*n} V.`]
      ];
    }],
    [17, "Estimate capacitor-filter ripple", "Between rectified peaks a filter capacitor supplies the load. At small ripple and roughly constant current, ΔV ≈ Iload/(Cf_pulse).", variant => {
      const n = 2 + variant % 4;
      return [
        `A filter capacitor is ${100*n} μF, load current is ${n} mA, and rectified pulse rate is 100 Hz.`,
        [`Find peak-to-peak ripple in V in this approximation.`, 0.1, `Divide current by capacitance times pulse rate in SI units.`, `Ripple is (${n} × 10⁻³)/(${100*n} × 10⁻⁶ × 100) = 0.1 V.`],
        [`Find the ripple in V if the capacitance doubles at the same load and pulse rate.`, 0.05, `At fixed load and pulse rate, ripple is inversely proportional to C.`, `It drops to 0.05 V.`]
      ];
    }],
    [19, "Split current in a Zener regulator", "While a reverse-biased Zener is regulating, the series current splits into load current and Zener current.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n+8} V source feeds a 5 V Zener through 1 kΩ. The load draws 2 mA, and the diode remains in regulation.`,
        [`Find the series resistor current in mA.`, n+3, `The series resistor voltage is input minus 5 V.`, `That voltage is ${n+3} V, so the current is ${n+3} mA.`],
        [`Find the Zener current in mA.`, n+1, `Subtract load current from total series current.`, `The Zener carries ${n+3} − 2 = ${n+1} mA.`]
      ];
    }],
    [19, "Use the Zener power limit in a model", "At fixed breakdown voltage, Zener dissipation is VZIZ. At no load the series branch current passes entirely through the Zener.", variant => {
      const n = 2 + variant % 4;
      return [
        `A regulating Zener has breakdown voltage 5 V and a power limit of ${10*n} mW. In a no-load model its current is ${n} mA.`,
        [`Find its present dissipation in mW.`, 5*n, `Multiply volts by milliamps.`, `Dissipation is 5 × ${n} = ${5*n} mW.`],
        [`Find the current at the stated power limit in mA.`, 2*n, `Divide the power limit by the Zener voltage.`, `The current at that point is ${10*n}/5 = ${2*n} mA.`]
      ];
    }],
    [18, "Relate LED band gap to color", "Radiative electron–hole recombination can emit a photon with energy near the gap. In this simplified model λ ≈ hc/Eg.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model LED operates with photon energy ${(16+n)/10} eV. Use hc = 1240 eV nm.`,
        [`Find its approximate wavelength in nm rounded to the nearest whole number.`, Math.round(12400/(16+n)), `Divide hc by the photon energy in eV.`, `The wavelength is about ${Math.round(12400/(16+n))} nm.`],
        [`Find the wavelength ratio for a second LED with double the photon energy.`, 0.5, `Photon wavelength is inversely proportional to energy.`, `Its wavelength is half the original value.`]
      ];
    }],
    [18, "Estimate a photodiode’s photocurrent", "In a simple detector model, quantum efficiency determines the fraction of incident photons yielding collected carriers. Photocurrent is e times that rate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A photodiode receives ${4*n} × 10¹² photons per second with 25% collection efficiency. Use e = 1.6 × 10⁻¹⁹ C and ignore dark current.`,
        [`Find the collected carrier rate in units of 10¹² per second.`, n, `One quarter of the incident photons yield a collected carrier.`, `The collected rate is ${n} × 10¹² per second.`],
        [`Find the photocurrent magnitude in μA.`, 16*n/100, `Multiply by e and convert amperes to microamps.`, `The photocurrent is ${16*n/100} μA.`]
      ];
    }],
    [21, "Use current conservation in a transistor", "Using ordinary active-mode current magnitudes, emitter current equals collector current plus base current.", variant => {
      const n = 2 + variant % 4;
      return [
        `A transistor carries collector current ${20*n} μA and base current ${n} μA.`,
        [`Find emitter current in μA.`, 21*n, `Add the two branch currents.`, `IE = ${20*n} + ${n} = ${21*n} μA.`],
        [`Find collector-to-base current gain for these currents.`, 20, `Divide collector current by base current.`, `The ratio is ${20*n}/${n} = 20.`]
      ];
    }],
    [24, "Translate between alpha and beta", "In forward active operation, α = IC/IE and β = IC/IB. With IE = IC + IB, β = α/(1 − α).", variant => {
      const n = 2 + variant % 4;
      return [
        `In a transistor model, IC is ${9*n} mA while IE is ${10*n} mA.`,
        [`Find α as a decimal.`, 0.9, `Divide collector current by emitter current.`, `α = ${9*n}/${10*n} = 0.9.`],
        [`Find β.`, 9, `The base current is the difference between emitter and collector currents.`, `β = ${9*n}/${n} = 9.`]
      ];
    }],
    [23, "Find the sign of a common-emitter voltage change", "An increase in collector current increases the collector-resistor drop and lowers collector voltage at fixed supply. Use ΔVout = −RCΔIC.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a small-signal model, collector resistance is ${n} kΩ and collector current increases by 0.20 mA. Base voltage increases by 0.020 V.`,
        [`Find signed collector voltage change in V.`, -n/5, `Multiply current change in mA by resistance in kΩ and put a minus sign in front.`, `The collector change is −${n/5} V.`],
        [`Find signed small-signal voltage gain.`, -10*n, `Divide output voltage change by input change.`, `The gain is −${n/5}/0.020 = −${10*n}.`]
      ];
    }],
    [20, "Read cutoff and saturation as switch states", "A simplified low-side NPN switch is open in cutoff and has a small collector-emitter voltage drop in saturation.", variant => {
      const n = 2 + variant % 4;
      return [
        `An NPN switch connects a 1 kΩ load to ground from a ${n+3} V supply. Ignore leakage. When on, use saturation voltage 0.20 V.`,
        [`Find load current in mA when the transistor is in cutoff.`, 0, `An open switch breaks the current path.`, `The load current is zero.`],
        [`Find load current in mA in saturation.`, (10*n+28)/10, `Subtract the saturation drop from the supply and divide by 1 kΩ.`, `The current is ${(10*n+28)/10} mA.`]
      ];
    }],
    [29, "Distinguish AND and OR across a sequence", "AND is high only when both inputs are high. OR is high whenever at least one input is high.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two signals stay at (1,0) for ${n} ticks and then at (1,1) for 2 ticks.`,
        [`Find the number of ticks with high AND output.`, 2, `Count only ticks where both inputs equal 1.`, `AND is high for the final 2 ticks.`],
        [`Find the number of ticks with high OR output.`, n+2, `In every tick at least one input is high.`, `OR is high for all ${n+2} ticks.`]
      ];
    }],
    [30, "Build an inverter from NAND", "NAND is the complement of AND. Tying its inputs to the same signal makes its output that signal’s inverse.", variant => {
      const n = 2 + variant % 4;
      return [
        `A single control bit A feeds both inputs of a NAND gate. A stays at 0 for ${n} ticks and then at 1 for 3 ticks.`,
        [`Find the number of ticks with output 1.`, n, `The pair (0,0) makes AND equal 0 and NAND equal 1.`, `The NAND output is high for ${n} ticks.`],
        [`Find the number of ticks with output 0.`, 3, `The pair (1,1) makes AND equal 1 and NAND equal 0.`, `The NAND output is low for 3 ticks.`]
      ];
    }],
    [31, "Use XOR to detect a difference", "XOR is high for unequal input bits. XNOR is its complement and is high for equal input bits.", variant => {
      const n = 2 + variant % 4;
      return [
        `A two-bit input visits (0,1) for ${n} ticks, (1,0) for 2 ticks and (1,1) for ${2*n} ticks.`,
        [`Find the number of high XOR ticks.`, n+2, `Count both unequal pairs.`, `There are ${n} + 2 = ${n+2} high XOR ticks.`],
        [`Find the number of high XNOR ticks.`, 2*n, `Count the equal pair only.`, `There are ${2*n} high XNOR ticks.`]
      ];
    }]
  ]
};
