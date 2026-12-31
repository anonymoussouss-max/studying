// Original guided problems based on ALLEN’s Alternating Current module.
(window.KgPhysicalCourses ||= {})['p-alternating-current'] = {
  name: "Alternating Current",
  source: "ALLEN · Alternating Current",
  lessons: [
    [1, "Read frequency and period from a sine wave", "The coefficient of t in a sinusoid is angular frequency ω. Ordinary frequency is ω/(2π), and period is 1/f.", variant => {
      const n = 2 + variant % 4;
      return [
        `A small signal is described by v(t) = 8 sin(${20*n}πt) V, with t in seconds.`,
        [`Find its frequency in Hz.`, 10*n, `Divide the coefficient of t by 2π.`, `f = ${20*n}π/(2π) = ${10*n} Hz.`],
        [`Find the time from a rising zero crossing to the next positive peak in ms.`, 25/n, `A sine wave reaches that peak after one quarter-period.`, `The time is 1000/(4 × ${10*n}) = ${25/n} ms.`]
      ];
    }],
    [1, "Separate instantaneous, peak, and peak-to-peak values", "A symmetric sine wave has extrema +V₀ and −V₀. The peak-to-peak difference is 2V₀.", variant => {
      const n = 2 + variant % 4;
      return [
        `An oscilloscope trace has v = ${3*n} sin θ V, with zero offset.`,
        [`Find its peak-to-peak voltage in V.`, 6*n, `Subtract the negative extreme from the positive extreme.`, `Vpp = ${3*n} − (−${3*n}) = ${6*n} V.`],
        [`Find its instantaneous voltage in V at θ = 210°.`, -1.5*n, `210° lies in the negative half-cycle and sin 210° = −1/2.`, `The voltage is −${1.5*n} V.`]
      ];
    }],
    [2, "Compare full-cycle and half-cycle averages", "Mean value is signed area divided by duration. Over a positive half-cycle a sine averages 2/π of its amplitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sinusoidal current has positive peak ${n}π A.`,
        [`Find the signed mean current in A over a full cycle.`, 0, `The positive and negative areas are equal and opposite.`, `The full-cycle mean is zero.`],
        [`Find its mean current in A during the positive half-cycle.`, 2*n, `Multiply the peak by 2/π.`, `The half-cycle mean equals 2 × ${n}π/π = ${2*n} A.`]
      ];
    }],
    [4, "Take the average of a square waveform", "To find RMS, square first, average with the time weights, and then take the square root.", variant => {
      const n = 2 + variant % 4;
      return [
        `A repeating current is +${n} A for 3 ms and −${n} A for 1 ms in each cycle.`,
        [`Find its signed mean in A.`, n/2, `Use the signed time-weighted average over all 4 ms.`, `Iavg = (3 × ${n} − 1 × ${n})/4 = ${n/2} A.`],
        [`Find its RMS current in A.`, n, `The square is the same in both intervals.`, `Irms = √((${n})²) = ${n} A.`]
      ];
    }],
    [2, "Connect sine-wave RMS with heating", "For a sine wave, the mean of the square is half the square of the peak. RMS current gives the equivalent heating DC current.", variant => {
      const n = 2 + variant % 4;
      return [
        `A resistor of 5 Ω carries a sine current with peak ${2*n}√2 A.`,
        [`Find the RMS current in A.`, 2*n, `Divide the peak by √2.`, `Irms = ${2*n} A.`],
        [`Find the average power in W in the resistor.`, 20*n*n, `Use the square of the RMS current in I²R.`, `P = (${2*n})² × 5 = ${20*n*n} W.`]
      ];
    }],
    [4, "Compare half-wave and full-wave rectification", "Flipping the negative half-wave leaves its squared values unchanged. Removing that half-wave removes half the mean square.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sine wave has peak ${4*n} A. An ideal half-wave rectifier passes its positive half and gives zero for negative values.`,
        [`Find the half-wave rectified RMS current in A.`, 2*n, `The mean square over the original full cycle is peak squared divided by four.`, `The RMS value is ${4*n}/2 = ${2*n} A.`],
        [`Find the ratio of full-wave to half-wave mean square.`, 2, `Full-wave rectification makes the two halves contribute equally.`, `The full-wave mean square is twice the half-wave value.`]
      ];
    }],
    [4, "Combine an AC signal with a DC offset", "A zero-mean sinusoid plus a DC offset has RMS squared equal to DC squared plus the sinusoid’s RMS squared.", variant => {
      const n = 2 + variant % 4;
      return [
        `A current is i = ${3*n} + ${4*n}√2 sin(ωt) A.`,
        [`Find the time-average current in A.`, 3*n, `The sine term averages to zero over each cycle.`, `The mean current is ${3*n} A.`],
        [`Find the RMS current in A.`, 5*n, `The oscillatory portion has RMS ${4*n} A. Use the 3–4–5 ratio for the sum of squares.`, `The true RMS is ${5*n} A.`]
      ];
    }],
    [5, "Translate a phase lead into a time lead", "A positive phase offset advances a sine waveform in time. The time shift is the phase difference as a fraction of one cycle.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two 50 Hz sine waves have phases +${15*n}° and 0°, respectively, using the same time origin.`,
        [`By how many degrees does the first wave lead the second?`, 15*n, `Subtract the second phase from the first.`, `The first leads by ${15*n}°.`],
        [`Find how many ms earlier the first wave reaches a corresponding peak.`, 5*n/6, `The period is 20 ms. Multiply it by the fraction of a cycle in the phase difference.`, `The advance is 20 × ${15*n}/360 = 5 × ${n}/6 ms.`]
      ];
    }],
    [7, "Start with a purely resistive AC circuit", "Across a resistor the current and voltage are in phase. Ohm’s law applies instantaneously and also to their RMS values.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sinusoidal source with RMS voltage ${6*n} V is connected to a ${2*n} Ω resistor.`,
        [`Find the RMS current in A.`, 3, `Divide the RMS voltage by R.`, `Irms = ${6*n}/${2*n} = 3 A.`],
        [`Find the phase of the source voltage minus the phase of current in degrees.`, 0, `A pure resistor’s current follows the voltage instant by instant.`, `The difference is 0°.`]
      ];
    }],
    [8, "Find inductive reactance", "An ideal inductor has reactance XL = ωL. Its voltage leads its current by a quarter-cycle.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal inductor of ${n} mH carries a sinusoidal current at angular frequency 2000 rad/s.`,
        [`Find its reactance in Ω.`, 2*n, `Convert mH to H, then multiply by ω.`, `XL = 2000 × ${n} × 10⁻³ = ${2*n} Ω.`],
        [`If the source voltage is ${6*n} V RMS at this frequency, find the RMS current in A.`, 3, `Use the reactance magnitude the same way as resistance for RMS magnitudes.`, `Irms = ${6*n}/${2*n} = 3 A.`]
      ];
    }],
    [9, "Find capacitive reactance", "A capacitor has reactance XC = 1/(ωC). Its current leads its voltage by a quarter-cycle.", variant => {
      const n = 2 + variant % 4;
      return [
        `A capacitor of ${25*n} μF connects to a sinusoidal source at angular frequency 2000 rad/s.`,
        [`Find the reactance in Ω.`, 20/n, `Invert the product of angular frequency and capacitance in farads.`, `XC = 1/(2000 × ${25*n} × 10⁻⁶) = 20/${n} Ω.`],
        [`Find the reactance in Ω if the angular frequency doubles.`, 10/n, `Reactance is inversely proportional to angular frequency.`, `The reactance becomes 10/${n} Ω.`]
      ];
    }],
    [11, "Build the series RL phasor triangle", "In a series RL circuit, the resistor and inductor voltages are perpendicular phasors. The impedance magnitude is √(R² + XL²).", variant => {
      const n = 2 + variant % 4;
      return [
        `A series circuit has R = ${3*n} Ω, XL = ${4*n} Ω, and source voltage ${10*n} V RMS.`,
        [`Find the impedance magnitude in Ω.`, 5*n, `Use the 3–4–5 triangle for R and XL.`, `Z = ${5*n} Ω.`],
        [`Find the RMS voltage in V across the inductor.`, 8*n, `First find current from source voltage divided by Z, then multiply by XL.`, `I = 2 A, so VL = 2 × ${4*n} = ${8*n} V.`]
      ];
    }],
    [12, "Build the series RC phasor triangle", "Relative to current, resistor voltage is in phase and capacitor voltage has negative quadrature. The source leads or lags according to the sign of the net reactive voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `A series RC circuit has R = ${4*n} Ω and XC = ${3*n} Ω. Its RMS current is 2 A.`,
        [`Find the RMS source voltage in V.`, 10*n, `Use resultant magnitude I√(R² + XC²).`, `V = 2 × ${5*n} = ${10*n} V.`],
        [`Find the signed tangent of voltage phase minus current phase.`, -0.75, `The capacitor term is negative with current as reference.`, `tan φ = −${3*n}/${4*n} = −0.75.`]
      ];
    }],
    [13, "Subtract reactances before finding series LC current", "Inductive and capacitive voltage phasors oppose each other when the same current passes through them.", variant => {
      const n = 2 + variant % 4;
      return [
        `A series combination has XL = ${8*n} Ω and XC = ${5*n} Ω. The source gives ${6*n} V RMS at this frequency.`,
        [`Find the signed net reactance in Ω, taking inductive as positive.`, 3*n, `Subtract XC from XL.`, `Xnet = ${8*n} − ${5*n} = ${3*n} Ω.`],
        [`Find the RMS voltage in V across the capacitor.`, 10*n, `Find current with the net reactance and use that current with XC.`, `I = ${6*n}/${3*n} = 2 A, so VC = ${10*n} V.`]
      ];
    }],
    [14, "Solve a mixed series RLC circuit", "In series, voltage magnitude depends on √(R² + (XL − XC)²). The sign of XL − XC determines whether current lags or leads the source voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `At one frequency a series RLC circuit has R = ${3*n} Ω, XL = ${2*n} Ω and XC = ${6*n} Ω. The source is ${15*n} V RMS.`,
        [`Find the RMS current in A.`, 3, `The net reactance is −${4*n} Ω, giving a 3–4–5 triangle.`, `Z = ${5*n} Ω and I = ${15*n}/${5*n} = 3 A.`],
        [`Find the signed reactive voltage component in V relative to current, using positive for the inductive direction.`, -12*n, `Multiply the signed net reactance by the current.`, `The component is 3 × (−${4*n}) = −${12*n} V.`]
      ];
    }],
    [13, "Use DC and AC readings to identify a coil", "A real coil has winding resistance in DC steady state and a larger impedance when driven by a sinusoid.", variant => {
      const n = 2 + variant % 4;
      return [
        `A coil supplied with ${12*n} V draws 4 A under steady DC. With the same numerical RMS AC voltage it draws 2.4 A RMS.`,
        [`Find the winding resistance in Ω.`, 3*n, `The steady inductive voltage is zero with DC.`, `R = ${12*n}/4 = ${3*n} Ω.`],
        [`Find its inductive reactance in Ω at the AC frequency.`, 4*n, `Obtain the AC impedance from the AC reading, then use XL² = Z² − R².`, `Z = ${5*n} Ω, so XL = ${4*n} Ω.`]
      ];
    }],
    [15, "Add branch currents in a parallel AC circuit", "Parallel branches share voltage. With source voltage as reference, capacitive current leads and inductive current lags.", variant => {
      const n = 2 + variant % 4;
      return [
        `A parallel network draws resistive current ${3*n} A RMS, capacitive current ${7*n} A RMS, and inductive current ${3*n} A RMS.`,
        [`Find the signed quadrature current in A, positive for leading.`, 4*n, `Subtract the lagging branch magnitude from the leading one.`, `Iq = ${7*n} − ${3*n} = ${4*n} A.`],
        [`Find the total RMS source current in A.`, 5*n, `Combine the orthogonal ${3*n} A resistive and ${4*n} A reactive contributions.`, `The magnitude is ${5*n} A.`]
      ];
    }],
    [20, "Distinguish apparent power from real power", "Apparent power is VrmsIrms in VA. Average real power is that product multiplied by the power factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `A circuit draws ${n} A RMS from a ${10*n} V RMS source with power factor 0.60.`,
        [`Find the apparent power in VA.`, 10*n*n, `Multiply the RMS readings.`, `S = ${10*n} × ${n} = ${10*n*n} VA.`],
        [`Find the average real power in W.`, 6*n*n, `Multiply apparent power by 0.60.`, `P = 0.60 × ${10*n*n} = ${6*n*n} W.`]
      ];
    }],
    [20, "Read power factor from a series impedance triangle", "For a series RLC network, power factor equals R/Z. The resistor dissipates average power I²R.", variant => {
      const n = 2 + variant % 4;
      return [
        `A series circuit has R = ${4*n} Ω, net inductive reactance ${3*n} Ω, and RMS current 2 A.`,
        [`Find the power factor.`, 0.8, `Find Z using the 4–3–5 triangle.`, `The power factor is ${4*n}/${5*n} = 0.8.`],
        [`Find the average power in W.`, 16*n, `Use only the resistance in I²R.`, `P = 2² × ${4*n} = ${16*n} W.`]
      ];
    }],
    [22, "Use a choke with small resistive loss", "A choke limits AC primarily with inductive reactance. Its winding resistance accounts for its average heat loss.", variant => {
      const n = 2 + variant % 4;
      return [
        `A series ballast coil carrying ${n} A RMS has reactance 12 Ω and winding resistance 0.50 Ω.`,
        [`Find its average heating power in W.`, n*n/2, `Average heating uses the real resistance.`, `P = (${n})² × 0.50 = ${n*n/2} W.`],
        [`Find the pure reactance voltage component in V RMS.`, 12*n, `Multiply the current by the reactance.`, `VL = ${n} × 12 = ${12*n} V.`]
      ];
    }],
    [17, "Calculate a series resonant frequency", "At series resonance XL equals XC, giving angular frequency 1/√(LC).", variant => {
      const n = 2 + variant % 4;
      return [
        `A series RLC circuit has inductance 0.25 H and capacitance ${n*n*100} μF.`,
        [`Find the resonant angular frequency in rad/s.`, 200/n, `Multiply L by capacitance in farads and take the reciprocal square root.`, `LC = (${n}/200)² s², so ω₀ = 200/${n} rad/s.`],
        [`Find the new resonant angular frequency in rad/s if capacitance quadruples.`, 100/n, `The resonant angular frequency scales as 1/√C.`, `It falls to 100/${n} rad/s.`]
      ];
    }],
    [17, "Predict reactance above and below resonance", "Inductive reactance grows with f, while capacitive reactance falls. They are equal at series resonance.", variant => {
      const n = 2 + variant % 4;
      return [
        `At resonance both reactances of a series RLC circuit are ${4*n} Ω.`,
        [`At twice the resonant frequency, find the signed net reactance in Ω with inductive positive.`, 6*n, `XL doubles and XC halves relative to resonance.`, `Xnet = ${8*n} − ${2*n} = ${6*n} Ω.`],
        [`At half the resonant frequency, find the signed net reactance in Ω.`, -6*n, `XL halves and XC doubles.`, `Xnet = ${2*n} − ${8*n} = −${6*n} Ω.`]
      ];
    }],
    [18, "Explain voltage magnification at resonance", "In a series RLC circuit at resonance the resistor takes the full supply phasor. The equal and opposite reactive voltages can individually exceed the source voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `A series RLC circuit at resonance has R = ${n} Ω and XL = XC = ${4*n} Ω. The source is ${2*n} V RMS.`,
        [`Find the voltage magnification factor VL/Vsource.`, 4, `Compare XL with R, since the current is shared.`, `The factor is ${4*n}/${n} = 4.`],
        [`Find the capacitor voltage magnitude in V RMS.`, 8*n, `The source sees only R, so current is 2 A.`, `VC = 2 × ${4*n} = ${8*n} V.`]
      ];
    }],
    [17, "Relate bandwidth and quality factor", "For series resonance the half-power bandwidth Δf and resonant frequency f₀ give Q = f₀/Δf.", variant => {
      const n = 2 + variant % 4;
      return [
        `A series RLC circuit resonates at ${200*n} Hz, and its half-power frequencies are separated by ${20*n} Hz.`,
        [`Find its quality factor.`, 10, `Divide resonant frequency by bandwidth.`, `Q = ${200*n}/${20*n} = 10.`],
        [`At unchanged L and C, the resistance doubles. Find the new bandwidth in Hz.`, 40*n, `The bandwidth of a series RLC circuit is proportional to R for fixed L.`, `It broadens to ${40*n} Hz.`]
      ];
    }],
    [17, "Identify the half-power points from reactance", "At constant source voltage, a series circuit dissipates half its resonant power when the net reactance magnitude equals R.", variant => {
      const n = 2 + variant % 4;
      return [
        `A series RLC circuit with R = ${2*n} Ω is driven by a fixed ${4*n} V RMS source.`,
        [`Find the resonant average power in W.`, 8*n, `At resonance, reactive effects cancel and Z = R.`, `The current is 2 A and P = 2² × ${2*n} = ${8*n} W.`],
        [`Find its average power in W at a frequency where the net reactance magnitude is ${2*n} Ω.`, 4*n, `The impedance grows by √2, so current squared falls by two.`, `The half-power value is ${4*n} W.`]
      ];
    }],
    [18, "Compare parallel resonance with branch current", "For an ideal parallel RLC network, equal inductive and capacitive branch currents cancel at resonance. The source then supplies the resistor branch only.", variant => {
      const n = 2 + variant % 4;
      return [
        `At parallel resonance, a source has RMS voltage ${4*n} V. In parallel it feeds a resistor ${2*n} Ω and ideal L and C branches with equal reactance ${n} Ω.`,
        [`Find the RMS source current in A.`, 2, `The reactive branch currents cancel each other at the source.`, `Only I = ${4*n}/${2*n} = 2 A remains.`],
        [`Find the individual inductor current in A RMS.`, 4, `The full source voltage is across the inductor.`, `IL = ${4*n}/${n} = 4 A.`]
      ];
    }],
    [20, "Correct an inductive load’s power factor", "A parallel capacitor can supply a leading current that offsets the lagging quadrature component of an existing load. The real component remains fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a fixed voltage, an inductive load takes ${4*n} A in phase and ${3*n} A in lagging quadrature. An ideal shunt capacitor provides an equal leading quadrature current.`,
        [`Find the original RMS source current in A.`, 5*n, `Combine the original components at right angles.`, `The 4–3–5 triangle gives ${5*n} A.`],
        [`Find the new RMS source current in A after correction.`, 4*n, `Only the in-phase component remains after reactive cancellation.`, `The new current is ${4*n} A.`]
      ];
    }],
    [24, "Set the timescale of a free LC oscillation", "In an ideal LC oscillator, ω₀ = 1/√(LC) and a fully charged capacitor first reaches zero charge after a quarter-cycle.", variant => {
      const n = 2 + variant % 4;
      return [
        `A lossless LC circuit with inductance 1 H and capacitance ${4*n*n} μF starts with a fully charged capacitor and zero current.`,
        [`Find the natural angular frequency in rad/s.`, 500/n, `Convert capacitance to farads and take the reciprocal square root of LC.`, `ω₀ = 500/${n} rad/s.`],
        [`Find the first zero-charge time as a coefficient of π ms.`, n, `One quarter-period equals π/(2ω₀). Convert to milliseconds.`, `t = ${n}π ms, so the coefficient is ${n}.`]
      ];
    }],
    [25, "Follow energy exchange in an LC circuit", "In an ideal LC circuit starting fully charged, capacitor and inductor energy fractions are cos²(ωt) and sin²(ωt).", variant => {
      const n = 2 + variant % 4;
      return [
        `A lossless LC circuit’s total energy is ${4*n} mJ. Its capacitor starts with all that energy.`,
        [`Find the capacitor energy in mJ when ωt = π/4.`, 2*n, `At π/4 the cosine squared is one half.`, `The capacitor has ${2*n} mJ.`],
        [`Find the inductor energy in mJ when ωt = π/2.`, 4*n, `At π/2 the sine squared is one.`, `All ${4*n} mJ are magnetic.`]
      ];
    }],
    [24, "Distinguish underdamped and critical LC motion", "A series RLC circuit has damped angular frequency squared 1/(LC) − (R/2L)². The oscillation disappears at the critical resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take L = 1 H, C = 1/(${25*n*n}) F and R = ${6*n} Ω for a series circuit allowed to ring freely.`,
        [`Find the damped angular frequency in rad/s.`, 4*n, `The two squared terms are (${5*n})² and (${3*n})².`, `The square root of their difference gives ωd = ${4*n} rad/s.`],
        [`Find the resistance in Ω at the threshold where the oscillation disappears.`, 10*n, `Set the two terms equal, so R/(2L) = 1/√(LC).`, `Rcrit = 2 × 1 × ${5*n} = ${10*n} Ω.`]
      ];
    }]
  ]
};
