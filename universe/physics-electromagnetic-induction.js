// Original guided problems based on ALLEN’s Electromagnetic Induction module.
(window.KgPhysicalCourses ||= {})['p-electromagnetic-induction'] = {
  name: "Electromagnetic Induction",
  source: "ALLEN · Electromagnetic Induction",
  lessons: [
    [1, "Find flux through a flat loop", "Magnetic flux is the field component along the surface normal times the area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A flat loop has area ${2*n} cm² in a uniform 0.50 T field. Its normal initially points along the field.`,
        [`Find the flux in μWb.`, 100*n, `Convert the area from cm² to m², then multiply by B.`, `Φ = 0.50 × ${2*n} × 10⁻⁴ Wb = ${100*n} μWb.`],
        [`Find the flux in μWb with the normal at 60° to the field.`, 50*n, `The projected area is multiplied by cos 60°.`, `The flux halves to ${50*n} μWb.`]
      ];
    }],
    [1, "Count flux linkage across turns", "Flux linkage is the sum of the signed flux through all turns.", variant => {
      const n = 2 + variant % 4;
      return [
        `Each of ${10*n} identical turns has +6 μWb of flux, with the same positive orientation.`,
        [`Find the initial flux linkage in μWb-turn.`, 60*n, `Multiply each turn’s flux by the turn count.`, `The linkage is ${10*n} × 6 = ${60*n} μWb-turn.`],
        [`Find the signed change in linkage if the normal of every turn is flipped through 180°.`, -120*n, `Subtract the initial positive linkage from the final negative linkage.`, `ΔΛ = −${60*n} − ${60*n} = −${120*n} μWb-turn.`]
      ];
    }],
    [4, "Read an emf from a flux slope", "Average induced emf is the negative change in flux linkage divided by elapsed time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A coil’s signed linkage rises linearly from ${2*n} mWb-turn to ${8*n} mWb-turn over 2 s.`,
        [`Find the signed induced emf in mV during this interval.`, -3*n, `Use the negative of the slope.`, `ε = −(${8*n} − ${2*n})/2 = −${3*n} mV.`],
        [`Find the emf in mV while the linkage subsequently stays at ${8*n} mWb-turn.`, 0, `A constant linkage has zero slope.`, `The emf is 0 mV.`]
      ];
    }],
    [4, "Use Lenz’s law to find the current direction", "The induced current produces flux that opposes the change in external flux.", variant => {
      const n = 2 + variant % 4;
      return [
        `Outward flux through a loop rises at ${n} mWb/s. Take counterclockwise as +1 and clockwise as −1 as viewed from the front.`,
        [`Give the direction code for the induced current.`, -1, `The induced field points inward to oppose the growth of outward flux.`, `An inward field requires a clockwise current, code −1.`],
        [`Give the current direction code if outward flux instead falls at the same rate.`, 1, `The induced field now reinforces outward flux as that flux falls.`, `An outward field requires a counterclockwise current, code +1.`]
      ];
    }],
    [5, "Separate emf from current", "Changing flux induces emf even in an open loop. In a closed circuit with negligible self-inductance, current is emf divided by resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A coil develops induced emf of magnitude ${6*n} mV. A 3 Ω connection can close the otherwise open circuit.`,
        [`Find the current in mA while the circuit is open.`, 0, `An open path cannot sustain a loop current.`, `The current is 0 mA.`],
        [`Find the current magnitude in mA when the 3 Ω connection closes the circuit. Neglect coil resistance.`, 2*n, `Divide the emf in mV by resistance in Ω.`, `I = ${6*n}/3 = ${2*n} mA.`]
      ];
    }],
    [5, "Find the total charge from a flux change", "In a resistive circuit with negligible self-inductance, integrating I = ε/R gives signed charge Q = −ΔΛ/R.", variant => {
      const n = 2 + variant % 4;
      return [
        `A coil’s linkage changes by −${12*n} μWb-turn over 3 ms. The total resistance is 4 Ω.`,
        [`Find the positive charge in μC that passes through the circuit.`, 3*n, `Divide the magnitude of the linkage change by resistance.`, `Q = ${12*n}/4 = ${3*n} μC.`],
        [`Find that charge in μC if the same linkage change takes 6 ms instead.`, 3*n, `A slower change cuts average current but extends the time by the same factor.`, `The same linkage change and resistance give ${3*n} μC.`]
      ];
    }],
    [9, "Find induced electric field inside a changing field region", "On a circular path inside a cylindrical region of uniform changing B, the induced electric field has magnitude r(dB/dt)/2 for a positive field rate.", variant => {
      const n = 2 + variant % 4;
      return [
        `B rises at ${2*n} T/s through a cylindrical region of radius 0.30 m. The induced electric field has circular symmetry.`,
        [`Find the electric field magnitude in V/m at r = 0.10 m.`, n/10, `Only the flux through the observation circle enters Faraday’s law.`, `E = 0.10 × ${2*n}/2 = ${n/10} V/m.`],
        [`Find the electric field magnitude in V/m at r = 0.20 m.`, n/5, `Inside the region, field strength scales with r.`, `Doubling the radius doubles E to ${n/5} V/m.`]
      ];
    }],
    [10, "Find induced electric field outside the changing region", "Outside a cylindrical region of changing B, the enclosed changing flux stays fixed while circulation is spread over a larger circumference.", variant => {
      const n = 2 + variant % 4;
      return [
        `A circular field region of radius 0.20 m has B rising at ${4*n} T/s. Outside the region the magnetic field is zero.`,
        [`Find the induced electric field magnitude in V/m on a circle at r = 0.40 m.`, n/5, `Use 2πrE = πR² × dB/dt with the field-region radius R.`, `E = 0.20² × ${4*n}/(2 × 0.40) = ${n/5} V/m.`],
        [`Find the electric field magnitude in V/m at r = 0.80 m.`, n/10, `The same circulation is spread over twice the perimeter.`, `The field strength halves to ${n/10} V/m.`]
      ];
    }],
    [11, "Explain why a translating closed loop can show zero emf", "A rigid loop translating entirely inside a static uniform field has unchanged flux. Opposite sides’ motional emfs cancel in the loop.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rectangular loop of width ${n} cm and length 5 cm slides without rotating in a static uniform 0.20 T field normal to its plane.`,
        [`Find the flux through the loop in μWb.`, 100*n, `Its area is ${5*n} cm² and the entire area lies in the field.`, `Φ = 0.20 × ${5*n} × 10⁻⁴ Wb = ${100*n} μWb.`],
        [`Find the net emf in mV around the loop during this motion.`, 0, `The flux remains constant.`, `Faraday’s law gives zero net emf.`]
      ];
    }],
    [14, "Find a moving rod’s emf and polarity", "Charges move with the translating rod. Positive charge is pushed along v × B, so that end becomes positive in open circuit.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 0.50 m rod lies along y, moves at ${2*n} m/s along +x, and crosses a uniform 0.40 T field along +z.`,
        [`Find the emf magnitude in V between the rod’s ends.`, 2*n/5, `The rod, motion and field are mutually perpendicular, so use Bℓv.`, `ε = 0.40 × 0.50 × ${2*n} = ${2*n/5} V.`],
        [`Give the positive end’s direction code, with +y coded +1 and −y coded −1.`, -1, `The direction +x × +z is −y.`, `Positive charge accumulates at the −y end, code −1.`]
      ];
    }],
    [12, "Turn a sliding bar into a loaded circuit", "A bar sliding across conducting rails creates emf Bℓv. The load current follows from the total resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 0.20 m bar bridges two ideal rails. It slides perpendicular to its length at ${5*n} m/s in a 0.50 T field normal to the rails. The only resistance is a 2 Ω load.`,
        [`Find the current magnitude in A.`, n/4, `First compute emf, then divide by 2 Ω.`, `The emf is ${n/2} V and I = ${n/4} A.`],
        [`Find the charge magnitude in C passing the load in 4 s.`, n, `Multiply the steady current by time.`, `Q = ${n/4} × 4 = ${n} C.`]
      ];
    }],
    [12, "Match mechanical power to Joule heating", "At fixed bar speed, external work against the magnetic drag supplies the energy dissipated in the resistive circuit.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rail bar of length 0.50 m moves perpendicular to the bar at 4 m/s in a field of 0.50 T normal to the rails. The circuit resistance is ${n} Ω.`,
        [`Find the electrical power dissipated in W.`, 1/n, `The motional emf is 1 V, then use ε²/R.`, `P = 1/${n} W.`],
        [`Find the force in N that maintains the speed against magnetic drag.`, 1/(4*n), `Set external power Fv equal to electrical dissipation.`, `F = (1/${n})/4 = 1/${4*n} N.`]
      ];
    }],
    [16, "Trace a loop passing across a field boundary", "For a rigid loop, flux changes during entry and exit. While fully in uniform field, flux is constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rectangular loop moves at 2 m/s from left to right through a field strip wider than the loop. The loop side parallel to each strip boundary is ${n} cm long, and B is 0.50 T normal to the loop.`,
        [`Find the induced emf magnitude in mV during entry.`, 10*n, `The overlap area grows at speed times the side length parallel to the boundary.`, `ε = 0.50 × 2 × ${n} × 0.01 V = ${10*n} mV.`],
        [`Treat the entry emf as positive. Find the signed emf in mV during exit.`, -10*n, `The overlap area shrinks at the same rate it grew.`, `The emf reverses to −${10*n} mV.`]
      ];
    }],
    [18, "Calculate the emf of a rotating rod", "For a conducting rod rotating from the axis to radius ℓ in a perpendicular field, integrating Bωr across the length gives emf Bωℓ²/2.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rod rotates about one end at ${4*n} rad/s in a 0.50 T field normal to the motion plane. The rod extends 0.50 m from the axis.`,
        [`Find the emf magnitude in V between axis and tip.`, n/4, `Use half the product of B, ω and squared length.`, `ε = 0.50 × ${4*n} × 0.50²/2 = ${n/4} V.`],
        [`Find the emf in V between radii 0.25 m and 0.50 m.`, 3*n/16, `Subtract the emf from the axis to 0.25 m from that to 0.50 m.`, `The difference is 3/4 of ${n/4} V, or ${3*n/16} V.`]
      ];
    }],
    [20, "Connect current to self-flux linkage", "For constant self-inductance L, flux linkage due to the coil’s own current equals LI.", variant => {
      const n = 2 + variant % 4;
      return [
        `A coil with inductance ${2*n} mH carries a steady current of 3 A.`,
        [`Find the flux linkage in mWb-turn.`, 6*n, `Multiplying mH by A gives mWb-turn.`, `Λ = ${2*n} × 3 = ${6*n} mWb-turn.`],
        [`Find the magnitude of induced emf in mV while that current remains steady.`, 0, `Only change in linkage can induce emf.`, `The steady linkage induces 0 mV.`]
      ];
    }],
    [20, "Find the sign of self-induced emf", "For positive current orientation, self-induced emf is −L dI/dt for fixed L.", variant => {
      const n = 2 + variant % 4;
      return [
        `An inductor of ${n} H carries current that rises from 1 A to 5 A in 2 s at a constant rate.`,
        [`Find the signed self-induced emf in V.`, -2*n, `The current slope is +2 A/s.`, `ε = −${n} × 2 = −${2*n} V.`],
        [`Find the signed self-induced emf in V if current instead falls from 5 A to 1 A in 1 s.`, 4*n, `The current slope is now −4 A/s.`, `ε = −${n} × (−4) = +${4*n} V.`]
      ];
    }],
    [20, "Scale a solenoid’s inductance", "For a long linear solenoid, inductance is proportional to permeability times N²A/ℓ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A long solenoid has inductance ${4*n} mH. A redesign doubles its turns and quadruples its length while preserving cross-sectional area and permeability.`,
        [`Find the redesign’s inductance in mH.`, 4*n, `Doubling turns multiplies N² by 4, offsetting the length factor.`, `L stays at ${4*n} mH.`],
        [`Find the inductance in mH if a linear core doubles the permeability of the redesigned solenoid.`, 8*n, `Inductance is directly proportional to permeability in this model.`, `The value doubles to ${8*n} mH.`]
      ];
    }],
    [21, "Induce an emf in a neighboring coil", "The secondary linkage due to the primary is MI₁. For fixed M, the secondary emf magnitude is M times the magnitude of dI₁/dt.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pair of coils has mutual inductance ${3*n} mH. Secondary current is zero. Primary current rises linearly by 4 A in 2 s.`,
        [`Find the induced secondary emf magnitude in mV.`, 6*n, `Multiply 2 A/s by mutual inductance in mH.`, `The emf magnitude is ${3*n} × 2 = ${6*n} mV.`],
        [`Find the secondary linkage change magnitude in mWb-turn.`, 12*n, `Use M times the total primary current change.`, `ΔΛ = ${3*n} × 4 = ${12*n} mWb-turn.`]
      ];
    }],
    [22, "Compare ideal and partial coupling", "Coupled coils satisfy M = k√(L₁L₂), where k ranges from zero to one for magnitudes.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two coils have inductances ${4*n} mH and ${9*n} mH and coupling factor 0.50.`,
        [`Find their mutual inductance in mH.`, 3*n, `The square root of the product is ${6*n} mH.`, `M = 0.50 × ${6*n} = ${3*n} mH.`],
        [`Find the mutual inductance in mH if coupling becomes ideal.`, 6*n, `Ideal coupling has k = 1.`, `M = ${6*n} mH.`]
      ];
    }],
    [22, "Add and oppose the linked fields of inductors", "Series coupling gives Ltotal = L₁ + L₂ + 2M for aiding coils and L₁ + L₂ − 2M when opposing.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two coils have inductances ${5*n} mH and ${3*n} mH, with mutual inductance ${n} mH.`,
        [`Find the total inductance in mH of aiding series coils.`, 10*n, `Add twice the mutual inductance to the uncoupled sum.`, `L = ${8*n} + ${2*n} = ${10*n} mH.`],
        [`Find the total inductance in mH after reversing one coil’s leads.`, 6*n, `The mutual term changes sign, while the individual self-inductances stay positive.`, `L = ${8*n} − ${2*n} = ${6*n} mH.`]
      ];
    }],
    [22, "Combine uncoupled parallel inductors", "With negligible mutual coupling and zero initial currents, parallel ideal inductors combine by reciprocal addition.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two uncoupled ideal inductors of ${3*n} mH and ${6*n} mH start unenergized and connect in parallel to an ideal source.`,
        [`Find the equivalent inductance in mH.`, 2*n, `Invert the sum 1/(3n) + 1/(6n) in mH units.`, `Leq = ${2*n} mH.`],
        [`At a common voltage, give the ratio of the smaller inductor’s current slope to the larger inductor’s current slope.`, 2, `Each slope equals voltage divided by its own inductance.`, `The smaller L gives ${6*n}/${3*n} = 2 times the slope.`]
      ];
    }],
    [24, "Find the energy stored in an inductor", "For a fixed linear inductance, stored magnetic energy is ½LI².", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} H inductor carries 3 A.`,
        [`Find its stored energy in J.`, 9*n, `Square the current before multiplying by half the inductance.`, `U = ½ × ${2*n} × 3² = ${9*n} J.`],
        [`Find the energy in J that leaves the magnetic field if current falls to 1 A.`, 8*n, `Calculate the final stored energy and subtract it from the initial store.`, `The final energy is ${n} J, so ${9*n} − ${n} = ${8*n} J leaves the field.`]
      ];
    }],
    [24, "Scale magnetic energy density", "In air, magnetic energy density is B²/(2μ₀). For uniform field, total stored energy is density times volume.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform field across a volume of 0.25 m³ stores ${n} J of magnetic energy.`,
        [`Find the original energy density in J/m³.`, 4*n, `Divide energy by the occupied volume.`, `u = ${n}/0.25 = ${4*n} J/m³.`],
        [`At twice the original field and half the original volume, find the stored energy in J.`, 2*n, `Doubling B multiplies density by 4. Halving volume then multiplies energy by 1/2.`, `Unew = 4 × ½ × ${n} = ${2*n} J.`]
      ];
    }],
    [25, "Read the peak emf of a generator", "When the coil normal starts along B, flux linkage is NBA cos(ωt) and the emf is NBAω sin(ωt).", variant => {
      const n = 2 + variant % 4;
      return [
        `A generator’s peak linkage is ${4*n} mWb-turn. The coil rotates at 5 rad/s and starts at maximum positive linkage.`,
        [`Find the peak emf in mV.`, 20*n, `Multiply peak linkage by angular speed.`, `The peak emf is ${4*n} × 5 = ${20*n} mV.`],
        [`Find the signed emf in mV when the rotation angle from the start is 30°.`, 10*n, `The instantaneous emf uses the sine of the rotation angle.`, `ε = ${20*n} × sin 30° = ${10*n} mV.`]
      ];
    }],
    [26, "Use the turns ratio of an ideal transformer", "When both windings share the same changing core flux, each has the same emf per turn.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal transformer has ${100*n} primary turns and 50 secondary turns. The secondary voltage is 5 V RMS.`,
        [`Find the primary voltage in V RMS.`, 10*n, `Use the ratio of primary turns to secondary turns.`, `Vp = 5 × ${100*n}/50 = ${10*n} V.`],
        [`Find the secondary voltage in V RMS if secondary turns are doubled with primary voltage fixed.`, 10, `At fixed primary voltage the secondary voltage scales with its turns.`, `It becomes 10 V RMS.`]
      ];
    }],
    [27, "Track ideal transformer current through a load", "With a purely resistive load, ideal input power equals output power, and the current ratio inverts the voltage ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal transformer has primary voltage ${20*n} V RMS and secondary voltage ${5*n} V RMS. The secondary supplies a 5 Ω load.`,
        [`Find the secondary current in A RMS.`, n, `Use the secondary voltage and the resistive load.`, `Is = ${5*n}/5 = ${n} A.`],
        [`Find the primary current in A RMS.`, n/4, `The primary voltage is four times as high, so input current is one quarter of output current.`, `Ip = ${n/4} A RMS.`]
      ];
    }],
    [29, "Estimate transformer loss from eddy currents", "Time-varying flux drives circulating eddy currents in conducting cores. Insulated laminations break up the larger paths and reduce this heating.", variant => {
      const n = 2 + variant % 4;
      return [
        `A transformer’s input power is ${25*n} W. Its eddy-current loss is ${4*n} W and all remaining losses total ${n} W.`,
        [`Find the initial efficiency as a percentage.`, 80, `Subtract all losses and divide output by input.`, `Output is ${20*n} W, for 80% efficiency.`],
        [`Find the efficiency as a percentage if only eddy-current loss is halved at the same input power.`, 88, `Total loss becomes ${2*n} + ${n} W.`, `The output is ${22*n} W out of ${25*n} W, giving 88%.`]
      ];
    }],
    [30, "Read the initial and final behaviour in a series RL circuit", "Inductor current is continuous. After connecting a DC source, the initial slope is E/L and the steady current is E/R.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${3*n} V source connects to a 3 Ω resistor and a ${n} H ideal inductor in series. The initial current is zero.`,
        [`Find the initial current slope in A/s.`, 3, `At zero current there is initially no resistor drop.`, `dI/dt = ${3*n}/${n} = 3 A/s.`],
        [`Find the long-time current in A.`, n, `The inductor voltage tends to zero once the current becomes steady.`, `Isteady = ${3*n}/3 = ${n} A.`]
      ];
    }],
    [30, "Find the RL rise timescale", "In a series RL circuit, τ = L/R. Starting from zero, the current has reached about 63.2% of its final value at one time constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 20 Ω resistor and a ${2*n} H inductor in series connect to a ${10*n} V DC source with zero initial current.`,
        [`Find the time constant in s.`, n/10, `Divide inductance by the series resistance.`, `τ = ${2*n}/20 = ${n/10} s.`],
        [`Find the current in mA after one time constant. Use 0.632 for the fraction of the final current.`, 316*n, `Find the final current from E/R and take 63.2% of it.`, `The final current is ${500*n} mA, so I(τ) ≈ 0.632 × ${500*n} = ${316*n} mA.`]
      ];
    }],
    [31, "Track the current decay and remaining field energy", "With the source removed and a closed RL path maintained, current decays exponentially. Every half-life cuts the stored energy to a quarter of its prior value.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 2 H inductor starts with ${4*n} A and discharges through a resistor without another source. The current has a half-life of 0.20 s.`,
        [`Find the current in A at 0.40 s.`, n, `Two half-lives leave one quarter of the starting current.`, `I = ${4*n}/4 = ${n} A.`],
        [`Find the energy in J dissipated by that time.`, 15*n*n, `Compare initial and final values of ½LI².`, `The fall is (${4*n})² − (${n})² = ${15*n*n} J.`]
      ];
    }]
  ]
};
