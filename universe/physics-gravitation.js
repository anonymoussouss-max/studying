// Original guided problems based on the ALLEN Gravitation module.
(window.KgPhysicalCourses ||= {})['p-gravitation'] = {
  name: 'Gravitation',
  source: 'ALLEN · Gravitation',
  lessons: [
    [1, "Start with the inverse-square law", "At fixed masses, the attractive force is proportional to 1/r².", variant => {
      const n = 2 + variant % 4;
      return [
        `Two small bodies attract with a force of ${8*n} nN at a given separation. Their masses stay fixed.`,
        [`Find the force in nN when the separation is doubled.`, 2*n, `Doubling separation makes its square four times larger.`, `F = ${8*n}/4 = ${2*n} nN.`],
        [`Find the force in nN when the separation is half the original value.`, 32*n, `Halving separation multiplies the force by four.`, `F = 4 × ${8*n} = ${32*n} nN.`]
      ];
    }],
    [1, "Scale the masses separately", "Gravitational force scales with the product of the two masses.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two masses interact with force ${2*n} nN. First double one mass. Then triple the other mass while keeping separation fixed.`,
        [`Find the force in nN after only the first change.`, 4*n, `Only one factor in the mass product doubles.`, `F = 2 × ${2*n} = ${4*n} nN.`],
        [`Find the force in nN after both changes.`, 12*n, `Triple the already doubled force.`, `F = 3 × ${4*n} = ${12*n} nN.`]
      ];
    }],
    [1, "Calculate an actual force", "Use SI masses and centre-to-centre distance in F = Gm₁m₂/r².", variant => {
      const n = 2 + variant % 4;
      return [
        `Two masses ${n} kg and 4 kg are 0.5 m apart. Use G = 0.067 nN·m²/kg² for these calculations.`,
        [`Find Gm₁m₂ in nN·m².`, 0.268*n, `Multiply the two masses by the given G.`, `Gm₁m₂ = 0.067 × ${n} × 4 = ${(0.268*n).toFixed(3)} nN·m².`],
        [`Find force magnitude in nN.`, 1.072*n, `Divide by the square of 0.5 m.`, `F = ${(0.268*n).toFixed(3)}/0.25 = ${(1.072*n).toFixed(3)} nN.`]
      ];
    }],
    [2, "Compare accelerations in an interacting pair", "The mutual forces have equal magnitudes. The smaller mass has greater acceleration under that force.", variant => {
      const n = 2 + variant % 4;
      return [
        `An isolated ${n} kg mass and ${3*n} kg mass attract with force ${6*n} nN. Right is positive, with the lighter mass on the left.`,
        [`Find the lighter mass’s signed acceleration in nm/s².`, 6, `Divide the rightward force by the lighter mass.`, `a₁ = ${6*n}/${n} = +6 nm/s².`],
        [`Find the heavier mass’s signed acceleration in nm/s².`, -2, `The partner force points left on the heavier mass.`, `a₂ = −${6*n}/${3*n} = −2 nm/s².`]
      ];
    }],
    [5, "Separate field strength and force", "Gravitational field strength is force per unit test mass, directed toward the source.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg test body feels ${4*n} N toward a planet at a fixed location.`,
        [`Find the local field magnitude in N/kg.`, 4, `Divide force on the test body by its mass.`, `g = ${4*n}/${n} = 4 N/kg.`],
        [`Find the force magnitude in N on a ${3*n} kg test body at the same location.`, 12*n, `Multiply the same field by the new test mass.`, `F = ${3*n} × 4 = ${12*n} N.`]
      ];
    }],
    [5, "Add field components as vectors", "Combine gravitational fields as signed vectors or perpendicular components.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a given point, one source creates a field ${3*n} N/kg east and another creates ${4*n} N/kg south. North is positive.`,
        [`Find the signed north component of the total field in N/kg.`, -4*n, `The southward field is negative on the north axis.`, `gy = −${4*n} N/kg.`],
        [`Find the total field magnitude in N/kg.`, 5*n, `The east and south components are perpendicular.`, `The 3–4–5 ratio gives ${5*n} N/kg.`]
      ];
    }],
    [2, "Locate a zero-field point", "Between two isolated masses, their fields cancel where the inverse-square contributions match.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mass M is at x = 0 and a mass 4M is at x = ${3*n} m.`,
        [`At cancellation, give the distance to 4M divided by the distance to M.`, 2, `Equal field strengths require d₂²/d₁² = 4.`, `The positive distance ratio is 2.`],
        [`Find the cancellation position x in m.`, n, `The two distances add to the full separation.`, `x + 2x = ${3*n}, so x = ${n} m.`]
      ];
    }],
    [6, "Use distance from the planet’s centre", "At height h above a spherical planet, the inverse-square distance is R + h.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spherical planet has surface gravity ${8*n} m/s² and radius R. A station is at height R above the surface.`,
        [`Give the station’s distance from the centre in units of R.`, 2, `Add the planet’s radius to the altitude.`, `r = R + R = 2R.`],
        [`Find the gravity at the station in m/s².`, 2*n, `Scale surface gravity by (R/r)².`, `g = ${8*n}/4 = ${2*n} m/s².`]
      ];
    }],
    [6, "Estimate a small altitude change", "For h much smaller than R, g(h) is approximately g₀(1 − 2h/R).", variant => {
      const n = 2 + variant % 4;
      return [
        `A planet has radius 2000 km. The height above its surface is ${10*n} km.`,
        [`Using the small-altitude approximation, find the percentage decrease in g.`, n, `Multiply 2h/R by 100%.`, `The approximate drop is 200 × ${10*n}/2000 = ${n}%.`],
        [`Find the exact ratio g(h)/g₀ as a decimal rounded to four places.`, (2000/(2000+10*n))**2, `Use the full factor [R/(R + h)]².`, `The exact ratio is (2000/${2000+10*n})² ≈ ${((2000/(2000+10*n))**2).toFixed(4)}.`]
      ];
    }],
    [7, "Go below a uniform surface", "Inside a uniform sphere only enclosed mass contributes to the inward field. That mass scales with r³.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform planet has surface gravity ${8*n} m/s². A point inside it is at distance R/4 from the centre.`,
        [`Give enclosed mass as a fraction of total mass.`, 1/64, `Cube the radius fraction 1/4.`, `Menc/M = (1/4)³ = 1/64.`],
        [`Find the field magnitude there in m/s².`, 2*n, `For a uniform sphere, g(r)/g₀ = r/R.`, `At r = R/4, g = ${8*n}/4 = ${2*n} m/s².`]
      ];
    }],
    [6, "Compare planets of equal density", "At fixed mean density, mass grows as R³ and surface gravity grows as R.", variant => {
      const n = 2 + variant % 4;
      return [
        `Planet A has surface gravity ${3*n} m/s². Planet B has the same mean density and twice the radius.`,
        [`Find the ratio of planet B’s mass to A’s mass.`, 8, `Volume is proportional to radius cubed.`, `MB/MA = 2³ = 8.`],
        [`Find planet B’s surface gravity in m/s².`, 6*n, `Multiply gA by the mass ratio and divide by the radius ratio squared.`, `gB = ${3*n} × 8/4 = ${6*n} m/s².`]
      ];
    }],
    [7, "Account for apparent gravity at the equator", "A scale at the equator supplies a normal force reduced by the centripetal acceleration needed for rotation.", variant => {
      const n = 2 + variant % 4;
      return [
        `At the equator of a spherical rotating planet, the gravitational field is ${n+8} N/kg and the inward acceleration of the surface is 2 m/s². A scale supports a 3 kg body.`,
        [`Find the downward gravitational force magnitude in N.`, 3*(n+8), `Multiply mass by the gravitational field strength.`, `Gravity pulls inward with ${3*(n+8)} N.`],
        [`Find the scale’s reading in N.`, 3*(n+6), `Set gravitational force minus the normal force equal to 3 × 2 N.`, `The scale reads ${3*(n+8)} − 6 = ${3*(n+6)} N.`]
      ];
    }],
    [5, "Apply the shell theorem", "A spherical shell produces zero field inside, and outside acts like a point mass at its centre.", variant => {
      const n = 2 + variant % 4;
      return [
        `A thin uniform spherical shell gives an inward field of ${9*n} N/kg just outside its radius R.`,
        [`Find the field magnitude at R/2 in N/kg.`, 0, `This point is entirely inside the shell.`, `The net field is zero.`],
        [`Find the inward field magnitude at 3R in N/kg.`, n, `Outside the shell use the inverse-square law.`, `g(3R) = ${9*n}/9 = ${n} N/kg.`]
      ];
    }],
    [8, "Read a negative gravitational potential", "With zero potential at infinity, a point mass gives V = −GM/r in J/kg.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spherical planet gives gravitational potential −${12*n} J/kg at radius r outside it.`,
        [`Find the potential in J/kg at radius 3r.`, -4*n, `Potential scales as 1/r while keeping its sign.`, `V(3r) = −${12*n}/3 = −${4*n} J/kg.`],
        [`Find the signed change in potential in J/kg from r to 3r.`, 8*n, `Subtract the initial negative potential from the final one.`, `ΔV = −${4*n} − (−${12*n}) = ${8*n} J/kg.`]
      ];
    }],
    [8, "Add potentials where fields cancel", "Potential is a scalar. Opposite fields can cancel while their negative potentials add.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a midpoint between equal source masses, each contributes −${n} J/kg of potential. The two sources lie on opposite sides of the midpoint.`,
        [`Find the net field magnitude in N/kg.`, 0, `Equal fields point in opposite directions.`, `The fields cancel exactly.`],
        [`Find the total potential in J/kg.`, -2*n, `Add the signed scalar contributions.`, `V = −${n} − ${n} = −${2*n} J/kg.`]
      ];
    }],
    [8, "Find potential inside a shell", "Zero interior field means the potential stays constant at its surface value.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform thin shell has radius ${n} m and GM = ${6*n} m³/s². Use zero potential at infinity.`,
        [`Find the gravitational potential at the centre in J/kg.`, -6, `Inside the shell V equals −GM/R.`, `Vcentre = −${6*n}/${n} = −6 J/kg.`],
        [`Find the work done by gravity on a 2 kg test body moved from the centre to just inside the shell in J.`, 0, `Both points have the same potential.`, `W = −mΔV = 0 J.`]
      ];
    }],
    [8, "Recover the field from a potential slope", "In one dimension, the signed field is the negative spatial derivative of potential.", variant => {
      const n = 2 + variant % 4;
      return [
        `Along a line, V(x) rises uniformly from −${9*n} J/kg at x = 0 m to −${3*n} J/kg at x = 2 m.`,
        [`Find the potential slope in (J/kg)/m.`, 3*n, `Divide the positive potential change by the distance.`, `ΔV/Δx = ${6*n}/2 = ${3*n} (J/kg)/m.`],
        [`Find the signed x field in N/kg.`, -3*n, `Reverse the sign of the slope.`, `gx = −${3*n} N/kg.`]
      ];
    }],
    [9, "Calculate work for a slow lift", "A slow lift has no net kinetic energy change. External work equals the gravitational potential energy gain.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg body moves slowly outward between two radii where the potential changes from −20 J/kg to −5 J/kg.`,
        [`Find the external work in J.`, 15*n, `Multiply mass by the increase in potential per unit mass.`, `Wext = ${n} × 15 = ${15*n} J.`],
        [`Find the signed work done by gravity in J.`, -15*n, `Gravity’s work is the negative change in gravitational potential energy.`, `Wg = −${15*n} J.`]
      ];
    }],
    [9, "Calculate escape speed from energy", "At the escape threshold, kinetic energy just cancels the negative gravitational potential energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a launch point outside a planet, GM/r = ${2*n*n} m²/s². The escaping object has mass 3 kg. Ignore drag.`,
        [`Find the minimum kinetic energy needed to escape in J.`, 6*n*n, `Multiply GM/r by the object’s mass.`, `Kmin = 3 × ${2*n*n} = ${6*n*n} J.`],
        [`Find the escape speed in m/s.`, 2*n, `Set ½mv² = GMm/r and cancel the object’s mass.`, `vesc = √${4*n*n} = ${2*n} m/s.`]
      ];
    }],
    [11, "Find remaining speed far away", "Above escape speed, positive total mechanical energy becomes kinetic energy at very large distance.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object leaves an isolated planet at 5 m/s from a point where escape speed is 4 m/s. Its mass is ${n} kg.`,
        [`Find its total mechanical energy in J.`, 4.5*n, `Use ½m(vlaunch² − vesc²).`, `E = ½ × ${n} × (25 − 16) = ${4.5*n} J.`],
        [`Find its asymptotic speed in m/s.`, 3, `At infinity, potential energy tends to zero.`, `½ × ${n} × v∞² = ${4.5*n}, so v∞ = 3 m/s.`]
      ];
    }],
    [9, "Find the turning radius of a radial launch", "For an outward radial launch below escape speed, the speed is zero at the farthest point.", variant => {
      const n = 2 + variant % 4;
      return [
        `A body launches radially out from the surface of a planet of radius ${n} thousand km. Write the surface radius as R. The launch speed satisfies v² = GM/R. Ignore drag.`,
        [`Find the total mechanical energy divided by GMm/R.`, -0.5, `At launch, the kinetic term is ½ and the potential term is −1 in those units.`, `E/(GMm/R) = ½ − 1 = −0.5.`],
        [`Find the maximum altitude above the surface in thousand km.`, n, `At the farthest point, −GMm/rmax equals the launch energy.`, `rmax = 2R, so altitude is R = ${n} thousand km.`]
      ];
    }],
    [13, "Find a circular orbital speed", "Gravity supplies the centripetal acceleration, so v² = GM/r.", variant => {
      const n = 2 + variant % 4;
      return [
        `A satellite follows a circular orbit of radius ${n} million m. The planet’s GM is ${4*n} million m³/s².`,
        [`Find the satellite’s orbital speed in m/s.`, 2, `The factors of one million cancel in GM/r.`, `v = √4 = 2 m/s.`],
        [`Find the orbital speed squared in m²/s² at four times the original radius.`, 1, `Quadrupling radius divides GM/r by four.`, `The new v² is 4/4 = 1 m²/s².`]
      ];
    }],
    [14, "Balance the energy of a circular orbit", "In a circular orbit, potential energy is −2 times kinetic energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A satellite of mass ${n} kg is in circular orbit where GM/r = 12 m²/s².`,
        [`Find orbital kinetic energy in J.`, 6*n, `Use v² = GM/r in ½mv².`, `K = ½ × ${n} × 12 = ${6*n} J.`],
        [`Find total mechanical energy in J.`, -6*n, `Add the negative potential energy −${12*n} J.`, `E = ${6*n} − ${12*n} = −${6*n} J.`]
      ];
    }],
    [15, "Compare binding energies at different radii", "Binding energy is the amount needed to take a bound orbit to zero total energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A satellite in a circular orbit at radius r has binding energy ${8*n} J. After a transfer it is in a circular orbit at 4r.`,
        [`Find its new binding energy in J.`, 2*n, `Binding energy is GMm/(2r), so it scales as 1/r.`, `The outer binding energy is ${8*n}/4 = ${2*n} J.`],
        [`Find the increase in total mechanical energy in J.`, 6*n, `Initial and final total energies are the negatives of their binding energies.`, `ΔE = −${2*n} − (−${8*n}) = ${6*n} J.`]
      ];
    }],
    [12, "Use Kepler’s period law", "For orbits around the same primary, period squared scales as the cube of semimajor axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `An orbit with semimajor axis a has period ${n} years. Another orbit around the same star has semimajor axis 4a.`,
        [`Find the ratio of the outer to inner periods.`, 8, `Take the square root of 4³.`, `Touter/Tinner = √64 = 8.`],
        [`Find the outer period in years.`, 8*n, `Multiply the inner period by 8.`, `Touter = ${8*n} years.`]
      ];
    }],
    [12, "Apply the law of equal areas", "A central gravitational force exerts zero torque about the primary, so orbital area is swept at a constant rate.", variant => {
      const n = 2 + variant % 4;
      return [
        `An orbit sweeps area ${3*n} square units in 4 days. On a different part of the same orbit it sweeps ${9*n} square units.`,
        [`Find the areal rate in square units per day.`, 3*n/4, `Divide the first area by its time.`, `Areal rate = ${3*n}/4 square units/day.`],
        [`Find the time for the second arc in days.`, 12, `Divide its area by the same areal rate.`, `Three times the area takes three times the time, or 12 days.`]
      ];
    }],
    [15, "Compare speeds at opposite ends of an ellipse", "At closest and farthest approach, velocity is perpendicular to the radius and rv is constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `A planet’s closest distance to its star is ${n} distance units and its farthest is ${3*n} units. Its speed at closest approach is 12 km/s.`,
        [`Find the farthest speed in km/s.`, 4, `Conserve the product of distance and tangential speed.`, `vfar = 12 × ${n}/${3*n} = 4 km/s.`],
        [`Find the semimajor axis in the same distance units.`, 2*n, `Average the closest and farthest distances.`, `a = (${n} + ${3*n})/2 = ${2*n} units.`]
      ];
    }],
    [14, "Match a stationary orbit to a rotating planet", "A geostationary-style orbit is circular, equatorial and prograde, with the planet’s spin period.", variant => {
      const n = 2 + variant % 4;
      return [
        `A planet rotates in ${8*n} hours. A circular equatorial prograde reference satellite has a period of ${n} hours at radius r.`,
        [`Find the desired synchronous orbital period in hours.`, 8*n, `A stationary position over longitude needs the same angular speed as the surface.`, `The orbit must take ${8*n} hours per revolution.`],
        [`Find the synchronous radius divided by r.`, 4, `Kepler’s law gives radius ratio as period ratio to the 2/3 power.`, `rsync/r = 8^(2/3) = 4.`]
      ];
    }],
    [16, "Explain weightlessness in orbit", "A freely orbiting astronaut and spacecraft share the same gravitational acceleration, leaving no supporting force.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${10*n} kg astronaut is in a spacecraft in free circular orbit where the inward field is 4 N/kg. Assume no contact force from straps or controls.`,
        [`Find the true gravitational force magnitude in N.`, 40*n, `Multiply mass by the local field.`, `The true gravitational force is ${10*n} × 4 = ${40*n} N.`],
        [`Find the reading in N of a support scale under the astronaut as both orbit together.`, 0, `The scale need not supply any part of the inward force to keep up with the astronaut.`, `There is no normal force between them and the reading is zero.`]
      ];
    }],
    [16, "Solve a mutual circular orbit", "Two masses orbit their common centre of mass with one angular speed. Their gravitational separation is their full distance apart.", variant => {
      const n = 2 + variant % 4;
      return [
        `Stars of masses M and 3M are separated by ${4*n} million km in circular orbits. Let μ = GM for the lighter star.`,
        [`Find the lighter star’s orbital radius about the common centre in million km.`, 3*n, `The centre is three quarters of the way from the lighter star toward the heavier one.`, `The lighter star’s orbital radius is ${4*n} × 3/4 = ${3*n} million km.`],
        [`Give the dimensionless value of ω²d³/μ, where d is their full separation.`, 4, `Set the lighter star’s centripetal acceleration ω²(3d/4) equal to 3μ/d².`, `This gives ω² = 4μ/d³, hence the ratio is 4.`]
      ];
    }]
  ]
};
