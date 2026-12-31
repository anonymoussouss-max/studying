// Original guided problems based on ALLEN’s Electrostatics module.
(window.KgPhysicalCourses ||= {})['p-electrostatics'] = {
  name: 'Electrostatics',
  source: 'ALLEN · Electrostatics',
  lessons: [
    [1, "Start with signed charge", "An electron has charge −e. Adding electrons makes an initially neutral object acquire a negative net charge.", variant => {
      const n = 2 + variant % 4;
      return [
        `An initially neutral object gains ${3*n} electrons. Use e = 1.6 × 10⁻¹⁹ C.`,
        [`Give the signed charge in units of e.`, -3*n, `Each added electron contributes −1 in these units.`, `q = −${3*n}e.`],
        [`Give the signed charge as a multiple of 10⁻¹⁹ C.`, -4.8*n, `Multiply the electron count by −1.6.`, `q = −${24*n}/5 × 10⁻¹⁹ C.`]
      ];
    }],
    [1, "Count electrons from a measured charge", "The magnitude of a charge equals the number of transferred elementary charges times e.", variant => {
      const n = 2 + variant % 4;
      return [
        `A body acquires +${(3.2*n).toFixed(1)} nC starting from neutrality. Use e = 1.6 × 10⁻¹⁹ C.`,
        [`Give its charge as a multiple of 10⁻⁹ C.`, 3.2*n, `The prefix nano means 10⁻⁹.`, `The charge is +${16*n}/5 × 10⁻⁹ C.`],
        [`Give the number of electrons removed as a multiple of 10¹⁰.`, 2*n, `Divide the positive net charge by the elementary charge magnitude.`, `The body lost ${2*n} × 10¹⁰ electrons.`]
      ];
    }],
    [2, "Conserve charge when conductors touch", "For identical isolated conducting spheres brought into contact and then separated far apart, the total charge is shared equally in the ideal symmetric setup.", variant => {
      const n = 2 + variant % 4;
      return [
        `Identical metal spheres far from other conductors start with +${5*n} nC and −${n} nC. They are touched together in symmetric surroundings and then separated.`,
        [`Find their combined charge in nC.`, 4*n, `Add the initial signed charges.`, `The combined charge stays +${4*n} nC.`],
        [`Find either sphere’s final charge in nC.`, 2*n, `The two identical spheres share the total equally.`, `Each carries +${2*n} nC.`]
      ];
    }],
    [2, "Track charge redistribution in induction", "An isolated conductor can polarize without changing total charge. A ground connection allows charge to enter or leave.", variant => {
      const n = 2 + variant % 4;
      return [
        `A positive rod polarizes an initially neutral isolated conductor. In a simplified two-region description, the near region has −${4*n} nC.`,
        [`Find the charge on the rest of the conductor in nC.`, 4*n, `The rod does not touch the conductor, and the system remains isolated.`, `The rest has +${4*n} nC.`],
        [`If grounding then supplies an additional −${3*n} nC before the ground is disconnected, give the conductor’s final net charge in nC.`, -3*n, `The original total was zero, and the charge from ground changes that total.`, `After ground is disconnected the net charge is −${3*n} nC, even if later redistributed.`]
      ];
    }],
    [3, "Use Coulomb’s inverse-square law", "For stationary point charges, force magnitude scales as 1/r² when charges are fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two point charges exert force of magnitude ${36*n} mN on each other at distance r.`,
        [`Find the force magnitude in mN at 2r.`, 9*n, `Doubling separation divides force by four.`, `F(2r) = ${36*n}/4 = ${9*n} mN.`],
        [`Find the force magnitude in mN at 3r.`, 4*n, `Tripling separation divides the original force by nine.`, `F(3r) = ${36*n}/9 = ${4*n} mN.`]
      ];
    }],
    [3, "Calculate a force with Coulomb’s constant", "Use force magnitude k times the product of charge magnitudes divided by squared separation.", variant => {
      const n = 2 + variant % 4;
      return [
        `A source charge +${n} μC is at x = 0 and a charge −3 μC is at x = 0.3 m in vacuum. Take k = 9 × 10⁹ N·m²/C² and right as positive.`,
        [`Find the signed force on the negative charge in N.`, -0.3*n, `The charges attract, so the force on the right charge points left. Convert μC to C.`, `F = −(9 × 10⁹)(${n} × 10⁻⁶)(3 × 10⁻⁶)/0.3² = −${3*n}/10 N.`],
        [`Find the signed force on the positive charge in N.`, 0.3*n, `Newton’s third law reverses the direction for the other body.`, `The positive charge is pulled right with +${3*n}/10 N.`]
      ];
    }],
    [4, "Compare force in a dielectric", "In an infinite homogeneous dielectric of relative permittivity εr, the pairwise force magnitude is the vacuum value divided by εr.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pair of charges interacts with force magnitude ${12*n} mN in vacuum at separation r. Fill the space with a homogeneous dielectric of εr = 3.`,
        [`Find the new force magnitude in mN at r.`, 4*n, `Divide the vacuum force by the relative permittivity.`, `F = ${12*n}/3 = ${4*n} mN.`],
        [`Find the force magnitude in mN in that same dielectric at 2r.`, n, `Now divide the dielectric force by an additional factor of four.`, `F = ${4*n}/4 = ${n} mN.`]
      ];
    }],
    [5, "Change charge and distance together", "The Coulomb force ratio is the product of the individual charge ratios divided by the squared separation ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `A two-charge force initially has magnitude ${8*n} mN. One charge magnitude doubles, the other is halved, and their separation is halved.`,
        [`Find the ratio of new to old charge products.`, 1, `The two charge-change factors multiply.`, `Their product changes by 2 × 1/2 = 1.`],
        [`Find the final force magnitude in mN.`, 32*n, `Half the original separation gives four times the force at the same charge product.`, `Fnew = 4 × ${8*n} = ${32*n} mN.`]
      ];
    }],
    [4, "Add two forces along one line", "Superposition adds forces on the same chosen particle with their direction signs.", variant => {
      const n = 2 + variant % 4;
      return [
        `A test charge feels an electrostatic force of ${8*n} μN to the right from charge A and ${3*n} μN to the left from charge B.`,
        [`Find the signed total force in μN, taking right as positive.`, 5*n, `Represent rightward and leftward forces with opposite signs.`, `Fnet = ${8*n} − ${3*n} = ${5*n} μN.`],
        [`Find the new signed total if only the direction of B’s force is reversed in μN.`, 11*n, `Now both contributions point to the right.`, `Fnet = ${8*n} + ${3*n} = ${11*n} μN.`]
      ];
    }],
    [4, "Resolve two perpendicular forces", "For perpendicular forces, add the components separately and use Pythagoras for the magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A charged bead feels ${3*n} μN east due to one source and ${4*n} μN south due to another. North is positive y.`,
        [`Find the signed y-component in μN.`, -4*n, `South is negative along the y-axis.`, `Fy = −${4*n} μN.`],
        [`Find the force magnitude in μN.`, 5*n, `The east and south magnitudes are perpendicular.`, `The 3–4–5 ratio gives ${5*n} μN.`]
      ];
    }],
    [8, "Define electric field using a positive test charge", "The field is force per unit positive test charge. A negative charge feels a force opposite to the field.", variant => {
      const n = 2 + variant % 4;
      return [
        `A +2 μC test charge feels ${6*n} μN to the right in a fixed electric field.`,
        [`Find signed field strength in N/C, with right positive.`, 3*n, `Divide force by test charge. Micro units cancel.`, `E = ${6*n}/2 = +${3*n} N/C.`],
        [`Find the signed force in μN on a −3 μC charge at the same point.`, -9*n, `Multiply the field by the signed charge in μC to get μN.`, `F = (−3) × ${3*n} = −${9*n} μN.`]
      ];
    }],
    [8, "Read the field of a negative source", "The field of a negative point charge points toward the source at every observation point.", variant => {
      const n = 2 + variant % 4;
      return [
        `A charge −${n} μC is fixed at x = 0. Use k = 9 × 10⁹ N·m²/C² and positive x to the right.`,
        [`Find the signed field at x = 1 m in N/C.`, -9000*n, `Use k times the charge magnitude over distance squared, then point toward the origin.`, `Ex = −${9000*n} N/C.`],
        [`Find the signed field at x = −3 m in N/C.`, 1000*n, `In this position, the origin is to the right and the field is nine times weaker.`, `Ex = +${1000*n} N/C.`]
      ];
    }],
    [9, "Use equal fields at a midpoint", "When equal like charges sit symmetrically, their midpoint fields have equal magnitude and opposite directions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two charges of +${n} μC lie at x = −1 m and x = +1 m. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find the field contribution from the left charge at the midpoint in N/C with right positive.`, 9000*n, `The positive source directs the field away from itself.`, `Eleft = +${9000*n} N/C.`],
        [`Find the signed net midpoint field in N/C.`, 0, `The right charge contributes an equally strong field toward the left.`, `The midpoint field sums to zero.`]
      ];
    }],
    [5, "Locate cancellation between unequal like charges", "Between like charges, their fields oppose. The cancellation point is closer to the smaller source.", variant => {
      const n = 2 + variant % 4;
      return [
        `Charges +q and +4q sit at x = 0 and x = ${3*n} cm, respectively.`,
        [`Find the ratio of the cancellation point’s distance to +4q to its distance to +q.`, 2, `Equal magnitudes require the distances squared to have ratio 4.`, `The positive distance ratio is √4 = 2.`],
        [`Find the cancellation coordinate in cm.`, n, `The distances add to ${3*n} cm.`, `x + 2x = ${3*n}, so x = ${n} cm.`]
      ];
    }],
    [9, "Locate cancellation outside unlike charges", "Between unlike charges the fields point the same way. A zero can occur outside on the side of the smaller magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `Charges +q and −4q lie at x = 0 and x = ${n} m. Look left of +q for a zero field.`,
        [`Give the ratio of the distance to −4q to the distance to +q at the zero.`, 2, `Opposite fields must have magnitudes in balance, so the larger source is twice as far away.`, `The distance ratio is 2.`],
        [`Find the signed x coordinate of the zero field in m.`, -n, `If x = −d, the distances are d and ${n} + d. Set ${n} + d = 2d.`, `The cancellation point is x = −${n} m.`]
      ];
    }],
    [8, "Use a missing charge to break symmetry", "The net field of a complete symmetric set can simplify the calculation after removing one source.", variant => {
      const n = 2 + variant % 4;
      return [
        `Four equal positive charges would occupy the corners of a square. Each would contribute field magnitude ${2*n} N/C at the centre. Remove the upper right source.`,
        [`Find the field magnitude at the centre with all four charges present in N/C.`, 0, `Fields from opposite corners cancel in pairs.`, `The complete square gives zero field.`],
        [`Find the field magnitude of the remaining three charges in N/C.`, 2*n, `The remaining field must be the opposite of the missing source’s contribution.`, `The field has magnitude ${2*n} N/C toward the missing corner.`]
      ];
    }],
    [6, "Balance an electric force against weight", "An electric force can balance a mechanical force when they act on one body in opposite directions.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bead of mass ${n} mg carries charge +2 nC. It is held at rest by a uniform vertical electric field. Use g = 10 m/s².`,
        [`Find the bead’s weight in μN.`, 10*n, `A milligram is 10⁻⁶ kg. Multiply by g and convert to μN.`, `Weight is ${10*n} μN.`],
        [`Find the required upward field magnitude in kN/C.`, 5*n, `Set qE = mg and convert units consistently.`, `E = ${10*n} μN/(2 nC) = ${5*n} kN/C.`]
      ];
    }],
    [6, "Find the tilt of a suspended charged bead", "At equilibrium, the horizontal and vertical components of string tension balance electric force and weight separately.", variant => {
      const n = 2 + variant % 4;
      return [
        `A suspended bead weighs ${4*n} μN. A horizontal electric force of ${3*n} μN pulls it to the right.`,
        [`Find tan θ for the string angle from vertical.`, 0.75, `Divide the horizontal force by the vertical force.`, `tan θ = ${3*n}/${4*n} = 3/4.`],
        [`Find the string tension magnitude in μN.`, 5*n, `Take the vector magnitude of the horizontal and vertical components.`, `The 3–4–5 ratio gives ${5*n} μN.`]
      ];
    }],
    [13, "Accelerate a charged particle in a uniform field", "In a uniform field, F = qE is constant. If other forces are negligible, the acceleration is constant too.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bead of mass ${n} mg and charge +2 nC is released from rest in a field of ${3*n} kN/C. Neglect other forces.`,
        [`Find its acceleration magnitude in m/s².`, 6, `The force is ${6*n} μN. Divide by the mass in kg.`, `a = ${6*n} μN/${n} mg = 6 m/s².`],
        [`Find how far it travels in 2 s in m.`, 12, `From rest use x = ½at².`, `x = ½ × 6 × 2² = 12 m.`]
      ];
    }],
    [9, "Use linear charge density", "For uniform charge along a wire, dq = λ dx and total charge is λ times length.", variant => {
      const n = 2 + variant % 4;
      return [
        `A thin insulated rod of length ${3*n} m has constant linear charge density +2 nC/m.`,
        [`Find the total charge in nC.`, 6*n, `Multiply density per length by length.`, `Q = 2 × ${3*n} = ${6*n} nC.`],
        [`Find the charge in its middle third in nC.`, 2*n, `One third of the length carries one third of the charge.`, `The middle segment carries ${2*n} nC.`]
      ];
    }],
    [9, "Use surface and volume charge densities", "For uniform distributions, divide charge by area for surface density and by volume for volume density.", variant => {
      const n = 2 + variant % 4;
      return [
        `One thin sheet carries +${6*n} nC on an area of 3 m². A separate solid of volume 2 m³ carries the same total charge spread uniformly through its volume.`,
        [`Find the sheet’s surface charge density in nC/m².`, 2*n, `Divide the surface charge by its area.`, `σ = ${6*n}/3 = ${2*n} nC/m².`],
        [`Find the volume charge density of the solid in nC/m³.`, 3*n, `Divide the solid’s charge by its volume.`, `ρq = ${6*n}/2 = ${3*n} nC/m³.`]
      ];
    }],
    [10, "Add field components above a charged line", "On the perpendicular bisector of a uniformly charged rod, horizontal components cancel while perpendicular components add.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform rod lies on the x-axis with linear density +${2*n} nC/m. An observation point is 1 m above its midpoint, where rays to the ends make equal angles with sine 0.5 from the perpendicular. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find the field component parallel to the rod in N/C.`, 0, `Pair opposite elements about the midpoint.`, `Their opposite parallel components cancel.`],
        [`Find the upward component in N/C.`, 18*n, `Use Ey = 2kλ sin θ/y with θ measured from the perpendicular.`, `Ey = 2 × 9 × ${2*n} × 0.5/1 = ${18*n} N/C.`]
      ];
    }],
    [10, "Find the field at the centre of a ring", "Equal charges on diametrically opposite ring segments give opposing fields at the centre.", variant => {
      const n = 2 + variant % 4;
      return [
        `A full ring has radius ${n} m and uniform charge +${n*n} nC. Take k = 9 × 10⁹ N·m²/C².`,
        [`Find the field magnitude at the centre of the full ring in N/C.`, 0, `Every field contribution there has an equal and opposite partner.`, `The net centre field is zero.`],
        [`If the ring’s total charge were instead concentrated at a single point on its circumference, find the centre field magnitude in N/C.`, 9, `Use point-charge field at distance ${n} m.`, `E = 9 × ${n*n}/${n*n} = 9 N/C.`]
      ];
    }],
    [11, "Project a ring’s field onto its axis", "For a uniform ring, only axial components survive. At axial distance x, E = kQx/(R² + x²)^(3/2).", variant => {
      const n = 2 + variant % 4;
      return [
        `A ring of radius 3 m carries +${5*n} nC. The observation point is on the axis at x = +4 m. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find the distance from any point on the ring to the observation point in m.`, 5, `Apply the 3–4–5 triangle to ring radius and axial separation.`, `Every element is 5 m from the observation point.`],
        [`Find the positive axial field in N/C.`, 1.44*n, `Use E = kQx/5³. The perpendicular components cancel.`, `E = 9 × ${5*n} × 4/125 = ${36*n}/25 N/C.`]
      ];
    }],
    [11, "Integrate a semicircle’s field at its centre", "For a uniform positive arc, components perpendicular to the symmetry bisector cancel. The axial integration weights each contribution by its direction cosine.", variant => {
      const n = 2 + variant % 4;
      return [
        `An upper semicircular wire of radius ${n} m carries uniform charge −${2*n*n} nC. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find the horizontal field at the centre in N/C.`, 0, `Left and right arc elements have opposite horizontal components.`, `The horizontal field is zero.`],
        [`Give the upward field magnitude multiplied by π, in N/C.`, 36, `For a semicircle use E = 2kQmag/(πR²). The field points toward the negative arc.`, `Eπ = 2 × 9 × ${2*n*n}/${n*n} = 36 N/C.`]
      ];
    }],
    [12, "Use the axial field of a charged disc", "For a uniformly charged thin disc and x > 0, E = [σ/(2ε₀)](1 − x/√(x² + R²)).", variant => {
      const n = 2 + variant % 4;
      return [
        `A positive disc has radius 3 m. Its density gives σ/(2ε₀) = ${10*n} N/C. A point lies on its axis at x = +4 m.`,
        [`Find x/√(x² + R²).`, 0.8, `The denominator is √(16 + 9) = 5 m.`, `The factor is 4/5 = 0.8.`],
        [`Find the positive axial field magnitude in N/C.`, 2*n, `Multiply σ/(2ε₀) by one minus the geometric factor.`, `E = ${10*n} × 0.2 = ${2*n} N/C.`]
      ];
    }],
    [32, "Find a dipole’s moment and far axial field", "The dipole moment points from negative to positive. Far away on the axis, the field magnitude is approximately 2kp/r³.", variant => {
      const n = 2 + variant % 4;
      return [
        `A dipole has charges ±${n} nC separated by 2 cm. Use k = 9 × 10⁹ N·m²/C². Observe it axially at distance 1 m from its midpoint.`,
        [`Find the dipole moment magnitude in nC·m.`, 0.02*n, `Multiply charge magnitude by the full separation, 0.02 m.`, `p = ${n}/50 nC·m.`],
        [`Find its approximate axial field magnitude in N/C.`, 0.36*n, `The 1 m distance is much greater than the separation. Use 2kp/r³.`, `E ≈ 2 × 9 × ${n}/50 = ${9*n}/25 N/C.`]
      ];
    }],
    [32, "Compare dipole fields on axis and equator", "At equal far distances, the axial dipole field is twice the equatorial field. The equatorial field points opposite to the dipole moment.", variant => {
      const n = 2 + variant % 4;
      return [
        `A short dipole points right. Its far axial field magnitude at a certain radius is ${8*n} N/C. Take right as positive.`,
        [`Find the equatorial field magnitude at the same radius in N/C.`, 4*n, `The equatorial field magnitude has coefficient 1 instead of 2.`, `The magnitude is ${8*n}/2 = ${4*n} N/C.`],
        [`Find the equatorial field’s signed rightward component in N/C.`, -4*n, `The equatorial field points opposite to the dipole moment.`, `Ex = −${4*n} N/C.`]
      ];
    }],
    [33, "Find torque on a dipole in a uniform field", "The opposite forces on a dipole cancel in net force but produce torque of magnitude pE sin θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A dipole of moment ${2*n} nC·m is at 30° to a uniform field of 3 kN/C.`,
        [`Find the net electric force magnitude in μN.`, 0, `The two charges feel equal and opposite forces in a uniform field.`, `The net force is zero.`],
        [`Find torque magnitude in μN·m.`, 3*n, `Use pE sin 30°, with nC times kN/C giving μN.`, `τ = ${2*n} × 3 × 0.5 = ${3*n} μN·m.`]
      ];
    }],
    [33, "Use the small-angle restoring torque on a dipole", "Near alignment with a uniform field, the rotational restoring torque is approximately −pEθ. Then ω² = pE/I.", variant => {
      const n = 2 + variant % 4;
      return [
        `A dipole of moment ${n} μC·m can rotate about a fixed axle. Its rotational inertia is ${n} × 10⁻⁶ kg·m² and the uniform field is 9 N/C.`,
        [`Find the restoring torque coefficient in μN·m per rad.`, 9*n, `Multiply p by E.`, `pE = ${9*n} μN·m per rad for the linearised restoring law.`],
        [`Find angular frequency in rad/s for small oscillations.`, 3, `Use the ratio pE/I in SI and take its square root.`, `ω = √9 = 3 rad/s.`]
      ];
    }]
  ]
};
