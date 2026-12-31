// Original guided problems based on ALLEN’s Capacitance module.
(window.KgPhysicalCourses ||= {})['p-capacitors'] = {
  name: 'Capacitors',
  source: 'ALLEN · Capacitance',
  lessons: [
    [1, "Start with charge per volt", "Capacitance C tells how much charge magnitude Q is stored per volt of potential difference, with Q = CV.", variant => {
      const n = 2 + variant % 4;
      return [
        `A capacitor of capacitance ${n} μF is connected to a 6 V source.`,
        [`Find the magnitude of charge on either plate in μC.`, 6*n, `Multiply the capacitance in μF by the voltage.`, `Q = ${n} × 6 = ${6*n} μC.`],
        [`Find the new plate charge magnitude in μC if only the voltage doubles.`, 12*n, `At fixed capacitance, charge and voltage scale together.`, `Q becomes ${12*n} μC.`]
      ];
    }],
    [1, "Recover capacitance from a measurement", "For a linear capacitor, the ratio Q/V depends on the geometry and dielectric.", variant => {
      const n = 2 + variant % 4;
      return [
        `A capacitor has plate charges ±${12*n} nC at 4 V.`,
        [`Find its capacitance in nF.`, 3*n, `Divide the positive plate’s charge magnitude by the voltage.`, `C = ${12*n}/4 = ${3*n} nF.`],
        [`Find the voltage in V if its charge magnitude instead becomes ${6*n} nC.`, 2, `Use the same capacitor’s C in V = Q/C.`, `V = ${6*n}/${3*n} = 2 V.`]
      ];
    }],
    [4, "Compare parallel-plate geometries", "An ideal parallel-plate capacitor has C = εA/d. Overlap area increases capacitance and separation reduces it.", variant => {
      const n = 2 + variant % 4;
      return [
        `An air capacitor has capacitance ${4*n} pF. It is rebuilt with twice the overlap area and four times the original gap.`,
        [`Find its new capacitance in pF.`, 2*n, `Multiply the original capacitance by the area ratio and divide by the gap ratio.`, `Cnew = ${4*n} × 2/4 = ${2*n} pF.`],
        [`Find the charge magnitude in pC at 3 V after rebuilding.`, 6*n, `Multiply the new capacitance by voltage.`, `Q = ${2*n} × 3 = ${6*n} pC.`]
      ];
    }],
    [4, "Connect plate field with voltage", "In an ideal uniform gap, E = V/d.", variant => {
      const n = 2 + variant % 4;
      return [
        `A capacitor has gap ${n} mm and applied voltage ${6*n} V. Ignore edge effects.`,
        [`Find the field magnitude in kV/m.`, 6, `A volt per millimetre equals a kilovolt per metre.`, `E = ${6*n}/${n} = 6 kV/m.`],
        [`Find the new voltage in V if gap is halved and the same field is maintained.`, 3*n, `With fixed field, voltage scales with the gap.`, `V = ${6*n}/2 = ${3*n} V.`]
      ];
    }],
    [2, "Find stored electric energy", "The charging voltage rises from zero to its final value. Stored energy is ½QV = ½CV².", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} μF capacitor reaches 3 V from an initially uncharged state.`,
        [`Find final plate charge in μC.`, 6*n, `Use Q = CV.`, `Q = ${2*n} × 3 = ${6*n} μC.`],
        [`Find stored energy in μJ.`, 9*n, `Multiply half the final charge by final voltage.`, `U = ½ × ${6*n} × 3 = ${9*n} μJ.`]
      ];
    }],
    [2, "Account for energy during resistor charging", "For charging an initially empty capacitor from an ideal constant-voltage battery through a resistor, the battery delivers QV. Half is stored and half dissipated.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} μF capacitor charges fully to 4 V from empty through a resistor and ideal battery.`,
        [`Find the energy delivered by the battery in μJ.`, 32*n, `Multiply the transferred charge CV by the battery voltage.`, `Work = ${2*n} × 4² = ${32*n} μJ.`],
        [`Find heat released in the resistor in μJ.`, 16*n, `Subtract the final stored energy ½CV² from the battery’s work.`, `The resistor releases ${16*n} μJ.`]
      ];
    }],
    [7, "Put capacitors in parallel", "Parallel branches share voltage. Their charge magnitudes on the same-polarity side add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Capacitors ${n} μF and ${3*n} μF are placed in parallel across a 4 V source.`,
        [`Find their equivalent capacitance in μF.`, 4*n, `Add the two capacitances directly.`, `Ceq = ${n} + ${3*n} = ${4*n} μF.`],
        [`Find charge on the larger capacitor in μC.`, 12*n, `It sees the full 4 V across its terminals.`, `Qlarge = ${3*n} × 4 = ${12*n} μC.`]
      ];
    }],
    [7, "Put capacitors in series", "With an initially neutral floating junction, series capacitor charges have equal magnitude and voltage drops add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Capacitors ${2*n} μF and ${6*n} μF start uncharged and are joined in series across 8 V.`,
        [`Find equivalent capacitance in μF.`, 1.5*n, `The reciprocal of equivalent capacitance is the sum of the reciprocals.`, `Ceq = (${2*n} × ${6*n})/${8*n} = ${3*n}/2 μF.`],
        [`Find the voltage magnitude across the smaller capacitor in V.`, 6, `Calculate the shared charge ${12*n} μC, then divide by the smaller capacitance.`, `Vsmall = ${12*n}/${2*n} = 6 V.`]
      ];
    }],
    [7, "Compare series voltage division", "A fixed series charge puts the larger voltage across the smaller capacitance.", variant => {
      const n = 2 + variant % 4;
      return [
        `Three initially uncharged capacitors of ${n}, ${2*n} and ${2*n} μF are in series across 10 V.`,
        [`Find the charge magnitude on each in μC.`, 5*n, `Add reciprocal capacitances to get equivalent capacitance ${n}/2 μF.`, `Each stores Q = 10 × ${n}/2 = ${5*n} μC.`],
        [`Find the voltage across either larger capacitor in V.`, 2.5, `Use its charge divided by its capacitance.`, `V = ${5*n}/${2*n} = 2.5 V.`]
      ];
    }],
    [23, "Reduce a mixed network", "Find each same-node parallel combination and then solve for its series connection.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${4*n} μF capacitor is in series with a parallel pair of two ${2*n} μF capacitors. The network is initially uncharged and connected across 6 V.`,
        [`Find total equivalent capacitance in μF.`, 2*n, `The pair acts as ${4*n} μF. Put two equal effective capacitances in series.`, `The result is ${2*n} μF.`],
        [`Find charge on one capacitor of the parallel pair in μC.`, 6*n, `Each series section gets half the total voltage.`, `Each parallel member gets 3 V and Q = ${2*n} × 3 = ${6*n} μC.`]
      ];
    }],
    [17, "Recognise a balanced capacitor bridge", "A bridge capacitor between equal-potential nodes holds zero charge. Symmetric branches determine those node potentials.", variant => {
      const n = 2 + variant % 4;
      return [
        `Between 8 V and 0 V are two identical branches. Each has two ${n} μF capacitors in series. An uncharged bridge capacitor connects the two initially neutral midpoint nodes.`,
        [`Find the voltage across the bridge capacitor in V.`, 0, `By symmetry both midpoint nodes are at the same potential, 4 V.`, `The voltage across the bridge is 0 V.`],
        [`Find the equivalent terminal capacitance in μF.`, n, `Each branch gives half of ${n} μF, and the two branches are parallel.`, `Together they give ${n} μF.`]
      ];
    }],
    [8, "Check a series voltage rating", "In series the shared charge cannot exceed any capacitor’s individual CV rating.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} μF capacitor rated 6 V and a ${2*n} μF capacitor rated 4 V start uncharged and are connected in series.`,
        [`Find the largest safe charge magnitude on each in μC.`, 6*n, `Compare rated charges ${6*n} and ${8*n} μC. The smaller limit governs.`, `The common charge cannot exceed ${6*n} μC.`],
        [`Find the largest safe total applied voltage in V in this ideal model.`, 9, `At the limit the drops are 6 V and ${6*n}/${2*n} = 3 V.`, `The total limit is 9 V.`]
      ];
    }],
    [9, "Fill the gap with a dielectric at fixed voltage", "A complete dielectric fill multiplies C by its relative permittivity. A connected battery keeps V fixed and supplies more charge.", variant => {
      const n = 2 + variant % 4;
      return [
        `An air capacitor of ${n} μF remains connected to a 4 V battery while a dielectric of relative permittivity 3 fills its gap.`,
        [`Find the final capacitance in μF.`, 3*n, `Multiply the air value by 3.`, `The new capacitance is ${3*n} μF.`],
        [`Find the extra free charge supplied by the battery in μC.`, 8*n, `Subtract the old charge at 4 V from the new charge at 4 V.`, `ΔQ = ${12*n} − ${4*n} = ${8*n} μC.`]
      ];
    }],
    [9, "Fill the gap with a dielectric at fixed charge", "After disconnection, charge stays fixed. Increasing capacitance reduces both voltage and energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} μF capacitor is charged to 8 V and disconnected. A dielectric of relative permittivity 4 completely fills the gap.`,
        [`Find the final voltage in V.`, 2, `The capacitance quadruples at fixed charge.`, `V becomes 8/4 = 2 V.`],
        [`Find the final stored energy in μJ.`, 16*n, `Use the unchanged charge ${16*n} μC in ½QV with the new voltage.`, `U = ½ × ${16*n} × 2 = ${16*n} μJ.`]
      ];
    }],
    [10, "Stack dielectric layers along the field", "Equal-area layers stacked along the gap act as a series combination. Contributions to effective gap are thickness divided by relative permittivity.", variant => {
      const n = 2 + variant % 4;
      return [
        `The air capacitance of a parallel-plate capacitor is ${3*n} pF. Half its gap thickness is replaced by a dielectric of relative permittivity 2 that covers the full area.`,
        [`Find effective gap divided by its original gap.`, 0.75, `One half stays air. The dielectric half contributes half its physical thickness.`, `The effective fraction is 1/2 + 1/4 = 3/4.`],
        [`Find the new capacitance in pF.`, 4*n, `Divide the original capacitance by the effective gap fraction.`, `C = ${3*n}/(3/4) = ${4*n} pF.`]
      ];
    }],
    [11, "Put dielectrics side by side across the area", "Side-by-side regions with the same gap act in parallel because they share voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `An air capacitor of ${2*n} pF is modified so that half the area has a full-gap dielectric of relative permittivity 5. The other half stays air.`,
        [`Find the capacitance contributed by the dielectric region in pF.`, 5*n, `Half the area would have ${n} pF with air. Multiply that region by 5.`, `The filled region contributes ${5*n} pF.`],
        [`Find the total capacitance in pF.`, 6*n, `Add the unfilled half’s capacitance of ${n} pF.`, `The total is ${6*n} pF.`]
      ];
    }],
    [10, "Insert a floating metal slab", "The electric field vanishes within the metal. A floating slab of thickness t reduces the total field-bearing gap to d − t.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal air capacitor of capacitance ${n} pF gets a metal slab covering the full plate area. The slab fills half the gap thickness and touches neither plate.`,
        [`Find the effective field-bearing gap as a fraction of the original.`, 0.5, `Only the combined air spaces contribute to the voltage drop.`, `Half the original thickness is still air.`],
        [`Find the new capacitance in pF.`, 2*n, `The effective gap halves with unchanged plate area.`, `C doubles to ${2*n} pF.`]
      ];
    }],
    [4, "Separate plates after disconnecting", "At fixed charge, C falls as plate spacing grows. Voltage and energy then rise as 1/C.", variant => {
      const n = 2 + variant % 4;
      return [
        `An isolated charged parallel-plate capacitor starts at voltage ${4*n} V and stored energy ${8*n} μJ. Its plate spacing doubles with charge fixed.`,
        [`Find the new voltage in V.`, 8*n, `The doubled gap halves capacitance, so V = Q/C doubles.`, `The new voltage is ${8*n} V.`],
        [`Find the increase in stored energy in μJ.`, 8*n, `At fixed Q, stored energy Q²/(2C) doubles.`, `The increase equals the initial energy ${8*n} μJ.`]
      ];
    }],
    [5, "Find the attraction between ideal plates", "To find the force on a plate, use the field of the opposite plate, half the total gap field.", variant => {
      const n = 2 + variant % 4;
      return [
        `Parallel plates carry charge magnitudes ${4*n} μC. Their total gap field is 6 kV/m. Neglect fringing.`,
        [`Find the opposite plate’s field at one plate in kV/m.`, 3, `In the ideal symmetric setup, each plate supplies half of the gap field.`, `The other plate’s field is 3 kV/m.`],
        [`Find the attraction magnitude in mN.`, 12*n, `Multiply plate charge by the opposite plate’s field. A μC times a kV/m is a mN.`, `Force = ${4*n} × 3 = ${12*n} mN.`]
      ];
    }],
    [13, "Find the safe voltage from dielectric strength", "Avoid dielectric breakdown by keeping the field below the strength. In the ideal gap, the limiting voltage is Emaxd.", variant => {
      const n = 2 + variant % 4;
      return [
        `A capacitor is completely filled by a dielectric with strength 2 kV/mm. Its gap is ${n} mm and its capacitance is 3 nF.`,
        [`Find the limiting voltage in kV.`, 2*n, `Multiply the maximum field by the gap.`, `Vmax = 2 × ${n} = ${2*n} kV.`],
        [`Find the corresponding plate charge magnitude in μC.`, 6*n, `Multiplying nF by kV gives μC.`, `Qmax = 3 × ${2*n} = ${6*n} μC.`]
      ];
    }],
    [1, "Use the capacitance of an isolated sphere", "An isolated conducting sphere in the same medium has C proportional to its radius.", variant => {
      const n = 2 + variant % 4;
      return [
        `An isolated sphere of radius R has capacitance ${n} pF. Compare a second isolated sphere with radius 3R in the same medium.`,
        [`Find the second sphere’s capacitance in pF.`, 3*n, `Multiply the original capacitance by the radius ratio.`, `C₂ = ${3*n} pF.`],
        [`Find its potential in V if it holds +${12*n} pC relative to infinity.`, 4, `Use V = Q/C with pC and pF.`, `V₂ = ${12*n}/${3*n} = 4 V.`]
      ];
    }],
    [5, "Compare a spherical capacitor with an isolated sphere", "For concentric radii a and b, C = 4πεab/(b − a). The isolated inner sphere alone has C₀ = 4πεa.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spherical capacitor has inner radius a and grounded outer radius 2a. The isolated inner sphere in the same medium would have capacitance ${n} pF.`,
        [`Find the spherical capacitor’s capacitance divided by that of the isolated inner sphere.`, 2, `The ratio is b/(b − a).`, `At b = 2a the ratio is 2.`],
        [`Find the plate charge magnitude in pC at 5 V.`, 10*n, `The assembled capacitor has capacitance ${2*n} pF.`, `Q = ${2*n} × 5 = ${10*n} pC.`]
      ];
    }],
    [6, "Use the logarithm for a coaxial capacitor", "Ignoring end effects, coaxial capacitance is proportional to length and inversely proportional to ln(b/a).", variant => {
      const n = 2 + variant % 4;
      return [
        `A coaxial capacitor with radius ratio b/a = 2 has capacitance ${4*n} pF. Its length and dielectric remain fixed.`,
        [`Find the capacitance in pF if b/a becomes 4.`, 2*n, `Because ln 4 = 2 ln 2, the denominator doubles.`, `The capacitance halves to ${2*n} pF.`],
        [`Find capacitance in pF if the modified capacitor’s length is then tripled.`, 6*n, `Capacitance grows linearly with length at fixed radius ratio.`, `The further change gives 3 × ${2*n} = ${6*n} pF.`]
      ];
    }],
    [3, "Share charge between charged and empty capacitors", "With no battery, the total charge on the joined same-polarity nodes is conserved. The parallel combination has one common voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} μF capacitor at 12 V is connected positive-to-positive and negative-to-negative to an empty ${2*n} μF capacitor.`,
        [`Find their final common voltage in V.`, 4, `Divide initial charge ${12*n} μC by combined capacitance ${3*n} μF.`, `Vfinal = 4 V.`],
        [`Find the charge deposited on the initially empty capacitor in μC.`, 8*n, `Use its own capacitance times the common voltage.`, `Its final charge magnitude is ${2*n} × 4 = ${8*n} μC.`]
      ];
    }],
    [3, "Track energy in charge sharing", "Charge is conserved on isolated joined nodes. Stored electric energy may decrease as charge moves through the connection.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} μF capacitor at 8 V is joined in ordinary parallel to an identical, initially empty capacitor. Allow a resistive connection to settle.`,
        [`Find the final total stored energy in μJ.`, 16*n, `The voltage halves to 4 V and the total capacitance doubles.`, `Ufinal = ½ × ${2*n} × 4² = ${16*n} μJ.`],
        [`Find the energy dissipated in μJ.`, 16*n, `Subtract the final energy from initial ½C × 8².`, `The loss is ${32*n} − ${16*n} = ${16*n} μJ.`]
      ];
    }],
    [14, "Find the RC time constant", "In a single series RC charging circuit, τ = RC. MΩ times μF gives seconds.", variant => {
      const n = 2 + variant % 4;
      return [
        `An empty ${2*n} μF capacitor charges from a 6 V battery through a 3 MΩ resistor.`,
        [`Find the time constant in s.`, 6*n, `Multiply the resistance and capacitance, cancelling the unit prefixes.`, `τ = 3 × ${2*n} = ${6*n} s.`],
        [`Find the initial current in μA.`, 2, `The capacitor initially has zero voltage, so the full battery voltage is across the resistor.`, `I₀ = 6/3 = 2 μA.`]
      ];
    }],
    [14, "Use the charging curve", "An initially empty capacitor charges as Vc = Vbattery(1 − e⁻ᵗ⁄τ). The current decays with the complementary factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `A battery of voltage ${4*n} V charges an empty series RC capacitor. Consider t = τ ln 2.`,
        [`Find the capacitor voltage in V at that time.`, 2*n, `The exponential factor is one half.`, `Vc = ${4*n}(1 − 1/2) = ${2*n} V.`],
        [`Find the current relative to its initial value.`, 0.5, `The resistor has the remaining half of the battery voltage.`, `I/I₀ = 1/2.`]
      ];
    }],
    [14, "Use the discharge curve", "When a charged capacitor discharges into a resistor, voltage and charge decay as e⁻ᵗ⁄τ, while stored energy decays with the square of that factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `A charged capacitor starts at ${12*n} V and discharges through a resistor. Consider t = τ ln 3.`,
        [`Find the capacitor voltage in V then.`, 4*n, `The voltage factor is e⁻ˡⁿ³ = 1/3.`, `V = ${12*n}/3 = ${4*n} V.`],
        [`Find the fraction of its initial stored energy remaining.`, 1/9, `Energy at fixed C is proportional to voltage squared.`, `U/U₀ = (1/3)² = 1/9.`]
      ];
    }],
    [15, "Find when a charging capacitor overtakes the resistor drop", "In a series RC circuit, the two instantaneous voltage drops sum to the constant battery voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `An empty capacitor charges toward ${8*n} V. Consider the instant when the capacitor voltage is three times the resistor’s drop.`,
        [`Find the resistor’s voltage drop in V at that instant.`, 2*n, `Write Vc = 3Vr and Vc + Vr = Vbattery.`, `Vr = ${8*n}/4 = ${2*n} V.`],
        [`Give the time at that instant divided by τ ln 2.`, 2, `Vr/Vbattery = 1/4 = e⁻ᵗ⁄τ. Then t = τ ln 4.`, `t/(τ ln 2) = ln 4/ln 2 = 2.`]
      ];
    }],
    [4, "Track energy released at a discharge threshold", "A resistor receives the capacitor’s drop in stored energy during discharge when there is no source.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} μF capacitor initially at 10 V discharges through a resistor until the voltage reaches 6 V.`,
        [`Find the stored energy remaining in μJ.`, 36*n, `Use ½CV² at the later voltage.`, `Ufinal = ½ × ${2*n} × 6² = ${36*n} μJ.`],
        [`Find heat dissipated so far in μJ.`, 64*n, `Initial stored energy was ${100*n} μJ.`, `Heat = ${100*n} − ${36*n} = ${64*n} μJ.`]
      ];
    }]
  ]
};
