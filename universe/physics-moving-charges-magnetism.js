// Original guided problems based on ALLEN’s Magnetic Effect of Current module.
(window.KgPhysicalCourses ||= {})['p-moving-charges-magnetism'] = {
  name: 'Moving Charges & Magnetism',
  source: 'ALLEN · Magnetic Effect of Current',
  lessons: [
    [2, "Find the direction around a wire", "Point your right thumb along conventional current. Your fingers curl in the direction of the magnetic field.", variant => {
      const n = 2 + variant % 4;
      return [
        `A long wire points out of the page and carries ${n} A. Take counterclockwise as +1 and clockwise as −1.`,
        [`Give the field’s circulation code.`, 1, `Point your thumb toward yourself.`, `Your fingers curl counterclockwise, giving +1.`],
        [`Give the circulation code if the current reverses.`, -1, `Reverse the direction of your thumb.`, `The field now curls clockwise, giving −1.`]
      ];
    }],
    [3, "Scale the field of a straight wire", "For a very long straight wire, magnetic field strength is proportional to current divided by distance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A long straight wire produces ${4*n} μT at 3 cm.`,
        [`Find the field magnitude in μT at 6 cm.`, 2*n, `Doubling distance halves the field.`, `B becomes ${4*n}/2 = ${2*n} μT.`],
        [`Find the distance in cm where the field is ${n} μT with the original current.`, 12, `A field four times weaker requires four times the distance.`, `The distance is 4 × 3 = 12 cm.`]
      ];
    }],
    [3, "Calculate a wire’s field in SI units", "For a long wire in air, B in μT equals 0.2I/r when r is in metres and I in amperes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A straight wire carries ${3*n} A. The observation point is 0.15 m away.`,
        [`Find the magnetic field strength in μT.`, 4*n, `Use metres for the perpendicular distance.`, `B = 0.2 × ${3*n}/0.15 = ${4*n} μT.`],
        [`Find the current in A that would restore the same field at 0.25 m.`, 5*n, `Keeping I/r fixed preserves B.`, `I = ${3*n} × 0.25/0.15 = ${5*n} A.`]
      ];
    }],
    [4, "Compare finite and semi-infinite wires", "In the finite-wire formula, each endpoint contributes the sine of its angle measured from the perpendicular foot when the foot is between the ends.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a specified distance and current an infinite wire gives ${8*n} μT. Keep the distance and current fixed.`,
        [`Find the field in μT if the wire instead starts at the perpendicular foot and extends indefinitely in one direction.`, 4*n, `The sine sum changes from 2 to 1.`, `Only one half contributes, so B = ${4*n} μT.`],
        [`Find the field in μT for a finite segment with both endpoints at 30° on opposite sides of the perpendicular foot.`, 4*n, `Add sin 30° twice and compare with 2 for the infinite wire.`, `The sine sum is again 1, so B = ${4*n} μT.`]
      ];
    }],
    [10, "Find the cancellation point between wires", "Between parallel wires carrying current in the same direction, the two fields oppose each other.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two very long parallel wires are ${3*n} cm apart. Wire A carries 2 A and wire B carries 4 A in the same direction.`,
        [`Find the distance in cm from A to the zero-field point on the line segment joining the wires.`, n, `Equate 2/rA and 4/rB with rA + rB equal to the separation.`, `The distances are in the ratio 1:2, so rA = ${n} cm.`],
        [`Find the new distance in cm from A if both currents become 4 A.`, 1.5*n, `Equal magnitudes require equal distances.`, `The cancellation point is halfway across, at ${1.5*n} cm.`]
      ];
    }],
    [10, "Add two perpendicular contributions", "Magnetic fields are vectors. Perpendicular components add by the Pythagorean rule.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a point, one wire gives ${3*n} μT toward +x and another gives ${4*n} μT toward +y.`,
        [`Find the net field strength in μT.`, 5*n, `Square each component before adding.`, `The 3:4:5 triangle gives ${5*n} μT.`],
        [`Find the signed y component in μT if the current in the second wire reverses.`, -4*n, `Reversing a source current reverses its field contribution.`, `The x component is unchanged and the y component becomes −${4*n} μT.`]
      ];
    }],
    [6, "Use the angle of a circular arc", "At a circular arc’s centre, its field at fixed current and radius is proportional to its angle. Radial leads contribute zero there.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire carrying a fixed current would create ${12*n} μT at the centre of a full circle of radius R. Consider arcs of that same radius with radial leads.`,
        [`Find the field strength in μT for a 90° arc.`, 3*n, `Ninety degrees is one quarter of a turn.`, `The field is ${12*n}/4 = ${3*n} μT.`],
        [`Find the magnitude in μT for a 240° arc with the same current.`, 8*n, `Use the fraction 240/360.`, `B = ${12*n} × 2/3 = ${8*n} μT.`]
      ];
    }],
    [5, "Scale the field at a coil’s centre", "The field magnitude at a circular coil’s centre is B = μ₀NI/(2R) for N coincident turns.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 10-turn coil gives ${12*n} μT at its centre. Compare coils operating with the same current.`,
        [`Find the centre field in μT for 30 turns at twice the original radius.`, 18*n, `Multiply by the turns ratio and divide by the radius ratio.`, `B = ${12*n} × 3/2 = ${18*n} μT.`],
        [`Find the field in μT if this second coil’s current is also halved.`, 9*n, `The field scales directly with current.`, `The new field is ${18*n}/2 = ${9*n} μT.`]
      ];
    }],
    [5, "Move along a loop’s axis", "On a circular loop’s axis, B(x)/B(0) = [R²/(R² + x²)] raised to the power 3/2.", variant => {
      const n = 2 + variant % 4;
      return [
        `A circular loop of radius 3 cm produces ${125*n} μT at its centre.`,
        [`Find the on-axis field strength in μT at x = 4 cm.`, 27*n, `Use the 3–4–5 triangle to find the geometric ratio.`, `B = ${125*n} × (3/5)³ = ${27*n} μT.`],
        [`Find the field strength in μT at x = −4 cm.`, 27*n, `Only x² appears in the strength formula.`, `Both positions give ${27*n} μT.`]
      ];
    }],
    [10, "Count signed enclosed current", "Ampère’s law gives the circulation of B as μ₀ times the signed current threading a closed path.", variant => {
      const n = 2 + variant % 4;
      return [
        `A loop is traversed counterclockwise as seen on the page. It encloses ${4*n} A out of the page and ${n} A into the page. A ${2*n} A wire lies outside.`,
        [`Find the signed enclosed current in A.`, 3*n, `The right-hand normal for counterclockwise traversal points toward you.`, `The enclosed sum is ${4*n} − ${n} = ${3*n} A.`],
        [`Find the new signed enclosed current in A if the outside wire is moved inside carrying its current into the page.`, n, `Subtract the newly enclosed inward current.`, `The total becomes ${3*n} − ${2*n} = ${n} A.`]
      ];
    }],
    [11, "Compare field inside and outside a solid wire", "Uniform current density in a cylindrical wire gives B proportional to r inside and inversely proportional to r outside.", variant => {
      const n = 2 + variant % 4;
      return [
        `A very long solid cylindrical wire has surface field ${12*n} μT at radius R.`,
        [`Find the field strength in μT at r = R/3.`, 4*n, `Enclosed current scales as r² and the path length scales as r.`, `Inside, B = ${12*n} × 1/3 = ${4*n} μT.`],
        [`Find the field strength in μT at r = 2R.`, 6*n, `Outside, the full enclosed current remains fixed.`, `The larger path gives B = ${12*n}/2 = ${6*n} μT.`]
      ];
    }],
    [11, "Read a coaxial cable field in regions", "For concentric conductors, the circulating field is determined by the algebraic enclosed current.", variant => {
      const n = 2 + variant % 4;
      return [
        `An inner very long wire carries ${2*n} A. A concentric thin outer shell carries an equal return current. Both are axially symmetric.`,
        [`Find the field strength in μT at r = 0.20 m between the conductors.`, 2*n, `Only the inner current is enclosed at that point.`, `B = 0.2 × ${2*n}/0.20 = ${2*n} μT.`],
        [`Find the field strength in μT at any radius outside the shell.`, 0, `Enclose both equal and opposite currents.`, `Their signed sum is zero, so symmetry gives B = 0.`]
      ];
    }],
    [13, "Use turns per metre in a solenoid", "Deep inside a long air-core solenoid, B = μ₀(N/L)I.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solenoid of length 0.50 m has ${500*n} turns and carries 1 A. Give field answers as multiples of π μT.`,
        [`Find the coefficient multiplying π μT near its midpoint.`, 400*n, `Divide the turns by 0.50 and multiply by 4π × 10⁻⁷ T m/A.`, `B = ${400*n}π μT.`],
        [`Find the coefficient multiplying π μT at the centre of an open end in the long-solenoid approximation.`, 200*n, `At the axial opening the long-solenoid result is half the deep-interior value.`, `Bend = ${200*n}π μT.`]
      ];
    }],
    [14, "Subtract opposing solenoid windings", "Opposite winding senses produce opposing axial fields when the same current flows through them.", variant => {
      const n = 2 + variant % 4;
      return [
        `A long air-core layer alone gives ${8*n} μT along +z. A second layer would alone give ${3*n} μT along −z in the same region.`,
        [`Find the signed net z field in μT.`, 5*n, `Take the second layer’s contribution as negative.`, `Bz = ${8*n} − ${3*n} = ${5*n} μT.`],
        [`Find the signed net z field in μT if only the second layer’s current is reversed and doubled.`, 14*n, `Its new contribution is along +z with twice its original magnitude.`, `Bz = ${8*n} + ${6*n} = ${14*n} μT.`]
      ];
    }],
    [15, "Find force on a straight current segment", "The force magnitude is ILB sin θ. Force direction uses the cross product of current direction with field direction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 0.50 m wire carries ${2*n} A in a uniform field of 0.20 T, at 30° to the wire.`,
        [`Find the force magnitude in N.`, n/10, `Use the component of B perpendicular to the current.`, `F = ${2*n} × 0.50 × 0.20 × 0.5 = ${n/10} N.`],
        [`Find the force magnitude in N if the wire is turned perpendicular to the field.`, n/5, `The sine increases from 0.5 to 1.`, `F doubles to ${n/5} N.`]
      ];
    }],
    [16, "Use endpoints for a bent wire", "In a uniform magnetic field, summing the small current elements leaves the displacement from the initial to the final endpoint.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bent wire carries ${n} A from (0,0) to (0.3,0.4) metres in the xy-plane. The uniform field is 0.20 T along +z.`,
        [`Find the signed x component of force in N.`, 8*n/100, `The +y part of the displacement crossed with +z points along +x.`, `Fx = ${n} × 0.4 × 0.20 = ${8*n/100} N.`],
        [`Find the force magnitude in N.`, n/10, `The endpoint displacement has length 0.50 m and lies perpendicular to the field.`, `F = ${n} × 0.50 × 0.20 = ${n/10} N.`]
      ];
    }],
    [18, "Compare the force between parallel wires", "The force per length between two long parallel wires has magnitude μ₀I₁I₂/(2πd). Currents in the same direction attract.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two very long parallel wires carry ${n} A and 3 A in the same direction, separated by 0.10 m.`,
        [`Find the force per length in μN/m.`, 6*n, `In these units use 0.2I₁I₂/d.`, `F/L = 0.2 × ${n} × 3/0.10 = ${6*n} μN/m.`],
        [`After reversing one current and doubling separation, give the force per length in μN/m with attraction positive and repulsion negative.`, -3*n, `Reversal makes the force repulsive and doubling d halves its magnitude.`, `The signed value is −${3*n} μN/m.`]
      ];
    }],
    [22, "Build a magnetic moment from coil area", "For N planar turns, the magnetic moment magnitude is NIA. The right-hand thumb gives the direction normal to the plane.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rectangular 20-turn coil is 5 cm by 10 cm and carries ${n} A.`,
        [`Find the moment magnitude in A m².`, n/10, `The area is 0.05 × 0.10 m².`, `μ = 20 × ${n} × 0.005 = ${n/10} A m².`],
        [`With the same turns and current, find the moment magnitude if both side lengths are doubled.`, 4*n/10, `The area scales by the product of the two length ratios.`, `Four times the area gives μ = ${4*n/10} A m².`]
      ];
    }],
    [23, "Distinguish coil plane from coil normal", "The torque magnitude is μB sin θ, with θ measured between the moment vector normal to the coil and the field.", variant => {
      const n = 2 + variant % 4;
      return [
        `A coil of moment magnitude ${2*n} A m² sits where B = 0.30 T. The plane of the coil makes a 60° angle with B.`,
        [`Find the torque magnitude in N m.`, 3*n/10, `The angle with the normal is 30° or its supplement, with sine 0.5.`, `τ = ${2*n} × 0.30 × 0.5 = ${3*n/10} N m.`],
        [`Find the torque magnitude in N m when the field lies in the coil’s plane.`, 6*n/10, `The field is then perpendicular to the moment.`, `τmax = ${2*n} × 0.30 = ${6*n/10} N m.`]
      ];
    }],
    [24, "Rotate a dipole and track work", "A dipole’s potential energy is U = −μB cos θ. Slow external rotation changes that energy by the external work.", variant => {
      const n = 2 + variant % 4;
      return [
        `A magnetic dipole of moment magnitude ${n} A m² starts aligned with a uniform 0.40 T field.`,
        [`Find the work in J required to turn it slowly from 0° to 90°.`, 4*n/10, `The potential energy rises from −μB to zero.`, `The external work is ${4*n/10} J.`],
        [`Find the additional work in J required to turn it slowly from 90° to 180°.`, 4*n/10, `Potential energy rises from zero to +μB.`, `The additional work is ${4*n/10} J.`]
      ];
    }],
    [28, "Find the force on a moving charge", "The magnetic force magnitude is the charge magnitude times vB sin θ. It vanishes for motion parallel to B.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle with charge magnitude ${n} nC moves at 600 m/s in a 0.20 T field, at 30° to B.`,
        [`Find the force magnitude in nN.`, 60*n, `A nanocoulomb times vB gives a force in nanonewtons.`, `F = ${n} × 600 × 0.20 × 0.5 = ${60*n} nN.`],
        [`Find the force magnitude in nN if its velocity points along the field.`, 0, `Only velocity perpendicular to the field contributes.`, `The perpendicular speed is zero, so F = 0.`]
      ];
    }],
    [28, "Use the sign of charge in a cross product", "For positive charge, force points along v × B. Negative charge reverses the direction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A charge of +${n} nC moves along +x at 200 m/s while B = 0.10 T points along +z.`,
        [`Find the signed y component in nN.`, -20*n, `The direction +x crossed with +z is −y.`, `Fy = −${n} × 200 × 0.10 = −${20*n} nN.`],
        [`Find the signed y component in nN if the charge is changed to −${n} nC with the same velocity.`, 20*n, `Keep the cross product and flip the charge sign.`, `Fy becomes +${20*n} nN.`]
      ];
    }],
    [28, "Connect magnetic force to a circular orbit", "A magnetic field alone cannot change speed. For perpendicular velocity, the force bends the path to radius r = mv divided by the product of charge magnitude and B.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle has charge-to-mass magnitude 2 × 10⁷ C/kg and enters perpendicular to a 0.10 T field at ${2*n} × 10⁵ m/s.`,
        [`Find the orbit radius in cm.`, 10*n, `Divide v by the product of the charge-to-mass ratio and B. The result is in metres.`, `r = ${n/10} m = ${10*n} cm.`],
        [`Find the radius in cm if speed and field both double.`, 10*n, `The radius depends on their ratio.`, `Doubling both leaves r = ${10*n} cm.`]
      ];
    }],
    [29, "Separate orbital frequency from speed", "The nonrelativistic angular frequency is ω = (charge magnitude × B)/m. With fixed B, changing speed affects radius while ω stays fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle with charge-to-mass magnitude ${2*n} × 10⁶ C/kg moves perpendicular to B = 0.50 T.`,
        [`Find its angular frequency in millions of rad/s.`, n, `Multiply the charge-to-mass ratio by the field strength.`, `ω = ${n} × 10⁶ rad/s.`],
        [`Find its angular frequency in millions of rad/s after B is halved and the entry speed is doubled.`, n/2, `Speed does not enter the formula for ω.`, `The new angular frequency is ${n/2} × 10⁶ rad/s.`]
      ];
    }],
    [29, "Separate the radius and pitch of a helix", "In a uniform magnetic field, the perpendicular velocity sets the orbit radius and the parallel velocity sets the pitch.", variant => {
      const n = 2 + variant % 4;
      return [
        `For a particle in a uniform field, the angular frequency is 1000 rad/s. The entry velocity has perpendicular speed ${3*n} m/s and parallel speed ${4*n} m/s.`,
        [`Find the helix radius in mm.`, 3*n, `Use r = v⊥/ω and multiply metres by 1000.`, `r = ${3*n}/1000 m = ${3*n} mm.`],
        [`Find the pitch in mm, rounded to two decimal places.`, Math.round(800*n*Math.PI)/100, `Multiply the parallel speed by the time for one turn, 2π/ω.`, `The pitch is ${8*n}π mm, or about ${Math.round(800*n*Math.PI)/100} mm.`]
      ];
    }],
    [30, "Balance electric and magnetic forces", "A crossed-field selector passes a particle straight when the electric field vector equals −v × B.", variant => {
      const n = 2 + variant % 4;
      return [
        `Velocity is along +x, a 0.020 T magnetic field points along +z, and an electric field of ${20*n} V/m points along +y.`,
        [`Find the selected speed in m/s.`, 1000*n, `Here the forces oppose along y. Match the field magnitudes E = vB.`, `v = ${20*n}/0.020 = ${1000*n} m/s.`],
        [`Find the electric field magnitude in V/m needed to select half that speed with the same B.`, 10*n, `At fixed B the required E changes in proportion to speed.`, `E is halved to ${10*n} V/m.`]
      ];
    }],
    [31, "Compare curved tracks at equal momentum", "At perpendicular entry, r = p divided by the product of charge magnitude and B. The sign of q determines the sense of bending.", variant => {
      const n = 2 + variant % 4;
      return [
        `A singly charged positive ion produces a track of radius ${6*n} mm in a uniform magnetic field. A second ion enters with the same momentum and direction and twice the charge magnitude.`,
        [`Find the second ion’s radius in mm.`, 3*n, `At fixed momentum and field, a larger charge magnitude gives a tighter turn.`, `The second radius is ${6*n}/2 = ${3*n} mm.`],
        [`If the second ion is negatively charged, give its radius in mm a negative sign to denote opposite curvature.`, -3*n, `Charge sign flips the force direction while preserving its magnitude.`, `The radius is still ${3*n} mm, with signed code −${3*n}.`]
      ];
    }],
    [34, "Read a moving-coil galvanometer", "A radial field keeps magnetic torque proportional to current, and the spring’s restoring torque is proportional to deflection.", variant => {
      const n = 2 + variant % 4;
      return [
        `A galvanometer deflects ${4*n} divisions when the coil carries 40 μA. The instrument remains in its linear range for the readings below.`,
        [`Find deflection in divisions at 20 μA.`, 2*n, `Halving current halves the magnetic torque and equilibrium angle.`, `The deflection is ${2*n} divisions.`],
        [`Find the current in μA corresponding to ${3*n} divisions.`, 30, `Use the same divisions-per-current ratio.`, `I = 40 × ${3*n}/${4*n} = 30 μA.`]
      ];
    }],
    [35, "Match ammeter shunt and voltmeter range", "A parallel shunt diverts current. A series resistor limits current when converting the same coil into a voltmeter.", variant => {
      const n = 2 + variant % 4;
      return [
        `A galvanometer of coil resistance ${30*n} Ω reaches full scale at 1 mA. First configure it for 4 mA full scale, then independently configure it for ${n} V full scale.`,
        [`Find the parallel shunt resistance in Ω for the ammeter.`, 10*n, `The two branches share a voltage. The shunt carries 3 mA for every 1 mA in the coil.`, `Rsh = ${30*n}/3 = ${10*n} Ω.`],
        [`Find the series resistance in Ω for the voltmeter.`, 970*n, `The total resistance is full-scale voltage divided by 0.001 A.`, `Subtracting the coil gives ${1000*n} − ${30*n} = ${970*n} Ω.`]
      ];
    }],
    [37, "Combine a straight-wire field with a loop field", "Match signed contributions at the observation point. A full loop and a long straight wire have different geometric factors.", variant => {
      const n = 2 + variant % 4;
      return [
        `A circular loop of radius ${n} cm shares a plane with a separate very long straight wire. Both carry the same current. Treat the currents as independent at any crossing. Orient them so that their fields oppose at the loop centre.`,
        [`Find the wire’s distance from the centre in cm for cancellation, rounded to two decimal places.`, Math.round(100*n/Math.PI)/100, `Set μ₀I/(2R) equal to μ₀I/(2πd).`, `The balance distance is R/π, about ${Math.round(100*n/Math.PI)/100} cm.`],
        [`At that distance, if the wire current doubles, find the signed net field at the centre as a multiple of the original loop field. Take the loop’s contribution as positive.`, -1, `The opposing term grows from −1 to −2.`, `The signed field in loop-field units is 1 − 2 = −1.`]
      ];
    }]
  ]
};
