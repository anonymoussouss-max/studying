// Original guided problems based on ALLEN’s Magnetism module.
(window.KgPhysicalCourses ||= {})['p-magnetism-matter'] = {
  name: 'Magnetism & Matter',
  source: 'ALLEN · Magnetism',
  lessons: [
    [9, "Start with a bar magnet’s moment", "A uniformly magnetized bar has dipole moment equal to its magnetization times its volume. Each piece of a cut bar is still a dipole.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniformly magnetized bar has moment ${12*n} A m². Assume magnetization stays unchanged during cutting.`,
        [`Find the moment magnitude in A m² of each piece when the original is cut into three equal pieces.`, 4*n, `At unchanged magnetization, scale moment by volume fraction.`, `Each piece has moment ${12*n}/3 = ${4*n} A m².`],
        [`Find the combined moment magnitude in A m² of two pieces placed with opposite orientations.`, 0, `The equal dipole moments are vectors.`, `They point oppositely and sum to zero.`]
      ];
    }],
    [11, "Compare axial and equatorial fields", "Far from a short bar magnet, the axial field is twice the equatorial field at the same radius. The axial field points along the moment and the equatorial field points against it.", variant => {
      const n = 2 + variant % 4;
      return [
        `A small bar magnet’s far field at an equatorial point has magnitude ${3*n} μT. Take the moment direction as positive.`,
        [`Find the signed equatorial field in μT there.`, -3*n, `The equatorial field is antiparallel to the moment.`, `Its signed value is −${3*n} μT.`],
        [`Find the signed axial field in μT at the same distance from the magnet.`, 6*n, `The axial field is twice the magnitude and points along the moment.`, `Its signed value is +${6*n} μT.`]
      ];
    }],
    [11, "Use the inverse cube with distance", "The field of a dipole falls as 1/r³ at a fixed angle from the dipole axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a far axial point 12 cm from a short magnet’s centre, the field strength is ${8*n} μT.`,
        [`Find the field strength in μT at 24 cm along the same axis.`, n, `Doubling r multiplies the denominator by 2³.`, `The field becomes ${8*n}/8 = ${n} μT.`],
        [`Find the strength in μT at 6 cm if the dipole approximation still holds.`, 64*n, `Halving r multiplies the field by 8.`, `The field becomes 8 × ${8*n} = ${64*n} μT.`]
      ];
    }],
    [11, "Compare a finite magnet with a point dipole", "In the two-pole model, the exact axial field divided by its far-field estimate at distance x is [1 − (a/x)²]⁻², with a the half-separation of the poles.", variant => {
      const n = 2 + variant % 4;
      return [
        `At x = 3a, the point-dipole approximation gives ${64*n} μT on the axis of a bar magnet.`,
        [`Find the two-pole model’s axial field in μT at that point.`, 81*n, `The correction is the inverse square of 1 − 1/9.`, `B = ${64*n} × (9/8)² = ${81*n} μT.`],
        [`Find the amount in μT by which the point-dipole approximation underestimates the field there.`, 17*n, `Subtract the point-dipole estimate from the finite-model result.`, `The difference is ${81*n} − ${64*n} = ${17*n} μT.`]
      ];
    }],
    [12, "Count outward and inward magnetic flux", "Gauss’s law for magnetism says total signed magnetic flux through a closed surface is zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two parts of a closed surface have outward fluxes of ${2*n} μWb and ${3*n} μWb. All returning flux crosses the rest of the surface.`,
        [`Give the total outward flux through the first two parts in μWb.`, 5*n, `Add both positive fluxes.`, `Outward flux is ${2*n} + ${3*n} = ${5*n} μWb.`],
        [`Give signed flux in μWb through the remaining surface, taking outward as positive.`, -5*n, `The sum over the entire closed surface must vanish.`, `The remaining flux must be −${5*n} μWb.`]
      ];
    }],
    [12, "Orient two magnetic dipoles head to tail", "Well separated collinear dipoles attract when their moments are parallel and repel when antiparallel. For fixed moments, the force magnitude scales as 1/r⁴.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two small coaxial magnets attract with force ${16*n} μN when their centres are distance r apart. Use the far-dipole approximation.`,
        [`Find the force magnitude in μN if the separation doubles.`, n, `Doubling r multiplies the denominator by 2⁴.`, `The magnitude falls to ${16*n}/16 = ${n} μN.`],
        [`Give the signed force in μN if one magnet then reverses, taking attraction as positive.`, -n, `Reversing one moment flips the interaction sign.`, `The force at 2r becomes repulsive, with value −${n} μN.`]
      ];
    }],
    [1, "Separate map north from compass north", "Declination is the signed azimuth of magnetic north relative to geographic north, with east taken as positive here.", variant => {
      const n = 2 + variant % 4;
      return [
        `A map uses true bearings clockwise from geographic north. A compass has declination ${n}° east.`,
        [`Find the true bearing in degrees of compass north.`, n, `The compass’s zero is already rotated east of true north.`, `Compass north has true bearing ${n}°.`],
        [`Find the true bearing in degrees of an arrow at compass bearing 80°.`, 80+n, `Add east declination to the bearing measured from compass north.`, `The true bearing is 80° + ${n}° = ${80+n}°.`]
      ];
    }],
    [2, "Rebuild Earth’s field from components", "Earth’s horizontal and vertical field components are perpendicular. The total magnitude is the hypotenuse.", variant => {
      const n = 2 + variant % 4;
      return [
        `A local Earth field has horizontal component ${3*n} μT and downward component ${4*n} μT.`,
        [`Find the field magnitude in μT.`, 5*n, `Use the 3–4–5 triangle.`, `The magnitude is ${5*n} μT.`],
        [`Find the tangent of the downward dip angle.`, 4/3, `Dip is measured from horizontal, so the opposite side is the vertical component.`, `tan δ = ${4*n}/${3*n} = 4/3.`]
      ];
    }],
    [2, "Recover components from a dip angle", "If downward dip is δ, the horizontal part is B cos δ and the downward part is B sin δ.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a site, Earth’s field magnitude is ${12*n} μT and the dip is 30° downward.`,
        [`Find the downward component in μT.`, 6*n, `Multiply the full field by sin 30°.`, `Bv = ${12*n}/2 = ${6*n} μT.`],
        [`With unchanged total field, find the horizontal component in μT at a site with 60° dip.`, 6*n, `Use cos 60° for the horizontal part.`, `Bh = ${12*n}/2 = ${6*n} μT.`]
      ];
    }],
    [3, "Find the compass torque away from alignment", "A horizontal magnetic needle responds to Earth’s horizontal field. The torque magnitude is μBh sin θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A compass needle has magnetic moment ${n} A m². Earth’s horizontal field is 20 μT, and the needle is held 30° from magnetic north.`,
        [`Find the torque magnitude in μN m.`, 10*n, `Use sin 30° and the horizontal field in μT.`, `τ = ${n} × 20 × 0.5 = ${10*n} μN m.`],
        [`Find the torque magnitude in μN m after the needle comes to rest aligned with magnetic north.`, 0, `At alignment, the angle between moment and horizontal field is zero.`, `The field exerts zero torque at equilibrium.`]
      ];
    }],
    [2, "Account for an apparent dip", "A dip circle tilted in azimuth samples only Bh cos α, and still samples the whole vertical component.", variant => {
      const n = 2 + variant % 4;
      return [
        `In the magnetic meridian, a location has Bh = ${4*n} μT and Bv = ${2*n} μT. A dip circle is rotated 60° away from that meridian.`,
        [`Find the projected horizontal component in μT in the new vertical plane.`, 2*n, `Multiply by cos 60°.`, `The projection is ${4*n} × 0.5 = ${2*n} μT.`],
        [`Find the apparent dip angle in degrees in the new plane.`, 45, `Compare the downward component with the reduced horizontal component.`, `They are equal, so the apparent dip is 45°.`]
      ];
    }],
    [4, "Recover true dip from perpendicular planes", "The squares of the cotangents of the two apparent dips add to the square of the true dip’s cotangent.", variant => {
      const n = 2 + variant % 4;
      return [
        `The measured cotangents in perpendicular vertical planes are 3/${n} and 4/${n}.`,
        [`Find the cotangent of the true dip.`, 5/n, `Combine the two readings using the 3–4–5 triangle with a shared scale.`, `cot δ = 5/${n} = ${5/n}.`],
        [`Find the ratio of vertical field to horizontal field.`, n/5, `This ratio is tan δ, the reciprocal of cot δ.`, `Bv/Bh = ${n}/5 = ${n/5}.`]
      ];
    }],
    [4, "Link dip to magnetic latitude", "In the ideal centred-dipole model of Earth, tan δ = 2 tan λ, where λ is magnetic latitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A location has north magnetic latitude λ with tan λ = ${n/10}.`,
        [`Find the tangent of its downward dip.`, n/5, `Double the tangent of the latitude.`, `tan δ = 2 × ${n/10} = ${n/5}.`],
        [`Where the dip tangent becomes twice that value, give the new tangent of magnetic latitude.`, n/5, `Use the same relation in reverse.`, `The latitude tangent doubles to ${n/5}.`]
      ];
    }],
    [5, "Use a tangent galvanometer", "A calibrated tangent galvanometer obeys I = K tan θ when the coil field is perpendicular to Earth’s local horizontal field.", variant => {
      const n = 2 + variant % 4;
      return [
        `At one site the instrument carries ${2*n} mA when the compass shows 45°.`,
        [`Find the reduction factor K in mA.`, 2*n, `At 45°, the tangent is 1.`, `K = ${2*n}/1 = ${2*n} mA.`],
        [`At the same site, find the current in mA for tan θ = 0.5.`, n, `Multiply K by the new tangent.`, `I = ${2*n} × 0.5 = ${n} mA.`]
      ];
    }],
    [7, "Observe small magnetic oscillations", "For a dipole free to rotate horizontally, the squared angular frequency of small oscillations is μBh/J, where J is rotational inertia.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bar magnet’s small-oscillation period is ${2*n} s in a horizontal magnetic field.`,
        [`Find the period in s when the horizontal field becomes four times larger and the magnet is unchanged.`, n, `The period scales with the inverse square root of the field.`, `The period becomes ${2*n}/2 = ${n} s.`],
        [`Keeping the stronger field, find the period in s if inertia now quadruples with the moment held fixed.`, 2*n, `The period scales with the square root of inertia.`, `The larger inertia doubles the period to ${2*n} s.`]
      ];
    }],
    [7, "Compare magnetic moments by periods", "With equal inertia and horizontal field, moment is inversely proportional to the square of the oscillation period.", variant => {
      const n = 2 + variant % 4;
      return [
        `Magnets A and B have equal rotational inertia. Their periods in the same field are ${2*n} s and ${3*n} s, respectively.`,
        [`Find the moment ratio μA/μB.`, 2.25, `Square the inverse ratio of the two periods.`, `μA/μB = (3/2)² = 2.25.`],
        [`If magnet B has moment 4 A m², find magnet A’s moment in A m².`, 9, `Multiply B’s moment by the ratio.`, `μA = 2.25 × 4 = 9 A m².`]
      ];
    }],
    [8, "Reverse one magnet in a coupled pair", "An aligned pair has net moment μ₁ + μ₂, while reversing one gives the positive difference in magnitudes. For the same inertia and field, period is proportional to 1/√μ.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two tightly coupled magnets have moments ${5*n} and ${3*n} A m². Their rotation axis and total inertia are unchanged when one magnet is reversed.`,
        [`Find the net moment magnitude in A m² after reversal.`, 2*n, `Subtract the smaller moment from the greater.`, `The difference is ${5*n} − ${3*n} = ${2*n}.`],
        [`Find the ratio of the period after reversal to the period when aligned.`, 2, `Take the square root of the aligned moment divided by the reversed moment.`, `The ratio is √(${8*n}/${2*n}) = 2.`]
      ];
    }],
    [10, "Balance Earth’s field on the equatorial line", "When a horizontal dipole’s moment points along Earth’s horizontal field, its equatorial field points oppositely. A neutral point occurs where the magnitudes match.", variant => {
      const n = 2 + variant % 4;
      return [
        `A short horizontal magnet points its moment along Earth’s horizontal field. It gives ${8*n} μT on its equatorial line at 10 cm. Take Earth’s local horizontal field as a uniform ${n} μT.`,
        [`Find the neutral-point distance in cm from the magnet’s centre.`, 20, `To reduce the magnet’s contribution eightfold, double the distance.`, `The two fields agree at 2 × 10 = 20 cm.`],
        [`Find the neutral-point distance in cm if Earth’s horizontal field were eight times stronger.`, 10, `The stronger field requires the original larger contribution.`, `Cancellation then occurs at 10 cm.`]
      ];
    }],
    [10, "Balance Earth’s field along the axis", "When a horizontal dipole’s moment opposes Earth’s horizontal field, its axial field opposes Earth’s field. In μT the far axial field is 0.2μ/r³ for μ in A m² and r in m.", variant => {
      const n = 2 + variant % 4;
      return [
        `Earth’s horizontal field is ${5*n} μT. A short horizontal dipole is oriented opposite it and has moment ${25*n} A m².`,
        [`Find the axial neutral-point distance in metres.`, 1, `Solve r³ = 0.2μ/Bh.`, `The length cubed is 0.2 × ${25*n}/${5*n} = 1 m³, giving r = 1 m.`],
        [`If the dipole moment is multiplied by 8, find the new distance in metres.`, 2, `The neutral radius scales with the cube root of moment.`, `The new distance is 2 m.`]
      ];
    }],
    [13, "Translate dipole moment into magnetization", "Magnetization M is net magnetic moment per unit volume, with SI units A/m.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniformly magnetized sample of volume 0.004 m³ has dipole moment ${n} A m².`,
        [`Find the magnitude of its magnetization in A/m.`, 250*n, `Divide moment by the volume in cubic metres.`, `M = ${n}/0.004 = ${250*n} A/m.`],
        [`A second sample with volume 0.002 m³ has the same magnetization. Find its moment in A m².`, n/2, `Moment is magnetization times volume.`, `μ = ${250*n} × 0.002 = ${n/2} A m².`]
      ];
    }],
    [13, "Read susceptibility from a signed measurement", "For a linear response with M and H along one axis, the signed susceptibility is χ = M/H, and μr = 1 + χ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample in field strength H = 5000 A/m develops an opposite magnetization of magnitude ${n} A/m.`,
        [`Find χ in units of 10⁻⁴.`, -2*n, `Divide the signed magnetization by H and express it on the requested scale.`, `χ = −${n}/5000 = −${2*n} × 10⁻⁴.`],
        [`Find the relative permeability μr.`, (10000-2*n)/10000, `Add the signed susceptibility to 1.`, `μr = 1 − ${2*n} × 10⁻⁴ = ${(10000-2*n)/10000}.`]
      ];
    }],
    [13, "Combine applied field strength with magnetization", "In SI, B = μ₀(H + M). Collinear H and M can be added with signs.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample has H = ${400*n} A/m along +x and M = ${100*n} A/m along +x.`,
        [`Find B/μ₀ in A/m.`, 500*n, `Add the two contributions.`, `B/μ₀ = ${400*n} + ${100*n} = ${500*n} A/m.`],
        [`Find B/μ₀ in A/m if M has the same magnitude along −x instead.`, 300*n, `Keep H positive and subtract the opposite magnetization.`, `B/μ₀ = ${400*n} − ${100*n} = ${300*n} A/m.`]
      ];
    }],
    [18, "Infer the internal field from a flux reading", "Uniform magnetic induction normal to a face gives flux Φ = BA.", variant => {
      const n = 2 + variant % 4;
      return [
        `A core of cross-section 4 cm² carries a uniform magnetic flux of ${20*n} μWb perpendicular to that cross-section.`,
        [`Find the internal B field in teslas.`, n/20, `Convert 4 cm² to 4 × 10⁻⁴ m², and μWb to Wb.`, `B = (${20*n} × 10⁻⁶)/(4 × 10⁻⁴) = ${n/20} T.`],
        [`At unchanged B, find the flux in μWb through a 2 cm² portion of the face.`, 10*n, `Half the area intercepts half the flux.`, `The flux is ${10*n} μWb.`]
      ];
    }],
    [15, "Distinguish weak repulsion from weak attraction", "A diamagnetic sample with small negative χ tends toward weaker field. A paramagnetic sample with small positive χ tends toward stronger field.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample has χ = −${n} × 10⁻⁴ in a field whose magnitude rises steadily from left to right. Take leftward as −1 and rightward as +1.`,
        [`Give the code for the direction of its magnetic force.`, -1, `Negative susceptibility corresponds to weak repulsion from the stronger-field region.`, `It tends toward the weaker field on the left, code −1.`],
        [`For a second sample with χ = +${n} × 10⁻⁴, give the force direction code.`, 1, `Positive susceptibility favors the stronger-field region.`, `It tends rightward, code +1.`]
      ];
    }],
    [14, "Use Curie’s law for a paramagnet", "In the Curie-law regime of a simple paramagnet, χ is inversely proportional to absolute temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 300 K a paramagnet has susceptibility ${12*n} × 10⁻⁵. Remain in the Curie-law regime throughout.`,
        [`At 450 K, find χ in units of 10⁻⁵.`, 8*n, `Scale the first reading by 300/450.`, `The result is ${12*n} × 2/3 = ${8*n} in the requested units.`],
        [`At fixed H, find the ratio M at 600 K divided by M at 300 K.`, 0.5, `With H fixed, M scales with χ.`, `Doubling temperature halves the magnetization, giving 0.5.`]
      ];
    }],
    [18, "Connect domain alignment with saturation", "Magnetization is the vector sum of microscopic moments divided by the occupied volume. Full alignment gives the saturation value in this simple model.", variant => {
      const n = 2 + variant % 4;
      return [
        `A region contains atomic moments with aligned total magnitude ${8*n} × 10⁻¹² A m² and occupies 2 × 10⁻¹⁸ m³.`,
        [`Find the saturation magnetization in units of 10⁶ A/m.`, 4*n, `Divide the aligned moment by the volume.`, `Ms = ${4*n} × 10⁶ A/m.`],
        [`If three quarters of the moments point along +x and one quarter point along −x with equal individual magnitudes, find Mx in units of 10⁶ A/m.`, 2*n, `The net aligned fraction is 3/4 minus 1/4.`, `Mx is half the saturation value, or ${2*n} × 10⁶ A/m.`]
      ];
    }],
    [16, "Read remanence and coercive field", "Remanent induction is the B left at H = 0. Coercive field magnitude for a B–H loop is the reverse H magnitude needed to bring B back to zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `On its descending B–H curve a ferromagnet has B = ${2*n} mT at H = 0, and crosses B = 0 at H = −${30*n} A/m.`,
        [`Find the remanent induction in mT.`, 2*n, `Use the vertical-axis intercept on a B-versus-H plot.`, `The remanent B is ${2*n} mT.`],
        [`Find the coercive field magnitude in A/m.`, 30*n, `Take the magnitude of the horizontal-axis intercept.`, `The coercive field magnitude is ${30*n} A/m.`]
      ];
    }],
    [17, "Turn hysteresis-loop area into heating", "The area enclosed by a B–H loop gives the energy dissipated per unit volume per cycle.", variant => {
      const n = 2 + variant % 4;
      return [
        `A core volume of 0.002 m³ has hysteresis loss per cycle per volume of ${50*n} J/m³. It runs at 50 cycles per second.`,
        [`Find the energy in J dissipated per cycle by the whole core.`, n/10, `Multiply the loop area by the core volume.`, `Each cycle costs ${50*n} × 0.002 = ${n/10} J.`],
        [`Find the hysteresis power loss in W.`, 5*n, `Multiply energy per cycle by cycles per second.`, `P = ${n/10} × 50 = ${5*n} W.`]
      ];
    }],
    [17, "Compare a permanent magnet with a cycling core", "A permanent magnet benefits from high remanence and coercivity. A repeatedly cycled core benefits from a small hysteresis-loop area.", variant => {
      const n = 2 + variant % 4;
      return [
        `Core A has a loop area of ${30*n} J/m³ and coercivity ${10*n} A/m. Core B has a loop area of ${120*n} J/m³ and coercivity ${50*n} A/m. Their volumes and cycling frequencies match.`,
        [`Find the ratio of hysteresis power in B to that in A.`, 4, `With volume and frequency fixed, the power ratio equals the area ratio.`, `The ratio is ${120*n}/${30*n} = 4. A loses less in cycling.`],
        [`Find the ratio of coercivity in B to that in A.`, 5, `Compare the reverse field magnitudes needed to erase the remanent induction.`, `B has ${50*n}/${10*n} = 5 times the coercivity and better resists demagnetization.`]
      ];
    }],
    [17, "Combine a solenoid, a core and a material measurement", "For a long solenoid with negligible demagnetizing effects, H = turns per metre × current. In the linear range, B = μ₀μrH.", variant => {
      const n = 2 + variant % 4;
      return [
        `A long solenoid has ${100*n} turns per metre and carries 2 A. Its core has relative permeability 11 at this operating point.`,
        [`Find the core magnetization in A/m.`, 2000*n, `Use χ = μr − 1, then multiply by H.`, `H = ${200*n} A/m and χ = 10, so M = ${2000*n} A/m.`],
        [`Find B inside in units of π μT, treating μ₀ as 4π × 10⁻⁷ T m/A.`, 880*n, `Multiply H by 11 and by μ₀. Convert teslas to μT by multiplying by 10⁶.`, `B = 0.4 × 11 × ${200*n} π μT = ${880*n} π μT.`]
      ];
    }]
  ]
};
