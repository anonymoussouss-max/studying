// Original guided problems based on ALLEN’s Current Electricity module.
(window.KgPhysicalCourses ||= {})['p-current-electricity'] = {
  name: 'Current Electricity',
  source: 'ALLEN · Current Electricity',
  lessons: [
    [1, "Read a current as a rate", "One ampere means one coulomb crosses a section each second.", variant => {
      const n = 2 + variant % 4;
      return [
        `A steady current carries ${6*n} C through a wire in 6 s.`,
        [`Find the current in A.`, n, `Divide charge by elapsed time.`, `I = ${6*n}/6 = ${n} A.`],
        [`Find the charge in C that crosses in 9 s at that current.`, 9*n, `Multiply the rate by the time.`, `Q = ${n} × 9 = ${9*n} C.`]
      ];
    }],
    [1, "Track charge with a sign", "Conventional current points opposite to the drift of electrons.", variant => {
      const n = 2 + variant % 4;
      return [
        `Rightward is positive. Electrons with total charge −${4*n} C cross a section moving right over 4 s.`,
        [`Find the signed current in A.`, -n, `Rightward motion of negative charge gives negative current.`, `I = −${4*n}/4 = −${n} A.`],
        [`Find the signed current in A if those electrons instead move left at the same rate.`, n, `Reversing motion reverses the current sign.`, `Leftward negative charge is equivalent to rightward positive charge, giving +${n} A.`]
      ];
    }],
    [6, "Read charge from a current ramp", "The area under an I–t graph gives transferred charge.", variant => {
      const n = 2 + variant % 4;
      return [
        `Current rises in a straight line from 0 to ${3*n} A over 4 s and then stays at ${3*n} A for 2 s.`,
        [`Find the charge in C during the ramp.`, 6*n, `The ramp encloses a triangle.`, `Q = ½ × 4 × ${3*n} = ${6*n} C.`],
        [`Find the total charge in C over the 6 s.`, 12*n, `Add the rectangle for the constant portion.`, `Total charge is ${6*n} + 2 × ${3*n} = ${12*n} C.`]
      ];
    }],
    [3, "Connect microscopic drift to current", "Current magnitude equals carrier density × charge magnitude × cross-sectional area × drift speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a wire, carrier density × elementary charge equals 8 × 10⁹ C/m³. Its area is ${n} mm² and its drift speed is 0.5 mm/s.`,
        [`Find the current in A.`, 4*n, `Convert mm² with 10⁻⁶ and mm/s with 10⁻³.`, `I = (8 × 10⁹) × (${n} × 10⁻⁶) × (0.5 × 10⁻³) = ${4*n} A.`],
        [`Find the drift speed in mm/s in a section with twice the area, given the same current and carrier density.`, 0.25, `Area times drift speed stays fixed.`, `Doubling the area halves the speed to 0.25 mm/s.`]
      ];
    }],
    [4, "Find current density", "For uniform flow perpendicular to a cross-section, J = I/A.", variant => {
      const n = 2 + variant % 4;
      return [
        `A tapered wire carries ${6*n} A steadily. Its narrow and wide cross-sections have areas of ${n} and ${3*n} mm².`,
        [`Find the density at the narrow section in A/mm².`, 6, `Use the narrow area in I/A.`, `J = ${6*n}/${n} = 6 A/mm².`],
        [`Find the density at the wide section in A/mm².`, 2, `The same steady current crosses both sections.`, `J = ${6*n}/${3*n} = 2 A/mm².`]
      ];
    }],
    [5, "Use Ohm’s law at fixed temperature", "For an ohmic resistor, the slope of a voltage-versus-current plot is R.", variant => {
      const n = 2 + variant % 4;
      return [
        `A fixed resistor draws 3 A at ${3*n} V.`,
        [`Find the resistance in Ω.`, n, `Use the voltage divided by the current.`, `R = ${3*n}/3 = ${n} Ω.`],
        [`Find the current in A when the voltage becomes ${5*n} V.`, 5, `Use the same resistance in I = V/R.`, `I = ${5*n}/${n} = 5 A.`]
      ];
    }],
    [7, "Separate geometry from material", "For a uniform wire, R = ρL/A.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire is ${n} m long and has area 2 mm². Its material has resistivity 4 × 10⁻⁶ Ω m.`,
        [`Find the wire’s resistance in Ω.`, 2*n, `Convert area to 2 × 10⁻⁶ m².`, `R = (4 × 10⁻⁶) × ${n}/(2 × 10⁻⁶) = ${2*n} Ω.`],
        [`Find the resistance in Ω of a wire of the same material and length with twice the diameter.`, n/2, `Area is proportional to diameter squared.`, `The area quadruples and resistance becomes ${2*n}/4 = ${n/2} Ω.`]
      ];
    }],
    [7, "Predict temperature changes", "Near a reference temperature, R = R₀(1 + αΔT) when the linear approximation applies.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 20 °C a wire has resistance ${10*n} Ω and coefficient 0.004 per °C.`,
        [`Find its resistance in Ω at 70 °C.`, 12*n, `The temperature rise is 50 °C.`, `R = ${10*n} × 1.20 = ${12*n} Ω.`],
        [`Find the temperature in °C at which its resistance reaches ${14*n} Ω under the same model.`, 120, `Solve 1 + 0.004ΔT = 1.4.`, `The rise is 100 °C, so the temperature is 120 °C.`]
      ];
    }],
    [12, "Stretch a wire without losing material", "At fixed volume and resistivity, resistance is proportional to length squared.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire of resistance ${n} Ω is stretched uniformly to triple its original length. Assume unchanged volume and resistivity.`,
        [`Find the resulting resistance in Ω.`, 9*n, `The new area is one-third as large.`, `R grows by 3 × 3 = 9, to ${9*n} Ω.`],
        [`Find the resistance in Ω of one of three equal pieces cut from the stretched wire.`, 3*n, `Each piece has one-third of the stretched length and the same area.`, `Each piece has resistance ${9*n}/3 = ${3*n} Ω.`]
      ];
    }],
    [9, "Find the series voltage split", "Resistors in series share current, so their voltage drops are proportional to their resistances.", variant => {
      const n = 2 + variant % 4;
      return [
        `Resistors of ${n} Ω and ${2*n} Ω are connected in series to an ideal ${6*n} V battery.`,
        [`Find the total current in A.`, 2, `Add the resistances and use Ohm’s law.`, `I = ${6*n}/${3*n} = 2 A.`],
        [`Find the voltage drop in V across the smaller resistor.`, 2*n, `Use the shared current through the smaller resistance.`, `The drop is 2 × ${n} = ${2*n} V.`]
      ];
    }],
    [9, "Read parallel branches", "Parallel components share the same voltage, and branch currents add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Resistors of ${2*n} Ω and ${3*n} Ω are in parallel across ${6*n} V.`,
        [`Find the current in A in the lower-resistance branch.`, 3, `Divide the common voltage by that branch’s resistance.`, `I = ${6*n}/${2*n} = 3 A.`],
        [`Find the total current in A.`, 5, `Compute the other branch current at the same voltage.`, `The second branch carries 2 A, giving 3 + 2 = 5 A.`]
      ];
    }],
    [10, "Reduce a mixed circuit", "Collapse any parallel block, then combine it in series with the surrounding path.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two ${2*n} Ω resistors sit in parallel. This block is in series with ${3*n} Ω across an ideal ${8*n} V source.`,
        [`Find the equivalent resistance in Ω.`, 4*n, `The two equal branches combine to half their individual resistance.`, `The parallel block is ${n} Ω, and total resistance is ${4*n} Ω.`],
        [`Find the current in A in each parallel branch.`, 1, `The total supply current divides equally.`, `The source supplies 2 A, so each branch carries 1 A.`]
      ];
    }],
    [29, "Recognize a shorted resistor", "An ideal wire joining two nodes makes their potential difference zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} Ω resistor and a ${3*n} Ω resistor originally form a series loop with an ideal ${6*n} V source. An ideal wire joins the ends of the ${2*n} Ω resistor.`,
        [`Find the current in A through the bypassed resistor.`, 0, `Both ends of the resistor are now at the same potential.`, `I = 0/${2*n} = 0 A.`],
        [`Find the current in A supplied by the source after adding the wire.`, 2, `Only the ${3*n} Ω resistor contributes to the loop resistance.`, `I = ${6*n}/${3*n} = 2 A.`]
      ];
    }],
    [11, "Balance a junction", "At steady state, the total current entering a node equals the total current leaving it.", variant => {
      const n = 2 + variant % 4;
      return [
        `Currents of ${2*n} A and ${3*n} A enter a node. One branch carries ${n} A out, and another carries the remaining current out.`,
        [`Find the remaining outgoing current in A.`, 4*n, `Subtract the known outgoing current from the incoming sum.`, `The remaining current is ${5*n} − ${n} = ${4*n} A.`],
        [`Find that outgoing current in A if the ${3*n} A input drops to ${2*n} A and the other known currents stay fixed.`, 3*n, `The remaining output drops by the same amount as the input.`, `It becomes ${4*n} − ${n} = ${3*n} A.`]
      ];
    }],
    [12, "Walk a loop with opposing emfs", "A loop equation adds signed emf rises and subtracts drops in the direction of current.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${7*n} V ideal source drives a series loop with an opposing ${3*n} V ideal source and resistors of ${n} Ω and ${n} Ω.`,
        [`Find the loop current magnitude in A.`, 2, `Subtract the opposing emf before dividing by total resistance.`, `I = (${7*n} − ${3*n})/${2*n} = 2 A.`],
        [`Find the current magnitude in A if the smaller source is reversed to assist the larger one.`, 5, `With both sources assisting, their emfs add.`, `I = (${7*n} + ${3*n})/${2*n} = 5 A.`]
      ];
    }],
    [14, "Distinguish emf from terminal voltage", "A discharging cell has terminal voltage V = E − Ir.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cell of emf ${6*n} V and internal resistance ${n} Ω supplies an external resistor of ${2*n} Ω.`,
        [`Find the current in A.`, 2, `The internal resistance and the external resistor carry the same current.`, `I = ${6*n}/${3*n} = 2 A.`],
        [`Find terminal voltage in V while supplying the load.`, 4*n, `Subtract the internal drop from emf, or use the external drop.`, `V = ${6*n} − 2 × ${n} = ${4*n} V.`]
      ];
    }],
    [14, "Read a terminal voltage while charging", "A charging current enters the cell’s positive terminal, so V = E + Ir.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rechargeable battery has open-circuit emf ${3*n} V and internal resistance ${n} Ω. A regulated charger sets its terminal voltage to ${5*n} V.`,
        [`Find the charging current in A.`, 2, `Subtract emf from terminal voltage and divide by internal resistance.`, `I = (${5*n} − ${3*n})/${n} = 2 A.`],
        [`Find the terminal voltage in V needed for a charging current of 1 A in this model.`, 4*n, `Add the internal drop to emf.`, `V = ${3*n} + 1 × ${n} = ${4*n} V.`]
      ];
    }],
    [15, "Compare cell packs", "Identical aiding cells in series add emfs and internal resistances. Identical cells in parallel keep the single-cell emf and share current.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two identical cells each have emf ${6*n} V and internal resistance ${2*n} Ω. The external load is ${4*n} Ω.`,
        [`Find load current in A with the cells in aiding series.`, 1.5, `Use twice the cell emf and twice the internal resistance.`, `I = ${12*n}/(${4*n} + ${4*n}) = 1.5 A.`],
        [`Find load current in A with the two cells in parallel instead.`, 1.2, `Use the single-cell emf and half its internal resistance.`, `I = ${6*n}/(${n} + ${4*n}) = 1.2 A.`]
      ];
    }],
    [22, "Turn electrical power into heat", "A steady current through a resistor delivers P = I²R and heat Q = Pt.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} Ω resistor carries 2 A for 15 s.`,
        [`Find its power in W.`, 4*n, `Square the current before multiplying by resistance.`, `P = 2² × ${n} = ${4*n} W.`],
        [`Find the energy dissipated in J over 15 s.`, 60*n, `Multiply power by elapsed time.`, `Q = ${4*n} × 15 = ${60*n} J.`]
      ];
    }],
    [23, "Compare power at fixed supply voltage", "At a fixed voltage, total resistive power equals V² divided by equivalent resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two ${2*n} Ω resistors can be wired in series or in parallel across an ideal ${2*n} V source.`,
        [`Find total power in W in series.`, n, `The equivalent resistance in series is ${4*n} Ω.`, `P = (${2*n})²/${4*n} = ${n} W.`],
        [`Find total power in W in parallel.`, 4*n, `The equivalent resistance in parallel is ${n} Ω.`, `P = (${2*n})²/${n} = ${4*n} W, using the same voltage.`]
      ];
    }],
    [28, "Heat a resistor with changing current", "Add I²RΔt separately over intervals of constant current.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} Ω resistor carries 1 A for 4 s, then 3 A for 2 s.`,
        [`Find the heat in J released in the second interval.`, 18*n, `Square 3 A before multiplying by resistance and time.`, `Q₂ = 9 × ${n} × 2 = ${18*n} J.`],
        [`Find the total heat in J.`, 22*n, `The first interval adds 1² × R × 4.`, `Q = ${4*n} + ${18*n} = ${22*n} J.`]
      ];
    }],
    [17, "Protect a galvanometer with a shunt", "The shunt has the same voltage as the galvanometer and carries surplus current.", variant => {
      const n = 2 + variant % 4;
      return [
        `A galvanometer has a ${6*n} Ω coil and reaches full scale at 2 mA. A parallel shunt makes the instrument full scale at 8 mA.`,
        [`Find the shunt current at full scale in mA.`, 6, `Subtract the coil current from the total.`, `The shunt carries 8 − 2 = 6 mA.`],
        [`Find the shunt resistance in Ω.`, 2*n, `Current × resistance must match for the two parallel paths.`, `Rsh = 2 × ${6*n}/6 = ${2*n} Ω.`]
      ];
    }],
    [18, "Build a voltmeter from the coil", "A series resistor limits current at the voltmeter’s full-scale voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `A galvanometer coil has resistance ${100*n} Ω and full-scale current 1 mA. It is to measure up to ${2*n} V.`,
        [`Find the required total instrument resistance in Ω.`, 2000*n, `Convert 1 mA to 0.001 A and divide the full-scale voltage by it.`, `Rtotal = ${2*n}/0.001 = ${2000*n} Ω.`],
        [`Find the resistance in Ω to add in series.`, 1900*n, `The coil contributes part of the total resistance.`, `Rseries = ${2000*n} − ${100*n} = ${1900*n} Ω.`]
      ];
    }],
    [20, "Account for a real voltmeter", "A finite-resistance voltmeter becomes an extra branch across the measured component.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two ${2*n} Ω resistors in series form a divider fed by an ideal ${6*n} V source. A real voltmeter of resistance ${2*n} Ω can be connected across the lower resistor.`,
        [`Find the lower resistor’s voltage in V with the meter disconnected.`, 3*n, `Identical series resistors split the voltage equally.`, `The drop is ${6*n}/2 = ${3*n} V.`],
        [`Find the reading in V when the real meter is connected.`, 2*n, `The loaded lower leg is ${n} Ω because two equal resistances are in parallel.`, `The divider now draws 2 A, giving 2 × ${n} = ${2*n} V across the meter.`]
      ];
    }],
    [18, "Balance a Wheatstone bridge", "At balance, both divider midpoints are at the same potential, so the midpoint link carries zero current.", variant => {
      const n = 2 + variant % 4;
      return [
        `From top to bottom of one branch the resistances are ${n} Ω then ${2*n} Ω. The other branch has ${3*n} Ω then X. Both branches span the same two nodes.`,
        [`Find X in Ω for balance.`, 6*n, `Set the two top-to-bottom resistance ratios equal.`, `${n}/${2*n} = ${3*n}/X, giving X = ${6*n} Ω.`],
        [`Find the voltage in V between the midpoints at balance.`, 0, `Balance means equal midpoint potentials.`, `The midpoint voltage difference is 0 V.`]
      ];
    }],
    [18, "Locate the metre-bridge null", "A uniform wire has resistance proportional to length, so its left/right length ratio equals the gap resistance ratio at balance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A metre bridge has X in its left gap and a known ${3*n} Ω resistor in its right gap. The null point is 40 cm from the left end.`,
        [`Find X in Ω.`, 2*n, `Use X/known = 40/60.`, `X = ${3*n} × 40/60 = ${2*n} Ω.`],
        [`Find the new null position in cm from the left if the gap resistances swap.`, 60, `The left/right ratio becomes its reciprocal.`, `The lengths swap too, so the null is at 60 cm.`]
      ];
    }],
    [21, "Calibrate a potentiometer wire", "At a null, a cell’s voltage equals the drop along the balance length. The drop per unit length is fixed by the primary circuit.", variant => {
      const n = 2 + variant % 4;
      return [
        `A standard cell of emf ${n/2} V balances at 25 cm on a uniform potentiometer wire.`,
        [`Find the potential gradient in V/m.`, 2*n, `Convert 25 cm to 0.25 m before dividing the voltage.`, `The gradient is ${n/2}/0.25 = ${2*n} V/m.`],
        [`Find the emf in V of an unknown cell balancing at 75 cm with the same primary current.`, 1.5*n, `Multiply the gradient by 0.75 m.`, `E = ${2*n} × 0.75 = ${1.5*n} V.`]
      ];
    }],
    [21, "Measure internal resistance by null lengths", "With a fixed potentiometer gradient, the ratio of open-circuit to loaded balance lengths equals E/V.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cell balances at 75 cm open-circuit and at 60 cm when a ${4*n} Ω load is connected across it.`,
        [`Find the ratio E/V.`, 1.25, `The unknown gradient cancels in the ratio.`, `E/V = 75/60 = 1.25.`],
        [`Find the cell’s internal resistance in Ω.`, n, `Use E/V = 1 + r/R for the loaded cell.`, `r = ${4*n} × (1.25 − 1) = ${n} Ω.`]
      ];
    }],
    [22, "Match a load for maximum power", "For a source with fixed emf and positive internal resistance, load power peaks when load resistance equals internal resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A source of emf ${4*n} V has internal resistance ${n} Ω. Its external load can vary.`,
        [`Find the load resistance in Ω that maximizes load power.`, n, `Match the variable load to the internal resistance.`, `The matching load is ${n} Ω.`],
        [`Find the maximum load power in W.`, 4*n, `At the match, total resistance is twice the internal resistance.`, `I = ${4*n}/${2*n} = 2 A, so load power is 2² × ${n} = ${4*n} W.`]
      ];
    }],
    [28, "Combine a cell, a divider, and wasted power", "Reduce the load first. The internal resistor takes the full source current, and parallel branches share the resulting terminal voltage.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${7*n} V cell with internal resistance ${n} Ω powers a parallel pair of ${3*n} Ω and ${6*n} Ω resistors.`,
        [`Find the current in A through the ${6*n} Ω branch.`, 7/9, `The pair is equivalent to ${2*n} Ω, and terminal voltage is the source current times that equivalent resistance.`, `Total current is 7/3 A. Terminal voltage is ${14*n}/3 V, so the branch carries 7/9 A.`],
        [`Find the ratio of total load power to power lost inside the cell.`, 2, `The load equivalent and the internal resistance carry the same total current.`, `Their I²R powers have ratio ${2*n}/${n} = 2.`]
      ];
    }]
  ]
};
