// Original guided problems based on the flux and potential sections of ALLEN’s Electrostatics module.
(window.KgPhysicalCourses ||= {})['p-gauss-s-law-potential'] = {
  name: 'Gauss’s Law and Potential',
  source: 'ALLEN · Electrostatics',
  lessons: [
    [14, "Start with an area normal", "Flux through a flat patch is EA cos θ, with θ measured between the field and the chosen area normal.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform field of ${6*n} N/C meets a flat patch of area 2 m². Its angle to the chosen normal is 60°.`,
        [`Find the normal field component in N/C.`, 3*n, `Multiply field strength by cos 60°.`, `En = ${6*n}/2 = ${3*n} N/C.`],
        [`Find the signed flux in N·m²/C.`, 6*n, `Multiply the normal component by the area.`, `Φ = ${3*n} × 2 = ${6*n} N·m²/C.`]
      ];
    }],
    [14, "Give flux a sign", "Reversing an area normal reverses flux. A field tangent to a surface contributes no flux.", variant => {
      const n = 2 + variant % 4;
      return [
        `A flat area of ${n} m² lies in a uniform 8 N/C field.`,
        [`Find flux in N·m²/C when the selected normal points directly opposite to the field.`, -8*n, `The angle to the normal is 180°, so the cosine is −1.`, `Φ = −8 × ${n} = −${8*n} N·m²/C.`],
        [`Find flux in N·m²/C when the patch is turned so the field lies in its plane.`, 0, `A tangent field is perpendicular to the normal.`, `There is zero normal component and zero flux.`]
      ];
    }],
    [19, "Add the flux of a closed box", "For a uniform field through a box, entrance and exit fluxes have opposite signs and cancel.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform field of ${5*n} N/C points right through a rectangular box. Each left and right face has area 3 m², and the field is tangent to the other faces.`,
        [`Find signed outward flux through the left face in N·m²/C.`, -15*n, `The left outward normal points left.`, `Φleft = −${5*n} × 3 = −${15*n} N·m²/C.`],
        [`Find net outward flux through the box in N·m²/C.`, 0, `The right face contributes the equal positive amount.`, `The total is zero.`]
      ];
    }],
    [16, "Use the signed enclosed charge", "Gauss’s law gives total outward flux Φ = Qenclosed/ε₀ for any closed surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A closed surface encloses charge totaling −${2*n} nC. Treat the vacuum permittivity as ε₀.`,
        [`Give the net outward flux multiplied by ε₀, in nC.`, -2*n, `Multiplying Gauss’s law by ε₀ leaves enclosed charge.`, `ε₀Φ = −${2*n} nC.`],
        [`Give the new ε₀Φ in nC after +${5*n} nC is moved inside the surface.`, 3*n, `Add the signed enclosed charges.`, `ε₀Φ = −${2*n} + ${5*n} = +${3*n} nC.`]
      ];
    }],
    [17, "Distinguish enclosed and external charges", "An external charge can change the field on a surface while contributing zero net flux through the closed surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hollow Gaussian box surrounds +${n} nC. Another charge +${5*n} nC is outside the box.`,
        [`Give ε₀ times net outward flux in nC.`, n, `Count only the enclosed charge.`, `ε₀Φ = ${n} nC.`],
        [`Find ε₀ times net outward flux in nC after the outside charge is moved inside.`, 6*n, `Both charges now count in the enclosed total.`, `ε₀Φ = ${n} + ${5*n} = ${6*n} nC.`]
      ];
    }],
    [19, "Compare entrance and exit in a varying field", "For a rectangular box whose field points along x and depends only on x, net flux is the right-face contribution minus the left-face contribution.", variant => {
      const n = 2 + variant % 4;
      return [
        `A box has faces normal to x of area 2 m². The electric field points right with magnitude ${3*n} N/C at the left face and ${5*n} N/C at the right face. It is tangent to the other faces.`,
        [`Find the signed outward flux through the left face in N·m²/C.`, -6*n, `The left outward normal points opposite to the field.`, `Φleft = −2 × ${3*n} = −${6*n} N·m²/C.`],
        [`Find net outward flux over the entire box in N·m²/C.`, 4*n, `Add the right-face flux of +${10*n} N·m²/C. The other faces contribute zero.`, `Φnet = ${10*n} − ${6*n} = ${4*n} N·m²/C, so net enclosed charge is positive.`]
      ];
    }],
    [18, "Split flux using cubic symmetry", "A point charge at the centre of a cube gives equal flux through its six faces.", variant => {
      const n = 2 + variant % 4;
      return [
        `A point charge +${6*n} nC is at the centre of a cube in vacuum. There are no other charges.`,
        [`Give ε₀ times flux through one face in nC.`, n, `Divide the enclosed charge by six using symmetry.`, `One face contributes ${n} nC in these units.`],
        [`Give ε₀ times total flux in nC if the charge is shifted away from the centre but stays inside.`, 6*n, `Changing position changes the individual face fluxes while enclosed charge stays fixed.`, `The total remains ${6*n} nC.`]
      ];
    }],
    [19, "Choose flux through part of a sphere", "For a sphere centred on one point charge, the normal field has the same magnitude everywhere on its surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sphere of radius ${n} m surrounds a central +12 nC point charge. Only the curved surface is included in each requested fraction.`,
        [`Give ε₀ times flux through one curved hemisphere in nC.`, 6, `One hemisphere subtends half the whole sphere at the charge.`, `Half of 12 nC is 6 nC.`],
        [`Give ε₀ times flux through a spherical patch occupying one eighth of the area in nC.`, 1.5, `At fixed radius and constant normal field, flux scales with area.`, `One eighth of 12 nC is 1.5 nC.`]
      ];
    }],
    [15, "Find the flux through a disc viewed from a point charge", "A disc normal to the source axis subtends a cone. Its outward flux fraction of the point charge’s full flux is (1 − cos θ)/2.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniformly oriented circular disc of radius ${3*n} cm is centred on an axis at distance ${4*n} cm from an isolated +20 nC charge. The disc normal points away from the charge.`,
        [`Find the cosine of the cone half-angle.`, 0.8, `Use the ratio of axis distance to the rim’s distance from the charge.`, `cos θ = ${4*n}/${5*n} = 0.8.`],
        [`Give ε₀ times disc flux in nC.`, 2, `The cone occupies (1 − 0.8)/2 of the full solid angle.`, `ε₀Φdisc = 20 × 0.1 = 2 nC.`]
      ];
    }],
    [17, "Find the field of an infinite sheet", "For an isolated infinite uniformly charged nonconducting sheet, a pillbox has equal flux on both caps, giving E = σ/(2ε₀).", variant => {
      const n = 2 + variant % 4;
      return [
        `An infinite positive sheet lies in the yz-plane. Its uniform surface density satisfies σ/ε₀ = ${8*n} N/C.`,
        [`Find the signed x field on its positive-x side in N/C.`, 4*n, `Split the total pillbox flux between two caps. Here the field points away from the sheet.`, `Ex = +${4*n} N/C.`],
        [`Find the signed x field on its negative-x side in N/C.`, -4*n, `The magnitude is the same and the field still points away.`, `Ex = −${4*n} N/C.`]
      ];
    }],
    [18, "Compare just inside and outside a conductor", "In electrostatic equilibrium the field inside the metal is zero. At a surface, the outward field just outside is σ/ε₀.", variant => {
      const n = 2 + variant % 4;
      return [
        `A smooth conducting surface carries local surface density with σ/ε₀ = ${7*n} N/C.`,
        [`Find the electric field magnitude just inside the metal in N/C.`, 0, `Free charge has already rearranged to electrostatic equilibrium.`, `The interior field is zero.`],
        [`Find the signed outward field just outside in N/C.`, 7*n, `Only the exterior face contributes to the pillbox flux.`, `En = +${7*n} N/C.`]
      ];
    }],
    [21, "Use a cylindrical Gaussian surface for a line charge", "For an infinite uniform line charge, only the curved side carries outward flux and E = λ/(2πε₀r).", variant => {
      const n = 2 + variant % 4;
      return [
        `An infinite positively charged wire produces a radial field of ${12*n} N/C at distance 1 m from its axis.`,
        [`Find the field magnitude at 3 m in N/C.`, 4*n, `For the line charge the field falls as 1/r.`, `E = ${12*n}/3 = ${4*n} N/C.`],
        [`Give the ratio of fluxes of two coaxial closed cylinders of the same length, radius 3 m to radius 1 m.`, 1, `The larger curved area cancels the field decrease. Both enclose the same charge.`, `The net fluxes are equal, so the ratio is 1.`]
      ];
    }],
    [20, "Use spherical symmetry outside a conductor", "Outside an isolated spherical conductor in vacuum, the field equals the field of its net charge concentrated at its centre.", variant => {
      const n = 2 + variant % 4;
      return [
        `A conducting sphere with radius R has positive surface field magnitude ${16*n} N/C. No other charges are present.`,
        [`Find the field at radius R/2 in N/C.`, 0, `That point lies within the conducting metal.`, `The field there is zero.`],
        [`Find the radial field magnitude at radius 4R in N/C.`, n, `Outside, the field scales as 1/r².`, `E(4R) = ${16*n}/16 = ${n} N/C.`]
      ];
    }],
    [21, "Find the field inside a uniformly charged solid sphere", "For a uniform volume charge, enclosed charge increases as r³. Dividing by Gaussian area makes the interior field proportional to r.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniformly charged nonconducting sphere has radius R and surface field magnitude ${8*n} N/C.`,
        [`Find field magnitude at R/4 in N/C.`, 2*n, `Inside the sphere, the field is one quarter of its surface magnitude at R/4.`, `E(R/4) = ${8*n}/4 = ${2*n} N/C.`],
        [`Find field magnitude at 2R in N/C.`, 2*n, `Outside, use the entire charge and inverse-square scaling.`, `E(2R) = ${8*n}/4 = ${2*n} N/C.`]
      ];
    }],
    [38, "Count induced charges around a cavity", "A closed Gaussian surface lying in the conductor around a cavity has zero flux. Hence the cavity charge and inner-surface charge sum to zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `An isolated conducting shell has net charge +${3*n} nC. A charge +${2*n} nC is placed inside its cavity without touching the shell.`,
        [`Find the charge induced on the inner cavity surface in nC.`, -2*n, `The inner-surface charge cancels the enclosed cavity charge for a surface in the metal.`, `Qinner = −${2*n} nC.`],
        [`Find the charge on the outer surface in nC.`, 5*n, `Inner and outer charges must add to the shell’s original net charge.`, `Qouter = ${3*n} − (−${2*n}) = ${5*n} nC.`]
      ];
    }],
    [24, "Read the sign of electric potential", "For a point charge with V = 0 at infinity, potential is kq/r and carries the source charge’s sign.", variant => {
      const n = 2 + variant % 4;
      return [
        `A source charge −${2*n} nC sits in vacuum. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find potential at distance 3 m in V.`, -6*n, `Divide the signed charge contribution by radius.`, `V = 9 × (−${2*n})/3 = −${6*n} V.`],
        [`Find the change in potential on moving from 3 m to 6 m in V.`, 3*n, `At twice the radius the potential is −${3*n} V. Subtract the initial value.`, `ΔV = −${3*n} − (−${6*n}) = +${3*n} V.`]
      ];
    }],
    [23, "Add electric potentials as scalars", "Signed electric potentials add directly, even when the corresponding fields point in different directions.", variant => {
      const n = 2 + variant % 4;
      return [
        `A point is 2 m from a +${4*n} nC charge and 1 m from a −${n} nC charge. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find the positive charge’s potential contribution in V.`, 18*n, `Use kq/r and convert nC to C.`, `V₊ = 9 × ${4*n}/2 = ${18*n} V.`],
        [`Find the total potential in V.`, 9*n, `The negative source contributes −${9*n} V.`, `Vtotal = ${18*n} − ${9*n} = ${9*n} V.`]
      ];
    }],
    [31, "Separate zero potential from zero field", "At the midpoint of equal opposite charges, their scalar potentials cancel even while their fields add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Charges +${n} nC and −${n} nC lie at x = −1 m and x = +1 m. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find the potential at the midpoint in V.`, 0, `Both distances are equal and the signed charges are opposite.`, `V = +${9*n} − ${9*n} = 0 V.`],
        [`Find the signed x field at the midpoint in N/C.`, 18*n, `The field points away from the positive charge and toward the negative one, both rightward.`, `Ex = ${9*n} + ${9*n} = ${18*n} N/C.`]
      ];
    }],
    [26, "Connect a voltage change to work", "For a charge q, potential energy change is qΔV, and work by the electrostatic force is −qΔV.", variant => {
      const n = 2 + variant % 4;
      return [
        `A charge +${n} μC moves from 30 V to 10 V.`,
        [`Find its potential energy change in μJ.`, -20*n, `The potential change is 10 − 30 = −20 V.`, `ΔU = ${n} × (−20) = −${20*n} μJ.`],
        [`Find the work done by the electric force in μJ.`, 20*n, `Electrostatic work is the negative of ΔU.`, `Welectric = +${20*n} μJ.`]
      ];
    }],
    [26, "Track a negative charge moving to higher potential", "A negative charge loses potential energy as it moves toward greater potential.", variant => {
      const n = 2 + variant % 4;
      return [
        `A −${n} μC particle moves from 5 V to 15 V in a static field.`,
        [`Find the signed potential energy change in μJ.`, -10*n, `Use the negative charge and positive ΔV.`, `ΔU = (−${n}) × 10 = −${10*n} μJ.`],
        [`Find the gain in kinetic energy in μJ if only the electric force works.`, 10*n, `The kinetic energy gained equals the potential energy lost.`, `ΔK = ${10*n} μJ.`]
      ];
    }],
    [27, "Move along an equipotential", "An equipotential surface has zero potential difference between any two points on it. Its local tangent is perpendicular to the field when the field is nonzero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A charge of ${n} μC moves between two points on a 50 V equipotential. Then it moves from that surface to a 35 V surface.`,
        [`Find the electric work in μJ during the first move.`, 0, `There is no potential difference on the same surface.`, `W = 0 μJ.`],
        [`Find electric work in μJ during the second move.`, 15*n, `Use q(Vinitial − Vfinal).`, `W = ${n} × (50 − 35) = ${15*n} μJ.`]
      ];
    }],
    [27, "Get the field from the potential gradient", "In electrostatics, Ex = −dV/dx and Ey = −dV/dy.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a region, V(x,y) = ${3*n}x − ${4*n}y volts with coordinates in metres.`,
        [`Find the signed x field in N/C.`, -3*n, `Differentiate with respect to x and reverse the sign.`, `Ex = −${3*n} N/C.`],
        [`Find field magnitude in N/C.`, 5*n, `Ey = +${4*n} N/C. Combine the perpendicular components.`, `The magnitude is ${5*n} N/C.`]
      ];
    }],
    [27, "Use the derivative of a curved potential", "The field is determined by the local slope. A finite potential difference describes an interval instead.", variant => {
      const n = 2 + variant % 4;
      return [
        `Along a line V(x) = ${n}x² + 2 V, with x in metres.`,
        [`Find the signed field along x at x = 3 m in N/C.`, -6*n, `Differentiate the quadratic and apply a minus sign.`, `Ex = −2 × ${n} × 3 = −${6*n} N/C.`],
        [`Find the potential rise from x = 1 m to x = 3 m in V.`, 8*n, `Subtract V(1) from V(3). The constant term cancels.`, `ΔV = ${n} × (9 − 1) = ${8*n} V.`]
      ];
    }],
    [24, "Find the potential of a ring", "On the axis, all elements of a uniformly charged ring lie at the same distance from the observation point, so their scalar contributions use the total charge.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ring of radius 3 m carries +${5*n} nC. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find potential at the ring centre in V.`, 15*n, `The distance from the centre to every element is 3 m.`, `Vcentre = 9 × ${5*n}/3 = ${15*n} V.`],
        [`Find potential on its axis 4 m from the centre in V.`, 9*n, `The distance to each element is then √(3² + 4²) = 5 m.`, `Vaxis = 9 × ${5*n}/5 = ${9*n} V.`]
      ];
    }],
    [26, "Find potential inside a conducting sphere", "The field vanishes inside a conductor, so its potential is constant and equals its surface potential.", variant => {
      const n = 2 + variant % 4;
      return [
        `An isolated positively charged conducting sphere has radius R and surface potential ${12*n} V, with V = 0 at infinity.`,
        [`Find potential at radius R/3 in V.`, 12*n, `Inside the sphere the potential has no spatial gradient.`, `V(R/3) equals the surface value ${12*n} V.`],
        [`Find potential at radius 3R in V.`, 4*n, `Outside the isolated sphere, potential decreases as 1/r.`, `V(3R) = ${12*n}/3 = ${4*n} V.`]
      ];
    }],
    [26, "Compare centre and surface potential in a charged solid", "For a uniformly charged solid sphere, inside potential is (kQ/2R)(3 − r²/R²) when zero is set at infinity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A positive nonconducting sphere has uniform volume charge and surface potential ${8*n} V. Its radius is R.`,
        [`Find its centre potential in V.`, 12*n, `At r = 0 the centre potential is 3/2 of the surface value.`, `Vcentre = 3 × ${8*n}/2 = ${12*n} V.`],
        [`Find potential at r = R/2 in V.`, 11*n, `Use V(r)/Vsurface = (3 − (r/R)²)/2.`, `At half the radius the factor is 11/8, so V = ${11*n} V.`]
      ];
    }],
    [23, "Count pair energies once", "Assembly energy is the sum of kqᵢqⱼ/rᵢⱼ over distinct pairs only.", variant => {
      const n = 2 + variant % 4;
      return [
        `Charges +${n}, +2 and −3 nC occupy the corners of an equilateral triangle of side 1 m. Use k = 9 × 10⁹ N·m²/C².`,
        [`Find the interaction energy of the two positive charges in nJ.`, 18*n, `When both charges are in nC and r is 1 m, k contributes a factor of 9 in nJ.`, `U₊₊ = 9 × ${n} × 2 = ${18*n} nJ.`],
        [`Find the total assembly energy in nJ.`, -9*n-54, `Add the positive pair and the two negative pair energies once each.`, `U = ${18*n} − ${27*n} − 54 = −${9*n+54} nJ.`]
      ];
    }],
    [41, "Share charge between distant connected spheres", "Two conducting spheres connected by a wire reach equal potential. If far apart, each sphere’s potential is approximately kq/R.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two conducting spheres have radii R and 3R and share a total charge +${8*n} nC after being connected. Neglect mutual influence and wire charge.`,
        [`Find the charge on the larger sphere in nC.`, 6*n, `Equal potential makes charge proportional to radius. The larger sphere takes 3/4 of the total.`, `Ql = 3 × ${8*n}/4 = ${6*n} nC.`],
        [`Find the ratio of average surface charge densities, larger to smaller.`, 1/3, `The larger sphere has three times the charge and nine times the area.`, `Its surface density is 3/9 = 1/3 as large.`]
      ];
    }],
    [30, "Rotate a dipole against the field", "Dipole potential energy in a uniform electric field is −pE cos θ. Slow external work equals ΔU.", variant => {
      const n = 2 + variant % 4;
      return [
        `For a dipole in a uniform field, pE = ${4*n} μJ. The dipole starts aligned with the field.`,
        [`Find its initial potential energy in μJ.`, -4*n, `Alignment has cos θ = 1.`, `Uinitial = −${4*n} μJ.`],
        [`Find the slow external work in μJ to rotate it to 120° from the field.`, 6*n, `At 120° the cosine is −1/2. Subtract the initial energy from the new value.`, `Work = +${2*n} − (−${4*n}) = ${6*n} μJ.`]
      ];
    }],
    [31, "Use far-field dipole potential and angle", "For a short dipole at large r, potential is approximately kp cos θ/r². It vanishes in the equatorial plane.", variant => {
      const n = 2 + variant % 4;
      return [
        `At an observation radius much larger than the dipole spacing, its approximate positive axial potential is ${10*n} V.`,
        [`Find the potential at the same radius at 60° from the dipole moment in V.`, 5*n, `Multiply the positive axial value by cos 60°.`, `V = ${10*n}/2 = ${5*n} V.`],
        [`Find the potential at twice the radius on the negative axis in V.`, -2.5*n, `The negative-axis cosine is −1. Doubling r divides the magnitude by four.`, `V = −${10*n}/4 = −${5*n}/2 V.`]
      ];
    }]
  ]
};
