// Original guided problems based on the ALLEN System of Particles module.
(window.KgPhysicalCourses ||= {})['p-centre-of-mass-collisions'] = {
  name: "Centre of Mass and Collisions",
  source: "ALLEN · System of Particles",
  lessons: [
    [23, "Find the midpoint of equal masses", "Equal masses have their centre of mass halfway between their positions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two identical beads lie on the x-axis at x = 0 m and x = ${4*n} m.`,
        [`Find the centre-of-mass position in m.`, 2*n, `Average the positions because the masses are equal.`, `xcm = (0 + ${4*n})/2 = ${2*n} m.`],
        [`Find the new centre position in m if both beads are shifted 3 m right.`, 2*n+3, `A common translation shifts the centre by the same amount.`, `The new centre is at ${2*n} + 3 = ${2*n+3} m.`]
      ];
    }],
    [23, "Weight each position by mass", "The centre of mass lies closer to the heavier body.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 1 kg bead sits at x = 0 m and a 3 kg bead at x = ${4*n} m.`,
        [`Find the centre-of-mass position in m.`, 3*n, `Divide the sum of mass times position by total mass.`, `xcm = (1 × 0 + 3 × ${4*n})/4 = ${3*n} m.`],
        [`Find the distance from the heavier bead to the centre in m.`, n, `Subtract the centre position from the right bead position.`, `The separation is ${4*n} − ${3*n} = ${n} m.`]
      ];
    }],
    [24, "Use positions on both sides of an origin", "Positions enter the weighted average with their signs.", variant => {
      const n = 2 + variant % 4;
      return [
        `Masses ${n} kg and ${2*n} kg sit at x = −6 m and x = 3 m respectively.`,
        [`Find the signed contribution of the left bead to the mass moment in kg·m.`, -6*n, `Multiply its mass by its signed position.`, `The left contribution is ${n} × (−6) = −${6*n} kg·m.`],
        [`Find xcm in m.`, 0, `The right bead gives an equal positive mass moment.`, `The total moment is zero, so xcm = 0 m.`]
      ];
    }],
    [24, "Find the centre in two dimensions", "Use the same mass weights independently on each coordinate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg mass is at (0, 0) m, a ${2*n} kg mass at (6, 0) m and a ${3*n} kg mass at (0, 4) m.`,
        [`Find xcm in m.`, 2, `Only the second mass contributes to the x moment.`, `xcm = ${2*n} × 6/${6*n} = 2 m.`],
        [`Find ycm in m.`, 2, `Only the third mass contributes to the y moment.`, `ycm = ${3*n} × 4/${6*n} = 2 m.`]
      ];
    }],
    [25, "Use symmetry before doing arithmetic", "Uniform pieces can each be represented by a point mass at their own centre.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two thin uniform rods have equal mass. One extends from the origin to (${4*n}, 0) m and the other to (0, ${2*n}) m.`,
        [`Find the combined xcm in m.`, n, `The rod centres are x = ${2*n} and x = 0 m.`, `The average is ${n} m.`],
        [`Find the combined ycm in m.`, n/2, `The rod centres are y = 0 and y = ${n} m.`, `Their average is ${n/2} m.`]
      ];
    }],
    [24, "Integrate a nonuniform rod", "Replace sums by integrals with dm = λ(x) dx when density changes smoothly.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rod runs from x = 0 to x = 3 m, with linear density λ(x) = ${n}x kg/m for x in metres.`,
        [`Find the rod’s mass in kg.`, 4.5*n, `Integrate the density over its length.`, `M = ${n} × 3²/2 = ${4.5*n} kg.`],
        [`Find its xcm in m.`, 2, `Integrate x times density, then divide by mass.`, `The first moment is ${9*n} kg·m, so xcm = ${9*n}/${4.5*n} = 2 m.`]
      ];
    }],
    [26, "Locate the centre of a semicircular wire", "Symmetric halves cancel horizontal moments. For a uniform wire the mean vertical coordinate follows from averaging r sin θ over the arc.", variant => {
      const n = 2 + variant % 4;
      return [
        `A thin uniform semicircular wire of radius ${n} m lies above the x-axis with the centre of its parent circle at the origin.`,
        [`Find xcm in m.`, 0, `Mirror points on the wire have opposite x positions.`, `xcm = 0 m.`],
        [`Give ycm to four significant figures in m.`, 2*n/Math.PI, `Average r sin θ from 0 to π, which gives 2r/π.`, `ycm = ${2*n}/π m ≈ ${(2*n/Math.PI).toPrecision(4)} m.`]
      ];
    }],
    [29, "Subtract a cut-out from the whole", "Use negative mass at the removed piece’s original centre when computing the remaining mass moment.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform rectangular plate of mass ${6*n} kg has its centre at x = 0. A hole removes a piece of mass ${2*n} kg whose centre was x = +3 m.`,
        [`Find the remaining mass in kg.`, 4*n, `Take the removed mass away from the original mass.`, `Mremaining = ${6*n} − ${2*n} = ${4*n} kg.`],
        [`Find the signed xcm of the remaining plate in m.`, -1.5, `Subtract the removed positive mass moment from the original zero moment.`, `xcm = −(${2*n} × 3)/${4*n} = −1.5 m.`]
      ];
    }],
    [30, "Find centre-of-mass velocity", "Divide total momentum by total mass to obtain centre-of-mass velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moves right at 8 m/s and a ${3*n} kg cart moves left at 4 m/s. Right is positive.`,
        [`Find the signed total momentum in kg·m/s.`, -4*n, `Add the momenta with their signed velocities.`, `P = ${8*n} − ${12*n} = −${4*n} kg·m/s.`],
        [`Find the signed centre-of-mass velocity in m/s.`, -1, `Divide the momentum by ${4*n} kg.`, `vcm = −1 m/s.`]
      ];
    }],
    [30, "Change to the centre-of-mass frame", "Subtract the centre-of-mass velocity from each ground-frame velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg mass has velocity +10 m/s and a ${2*n} kg mass has velocity +1 m/s along the same line.`,
        [`Find the ground-frame centre-of-mass velocity in m/s.`, 4, `Compute the mass-weighted average.`, `vcm = (${10*n} + ${2*n})/${3*n} = 4 m/s.`],
        [`Find the signed velocity of the heavier mass in the centre-of-mass frame in m/s.`, -3, `Subtract 4 m/s from the heavier mass’s ground velocity.`, `v′ = 1 − 4 = −3 m/s.`]
      ];
    }],
    [32, "Use external force on the entire system", "The acceleration of the centre of mass is net external force divided by total mass.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two carts of masses ${n} kg and ${2*n} kg interact via a spring. The only external horizontal force is ${12*n} N right.`,
        [`Find the rightward acceleration of the centre of mass in m/s².`, 4, `Internal spring forces cancel in the system force sum.`, `acm = ${12*n}/${3*n} = 4 m/s².`],
        [`Find the increase in rightward system momentum after 2 s of that force in kg·m/s.`, 24*n, `Multiply external force by the time for which it acts.`, `ΔP = ${12*n} × 2 = ${24*n} kg·m/s.`]
      ];
    }],
    [34, "Use a fixed centre to track a moving platform", "Without external horizontal force, an initially stationary system keeps its horizontal centre fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A person of mass ${2*n} kg walks 6 m to the right relative to a platform of mass ${4*n} kg on a frictionless floor. Right is positive.`,
        [`Find the signed platform displacement relative to the floor in m.`, -2, `If the platform moves by X, the person moves by X + 6. Set the total mass moment change to zero.`, `${4*n}X + ${2*n}(X + 6) = 0 gives X = −2 m.`],
        [`Find the signed displacement of the person relative to the floor in m.`, 4, `Add the displacement relative to the platform to the platform displacement.`, `The person moves 6 − 2 = 4 m right.`]
      ];
    }],
    [1, "Calculate impulse from a constant force", "Impulse of a constant force is force times elapsed time.", variant => {
      const n = 2 + variant % 4;
      return [
        `The only horizontal force on a ${n} kg cart is 12 N to the right for 0.5 s. The cart starts from rest.`,
        [`Find its horizontal impulse in N·s.`, 6, `Multiply the constant force by its duration.`, `J = 12 × 0.5 = 6 N·s.`],
        [`Find the cart’s final speed in m/s.`, 6/n, `The impulse is the cart’s momentum gain.`, `v = 6/${n} m/s.`]
      ];
    }],
    [2, "Read signed impulse from a graph", "Impulse is signed area under a force–time graph.", variant => {
      const n = 2 + variant % 4;
      return [
        `A net force first rises linearly from zero to ${6*n} N in 2 s. It then stays at −${2*n} N for 2 s. Positive is rightward.`,
        [`Find the impulse in the first 2 s in N·s.`, 6*n, `Use the area of the triangle.`, `Jfirst = ½ × 2 × ${6*n} = ${6*n} N·s.`],
        [`Find the total impulse over the 4 s in N·s.`, 2*n, `Add the negative rectangle for the last 2 s.`, `Jtotal = ${6*n} − ${4*n} = ${2*n} N·s.`]
      ];
    }],
    [2, "Reverse velocity in a contact", "Subtract initial signed momentum from final signed momentum.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball of mass ${n} kg approaches a wall at +5 m/s and rebounds at −3 m/s. The contact lasts 0.2 s.`,
        [`Find the signed net impulse in N·s.`, -8*n, `The change in velocity is −3 − 5.`, `J = ${n} × (−8) = −${8*n} N·s.`],
        [`Find the signed average net force during the contact in N.`, -40*n, `Divide impulse by the contact duration.`, `Favg = −${8*n}/0.2 = −${40*n} N.`]
      ];
    }],
    [8, "Separate two carts with a spring", "An internal spring changes the carts’ individual momenta by equal and opposite amounts.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two carts of masses ${n} kg and ${3*n} kg start at rest on a smooth track. A released spring sends the lighter cart right at 6 m/s. Right is positive.`,
        [`Find the impulse on the heavier cart in N·s.`, -6*n, `The lighter cart gained +${6*n} kg·m/s.`, `The heavier cart gains −${6*n} N·s of impulse.`],
        [`Find the signed final velocity of the heavier cart in m/s.`, -2, `Divide its momentum by its mass.`, `v = −${6*n}/${3*n} = −2 m/s.`]
      ];
    }],
    [34, "Track momentum when there is external impulse", "Momentum changes only by the external impulse on the chosen system.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two carts moving along x have a combined mass of ${3*n} kg and an initial total momentum of +${12*n} kg·m/s. An external brake exerts an impulse of −${6*n} N·s on the pair while they interact.`,
        [`Find the final total momentum in kg·m/s.`, 6*n, `Add the signed external impulse to initial total momentum.`, `Pf = ${12*n} − ${6*n} = ${6*n} kg·m/s.`],
        [`Find the final centre-of-mass velocity in m/s.`, 2, `Divide by total mass.`, `vcm = ${6*n}/${3*n} = 2 m/s.`]
      ];
    }],
    [14, "Solve a collision where carts stick", "In a perfectly inelastic collision the bodies have a shared final velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moving right at 9 m/s collides with and sticks to a stationary ${2*n} kg cart. External horizontal impulse is negligible.`,
        [`Find their shared speed in m/s.`, 3, `Conserve total horizontal momentum.`, `v = ${9*n}/${3*n} = 3 m/s.`],
        [`Find the kinetic energy lost in J.`, 27*n, `Compute initial and final kinetic energies using the individual and combined masses respectively.`, `The loss is ${40.5*n} − ${13.5*n} = ${27*n} J.`]
      ];
    }],
    [14, "Stick after opposite approaches", "Use signed momenta to decide which direction a stuck pair moves.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moving right at 3 m/s and a ${2*n} kg cart moving left at 6 m/s collide and stick on a smooth straight track. Right is positive.`,
        [`Find their total signed momentum in kg·m/s.`, -9*n, `The second cart has both negative velocity and larger mass.`, `P = ${3*n} − ${12*n} = −${9*n} kg·m/s.`],
        [`Find their shared signed velocity in m/s.`, -3, `Divide the conserved momentum by total mass.`, `v = −${9*n}/${3*n} = −3 m/s.`]
      ];
    }],
    [15, "Exchange velocity in an elastic collision of equals", "In a one-dimensional elastic collision between equal masses, momentum and restitution imply the velocities exchange.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two ${n} kg pucks collide head-on along a straight line, A initially moving at +7 m/s and B at −2 m/s. Their collision is elastic.`,
        [`Find A’s final signed velocity in m/s.`, -2, `A takes B’s original velocity.`, `vA = −2 m/s.`],
        [`Find A’s signed impulse in N·s.`, -9*n, `Take its mass times the change of velocity.`, `JA = ${n} × (−2 − 7) = −${9*n} N·s.`]
      ];
    }],
    [15, "Apply restitution to unequal masses", "Use vB − vA = e(uA − uB) together with momentum conservation along the impact line.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moving right at 8 m/s hits a stationary ${3*n} kg cart head-on. The collision is elastic. Right is positive.`,
        [`Find the final separation speed in m/s.`, 8, `The elastic coefficient is 1.`, `vB − vA = 1 × 8 = 8 m/s.`],
        [`Find A’s final signed velocity in m/s.`, -4, `Substitute vB = vA + 8 into vA + 3vB = 8.`, `4vA + 24 = 8, so vA = −4 m/s and vB = +4 m/s.`]
      ];
    }],
    [14, "Solve a partially elastic collision", "The separation speed is smaller than approach speed when restitution is between zero and one.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moving right at 12 m/s catches a ${2*n} kg cart moving right at 3 m/s. The coefficient of restitution is 2/3. Ignore external impulse.`,
        [`Find the final separation speed in m/s.`, 6, `Multiply the approach speed 12 − 3 by 2/3.`, `vB − vA = 6 m/s.`],
        [`Find B’s final rightward speed in m/s.`, 8, `Use vA = vB − 6 in vA + 2vB = 18.`, `3vB − 6 = 18, so vB = 8 m/s. A leaves at 2 m/s.`]
      ];
    }],
    [13, "Find restitution from measured speeds", "For head-on impact, divide the final speed of separation by the initial speed of approach.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moving right at 8 m/s hits a stationary cart of the same mass. A leaves at 2 m/s right and B at 6 m/s right.`,
        [`Find e.`, 0.5, `Separation speed is 6 − 2, and approach speed is 8.`, `e = 4/8 = 0.5.`],
        [`Find the kinetic energy lost in J.`, 12*n, `Compare ½m × 8² with ½m × (2² + 6²).`, `The loss is ${32*n} − ${20*n} = ${12*n} J.`]
      ];
    }],
    [18, "Bounce obliquely from a smooth wall", "A smooth wall changes the normal velocity according to restitution. The tangential component stays the same.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg ball approaches a smooth vertical wall with velocity components 6 m/s toward the wall and 4 m/s upward. Restitution is 0.5.`,
        [`Find the speed component away from the wall just after impact in m/s.`, 3, `Multiply the incoming normal speed by e.`, `The outgoing normal speed is 0.5 × 6 = 3 m/s.`],
        [`Find the ball’s outgoing speed in m/s.`, 5, `Combine the 3 m/s normal and 4 m/s tangential components.`, `The 3–4–5 ratio gives 5 m/s.`]
      ];
    }],
    [16, "Transfer normal momentum in an oblique impact", "For two smooth spheres, tangential velocities are unchanged and restitution applies only along the common normal.", variant => {
      const n = 2 + variant % 4;
      return [
        `Identical smooth spheres each have mass ${n} kg. At impact A’s velocity is 6 m/s along the common normal toward stationary B and 8 m/s tangentially. The impact is elastic.`,
        [`Find B’s outgoing speed in m/s.`, 6, `Equal masses exchange normal components. B has no tangential speed.`, `B acquires A’s 6 m/s normal component.`],
        [`Find A’s outgoing speed in m/s.`, 8, `A loses its normal component but keeps its tangent velocity.`, `A continues tangentially at 8 m/s.`]
      ];
    }],
    [45, "Conserve momentum along two axes", "With negligible external horizontal impulse, conserve the two horizontal momentum components independently.", variant => {
      const n = 2 + variant % 4;
      return [
        `On a smooth horizontal floor, a ${n} kg cart moving 6 m/s east collides and locks with a ${n} kg cart moving 8 m/s north.`,
        [`Find the east component of the joined velocity in m/s.`, 3, `Divide the initial east momentum by the combined mass.`, `vx = ${6*n}/${2*n} = 3 m/s.`],
        [`Find the joined speed in m/s.`, 5, `The north component is 8/2 = 4 m/s.`, `Combine the perpendicular components to get 5 m/s.`]
      ];
    }],
    [18, "Link a vertical bounce to height", "In a bounce with a fixed floor, the ratio of rise height to drop height is e² when drag is negligible.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball of mass ${n} kg dropped from rest at 5 m rebounds to a height of 1.25 m. Ignore contact-time weight impulse and drag. Use g = 10 m/s² and take up as positive.`,
        [`Find e.`, 0.5, `The speed ratio is the square root of the height ratio.`, `e = √(1.25/5) = 0.5.`],
        [`Find the floor’s upward impulse in N·s.`, 15*n, `The ball arrives at −10 m/s and leaves at +5 m/s.`, `J = ${n} × (5 − (−10)) = ${15*n} N·s.`]
      ];
    }],
    [36, "Split kinetic energy in the centre-of-mass frame", "Total kinetic energy is the energy of centre-of-mass translation plus kinetic energy measured in that frame.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart has ground velocity +7 m/s and a ${3*n} kg cart has velocity +3 m/s.`,
        [`Find the kinetic energy of centre-of-mass translation in J.`, 32*n, `First find vcm = (7 + 3 × 3)/4 = 4 m/s.`, `Ktranslation = ½ × ${4*n} × 4² = ${32*n} J.`],
        [`Find the kinetic energy in the centre-of-mass frame in J.`, 6*n, `The velocity components in that frame are +3 m/s and −1 m/s.`, `Krelative = ½ × ${n} × 3² + ½ × ${3*n} × 1² = ${6*n} J.`]
      ];
    }],
    [36, "Compare energy loss through relative speed", "When momentum is conserved, only the kinetic energy of relative motion changes. For a head-on collision it scales by e².", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moving at 6 m/s hits a stationary ${3*n} kg cart head-on. The restitution coefficient is 1/3 and external impulse is negligible.`,
        [`Find the reduced mass in kg.`, 0.75*n, `Multiply the masses and divide by their sum.`, `μ = (${n} × ${3*n})/${4*n} = ${0.75*n} kg.`],
        [`Find the kinetic energy lost in J.`, 12*n, `The approach and separation speeds are 6 and 2 m/s. Use ½μ(6² − 2²).`, `The energy loss is ½ × ${0.75*n} × 32 = ${12*n} J.`]
      ];
    }],
    [45, "Combine a sticking collision with a spring", "Treat the short sticking collision with momentum and the later spring compression with energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moving at 8 m/s sticks to a stationary ${3*n} kg cart on a smooth track. They then hit an ideal spring of stiffness ${16*n} N/m fixed ahead of them.`,
        [`Find their common speed before touching the spring in m/s.`, 2, `Conserve momentum during the collision only.`, `v = ${8*n}/${4*n} = 2 m/s.`],
        [`Find the maximum spring compression in m.`, 1, `At maximum compression all of the pair’s post-impact kinetic energy is stored in the spring.`, `½ × ${4*n} × 2² = ½ × ${16*n} × x² gives x = 1 m.`]
      ];
    }]
  ]
};
