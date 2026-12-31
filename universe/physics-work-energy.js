// Original guided problems based on the ALLEN Work, Power and Energy module.
(window.KgPhysicalCourses ||= {})['p-work-energy-power'] = {
  name: "Work, Energy and Power",
  source: "ALLEN · Work, Power and Energy",
  lessons: [
    [1, "Multiply force by displacement", "For a constant force along straight motion, work equals force times displacement.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cart moves ${n} m to the right while a hand pushes it right with 6 N.`,
        [`Find the work done by the hand in J.`, 6*n, `Multiply 6 N by the distance in the direction of the push.`, `W = 6 × ${n} = ${6*n} J.`],
        [`Find the work in J the same force would do over twice the displacement.`, 12*n, `Keep the force fixed and double the distance.`, `W = 6 × ${2*n} = ${12*n} J.`]
      ];
    }],
    [1, "Recognise zero work", "A force does zero work if it is perpendicular to the displacement.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg tray moves horizontally for 4 m while a hand supports it vertically. Use g = 10 m/s².`,
        [`Find the upward supporting force in N if height is constant.`, 10*n, `There is no vertical acceleration.`, `The supporting force balances weight at ${10*n} N.`],
        [`Find the work done by that force in J.`, 0, `The tray has zero vertical displacement.`, `The supporting force is perpendicular to motion, so W = 0 J.`]
      ];
    }],
    [2, "Give opposing forces negative work", "Force opposite to displacement does negative work.", variant => {
      const n = 2 + variant % 4;
      return [
        `A block slides ${n} m right. The applied push is 9 N right and friction is 4 N left.`,
        [`Find the work done by friction in J.`, -4*n, `Use the signed component along the rightward displacement.`, `Wf = −4 × ${n} = −${4*n} J.`],
        [`Find the net horizontal work in J.`, 5*n, `Add the signed work of the push and friction.`, `Wnet = (9 − 4) × ${n} = ${5*n} J.`]
      ];
    }],
    [2, "Project a slanted force", "Use only the component of force parallel to displacement.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rope pulls a crate at angle θ above the horizontal with tension ${5*n} N and cos θ = 0.8. The crate moves 3 m horizontally in the direction of the pull’s horizontal component.`,
        [`Find the force component along motion in N.`, 4*n, `Multiply tension by cos θ.`, `Fx = ${5*n} × 0.8 = ${4*n} N.`],
        [`Find the work done by the rope in J.`, 12*n, `Multiply the parallel component by 3 m.`, `W = ${4*n} × 3 = ${12*n} J.`]
      ];
    }],
    [5, "Use the dot product", "Add the products of force and displacement components along matching axes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle moves from (1, 1) m to (${n+1}, 3) m under a constant force with Fx = 5 N and Fy = −2 N.`,
        [`Find the work from the x component in J.`, 5*n, `The x displacement is final x minus initial x.`, `Wx = 5 × ${n} = ${5*n} J.`],
        [`Find the total work in J.`, 5*n-4, `The y displacement is +2 m.`, `W = ${5*n} + (−2 × 2) = ${5*n-4} J.`]
      ];
    }],
    [5, "Use endpoints for constant force", "For the same constant force, detours do not affect the total dot product with displacement.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle walks ${n} m east, 4 m north and then ${n} m west. A constant force of 3 N east and 2 N north acts throughout.`,
        [`Find the work along the final west leg in J.`, -3*n, `The east component opposes displacement on that leg.`, `Wwest = −3 × ${n} = −${3*n} J.`],
        [`Find the total work for the three legs in J.`, 8, `The east and west legs cancel. Only the north displacement remains.`, `Wnet = 2 × 4 = 8 J.`]
      ];
    }],
    [3, "Read a force–position graph", "Work equals the signed area under the force versus position graph.", variant => {
      const n = 2 + variant % 4;
      return [
        `From x = 0 to x = 4 m, the force along x rises linearly from zero to ${2*n} N.`,
        [`Find the average force over the distance in N.`, n, `For a straight line, average the endpoint values.`, `Favg = (0 + ${2*n})/2 = ${n} N.`],
        [`Find the work in J.`, 4*n, `Multiply the average force by 4 m, the base of the triangle.`, `W = ½ × 4 × ${2*n} = ${4*n} J.`]
      ];
    }],
    [4, "Add areas above and below zero", "Area below the position axis contributes negative work when x increases.", variant => {
      const n = 2 + variant % 4;
      return [
        `A force is +${3*n} N over the first 2 m, then changes linearly from 0 to −${2*n} N over the next 3 m. The particle moves in increasing x.`,
        [`Find work over the last 3 m in J.`, -3*n, `Use a negative triangle with base 3 m and height ${2*n} N.`, `Wlast = −½ × 3 × ${2*n} = −${3*n} J.`],
        [`Find the total work over all 5 m in J.`, 3*n, `Add the first rectangle’s work of ${6*n} J.`, `Wtotal = ${6*n} − ${3*n} = ${3*n} J.`]
      ];
    }],
    [3, "Integrate a variable force", "Integrate the signed force component over the position interval.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle moves right from x = 1 m to x = 3 m under Fx = ${n}(x² + 1) N, where x is in metres.`,
        [`Find Fx at x = 3 m in N.`, 10*n, `Substitute x = 3 into the force rule.`, `Fx = ${n} × (9 + 1) = ${10*n} N.`],
        [`Find the work from x = 1 to x = 3 in J.`, 32*n/3, `An antiderivative of x² + 1 is x³/3 + x.`, `W = ${n} × ((27 − 1)/3 + (3 − 1)) = ${32*n}/3 J.`]
      ];
    }],
    [7, "Understand kinetic energy", "Translational kinetic energy is ½mv². Doubling speed quadruples it.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cart of mass ${n} kg first moves at 2 m/s east and later at 4 m/s west.`,
        [`Find the initial kinetic energy in J.`, 2*n, `Square speed before multiplying by half the mass.`, `Ki = ½ × ${n} × 2² = ${2*n} J.`],
        [`Find the change in kinetic energy in J.`, 6*n, `Find the new kinetic energy and subtract the old one.`, `Kf − Ki = ${8*n} − ${2*n} = ${6*n} J.`]
      ];
    }],
    [7, "Turn net work into a speed", "The total work on a constant-mass particle equals its change in kinetic energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart has initial speed 3 m/s. All forces together do ${8*n} J of work on it.`,
        [`Find the final kinetic energy in J.`, 12.5*n, `Add the net work to the initial ½mv².`, `Kf = ${4.5*n} + ${8*n} = ${12.5*n} J.`],
        [`Find the final speed in m/s.`, 5, `Use v = √(2Kf/m).`, `v = √25 = 5 m/s.`]
      ];
    }],
    [8, "Find stopping distance by work", "To stop an object, the total negative work must remove its initial kinetic energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A block of mass ${n} kg slides at 6 m/s along a level floor. The only horizontal force is constant friction of ${3*n} N.`,
        [`Find the net work needed to stop it in J.`, -18*n, `The final kinetic energy is zero.`, `ΔK = 0 − ½ × ${n} × 6² = −${18*n} J.`],
        [`Find the stopping distance in m.`, 6, `Equate −friction × distance to the loss in kinetic energy.`, `d = ${18*n}/${3*n} = 6 m.`]
      ];
    }],
    [6, "Compare work in two inertial frames", "The same force can do different work when displacement is measured in different frames.", variant => {
      const n = 2 + variant % 4;
      return [
        `A conveyor moves 2 m/s east at constant speed. A small box is held at a fixed spot on it by a horizontal hand force ${n} N east and an equal friction force west. Compare a 3 s interval.`,
        [`Find the hand’s work in J in the conveyor frame.`, 0, `The held box does not move relative to the conveyor.`, `Wconveyor = 0 J because displacement is zero.`],
        [`Find the hand’s work in J in the ground frame.`, 6*n, `The box moves 6 m east relative to the ground.`, `Wground = ${n} × 6 = ${6*n} J. Friction does equal negative work in this frame.`]
      ];
    }],
    [12, "Link gravity work and potential energy", "With constant g, ΔUg = mgΔh and gravity’s work is −ΔUg.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg bag is raised from a 2 m shelf to a 5 m shelf. Use g = 10 m/s².`,
        [`Find the change in gravitational potential energy in J.`, 30*n, `The height gain is 3 m.`, `ΔUg = ${n} × 10 × 3 = ${30*n} J.`],
        [`Find the work done by gravity in J.`, -30*n, `Gravity acts down while the change of height is up.`, `Wg = −${30*n} J.`]
      ];
    }],
    [11, "Compare a closed route for two forces", "Gravity’s work depends only on height change. Sliding friction depends on path length.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block is pulled around a closed route on a track of total length 9 m. It slides throughout against friction of magnitude 2 N, and returns to its initial height.`,
        [`Find the net work of gravity in J.`, 0, `The gravitational potential energy at the endpoint is unchanged.`, `Wg = 0 J over the closed route.`],
        [`Find the total work of friction in J.`, -18, `Friction is opposite to motion on every segment.`, `Wf = −2 × 9 = −18 J.`]
      ];
    }],
    [14, "Store energy in a spring", "An ideal spring stores ½kx² for displacement x from its natural length.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal spring has k = ${4*n} N/m. Compare it when extended 0.5 m and when compressed 1 m from its natural length.`,
        [`Find the spring energy at 0.5 m extension in J.`, n/2, `Spring energy uses the square of the extension.`, `Us = ½ × ${4*n} × 0.5² = ${n/2} J.`],
        [`Find the spring energy at 1 m compression in J.`, 2*n, `Use x = −1 m and square it.`, `Us = ½ × ${4*n} × 1 = ${2*n} J.`]
      ];
    }],
    [13, "Find the work done by a spring between two stretches", "Spring work equals the initial spring potential energy minus its final value.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spring with k = ${8*n} N/m shortens from extension 1 m to extension 0.5 m while pulling a block.`,
        [`Find the decrease in spring potential energy in J.`, 3*n, `Compute ½k(1² − 0.5²).`, `The stored energy falls from ${4*n} to ${n} J, a decrease of ${3*n} J.`],
        [`Find the work of the spring on the block in J.`, 3*n, `The spring force and block displacement point in the same direction as the spring shortens.`, `The spring transfers ${3*n} J to the block as work.`]
      ];
    }],
    [15, "Use energy on a smooth ramp", "If no nonconservative work acts, the potential energy lost becomes kinetic energy gained.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block starts from rest and follows a smooth track to a point 1.8 m lower. Use g = 10 m/s².`,
        [`Find its final kinetic energy in J.`, 18*n, `The normal force does no work on a fixed smooth track.`, `Kf = mg × 1.8 = ${18*n} J.`],
        [`Find its final speed in m/s.`, 6, `Use v² = 2Kf/m.`, `v = √36 = 6 m/s.`]
      ];
    }],
    [8, "Measure work lost to drag", "Find resistive work by subtracting the work of gravity from the total change in kinetic energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg object drops from rest through 5 m and arrives at speed 8 m/s. Only weight and drag act. Use g = 10 m/s².`,
        [`Find the net work in J.`, 32*n, `The kinetic energy starts at zero.`, `Wnet = ½ × ${n} × 8² = ${32*n} J.`],
        [`Find the signed work done by drag in J.`, -18*n, `Gravity did ${50*n} J of work during the drop.`, `Wdrag = ${32*n} − ${50*n} = −${18*n} J.`]
      ];
    }],
    [9, "Release a spring on a rough table", "Use the change in spring energy and the negative work of kinetic friction together.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spring of stiffness ${20*n} N/m is compressed by 1 m against a ${n} kg block. When released, the block slides to the unstretched position against friction of magnitude ${2*n} N.`,
        [`Find the kinetic energy at the unstretched position in J.`, 8*n, `Spring work is ½k × 1² and friction removes ${2*n} J over 1 m.`, `K = ${10*n} − ${2*n} = ${8*n} J.`],
        [`Find the block’s speed in m/s.`, 4, `Use the energy you found to calculate speed.`, `v = √(2 × ${8*n}/${n}) = 4 m/s.`]
      ];
    }],
    [9, "Compare equilibrium extension and a turning point", "A slowly loaded spring balances weight at kx = mg. A suddenly released mass can extend it farther using gravitational energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg mass hangs from a vertical spring of stiffness ${10*n} N/m. Use g = 10 m/s².`,
        [`Find the equilibrium extension in m.`, 1, `Set kx equal to mg.`, `xeq = ${10*n}/${10*n} = 1 m.`],
        [`If released from rest with the spring at its natural length, find the first maximum extension in m.`, 2, `The speed is zero at both ends of this motion. Balance mgx with ½kx².`, `The nonzero solution is xmax = 2mg/k = 2 m.`]
      ];
    }],
    [15, "Follow energy across a system boundary", "Choose the moving masses as one system so the positive and negative string work cancel.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart on a smooth level track is joined by a taut light string over a fixed ideal pulley to a hanging ${3*n} kg mass. Starting at rest, the hanger descends 2.4 m. Use g = 10 m/s².`,
        [`Find the total kinetic energy gained in J.`, 72*n, `Only the hanger changes height. Both bodies gain kinetic energy.`, `ΔK = ${3*n} × 10 × 2.4 = ${72*n} J.`],
        [`Find the common speed in m/s.`, 6, `Both bodies move at the same speed, so use the combined mass in ½mv².`, `v = √(2 × ${72*n}/${4*n}) = 6 m/s.`]
      ];
    }],
    [25, "Cross a smooth and rough section", "Keep gravity’s work over the whole path and apply friction only where surfaces slide roughly.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block starts from rest and descends 5 m vertically. Only the last 4 m of track, measured along the surface, has friction, with constant magnitude ${8*n} N. Use g = 10 m/s².`,
        [`Find the work of friction in J.`, -32*n, `Multiply the friction magnitude by the rough distance, then give it a negative sign.`, `Wf = −${8*n} × 4 = −${32*n} J.`],
        [`Find the final speed in m/s.`, 6, `Net work equals gravity’s ${50*n} J minus the ${32*n} J lost to friction.`, `K = ${18*n} J, so v = √36 = 6 m/s.`]
      ];
    }],
    [16, "Find force from a potential slope", "In one dimension the conservative force is the negative derivative of U with respect to x.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle has potential U(x) = ${n}x² + 3x J, where x is the coordinate in metres.`,
        [`Find the signed force at x = 2 m in N.`, -4*n-3, `Differentiate U(x) and reverse the sign.`, `F(2) = −(4 × ${n} + 3) = −${4*n+3} N.`],
        [`Find the work of the force from x = 0 to x = 2 m in J.`, -4*n-6, `Use W = U(0) − U(2).`, `W = 0 − (${4*n} + 6) = −${4*n+6} J.`]
      ];
    }],
    [17, "Find the bottom of a potential well", "At a smooth potential minimum the force is zero and small displacements create a restoring force.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle has potential U(x) = ${n}(x − 2)² J, with x in metres.`,
        [`Find the stable equilibrium position in m.`, 2, `The square vanishes at its minimum.`, `U is smallest at x = 2 m, where its derivative is zero.`],
        [`Find the signed force at x = 3 m in N.`, -2*n, `Use F = −2 × ${n} × (x − 2).`, `F = −${2*n} N. The force pulls back toward the minimum.`]
      ];
    }],
    [17, "Find a turning point using total energy", "In a conservative potential, the particle turns where its kinetic energy reaches zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle of mass ${n} kg has total mechanical energy ${8*n} J and potential U(x) = ${2*n}x² J. It crosses x = 1 m moving towards positive x.`,
        [`Find its kinetic energy at x = 1 m in J.`, 6*n, `Use K = E − U.`, `K = ${8*n} − ${2*n} = ${6*n} J.`],
        [`Find the positive turning coordinate in m.`, 2, `At a turning point U = E.`, `${2*n}x² = ${8*n}, so the positive turning point is x = 2 m.`]
      ];
    }],
    [18, "Calculate average power", "Average power measures work divided by the elapsed time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hoist raises a load of mass ${2*n} kg through 6 m in 4 s at constant speed. Use g = 10 m/s².`,
        [`Find the hoist’s work on the load in J.`, 120*n, `With speed unchanged, the hoist transfers exactly the increase in gravitational potential energy.`, `W = ${2*n} × 10 × 6 = ${120*n} J.`],
        [`Find mean power in W.`, 30*n, `Divide the lift work by 4 s.`, `Pavg = ${120*n}/4 = ${30*n} W.`]
      ];
    }],
    [18, "Calculate instantaneous power", "Only the force component along instantaneous velocity contributes to power.", variant => {
      const n = 2 + variant % 4;
      return [
        `At one moment, a sled has velocity 5 m/s east. A rope exerts ${4*n} N east and ${3*n} N upward. Friction is ${n} N west and velocity is horizontal.`,
        [`Find power delivered by the rope in W.`, 20*n, `Use the dot product of the rope force and velocity.`, `Prope = ${4*n} × 5 = ${20*n} W.`],
        [`Find the instantaneous net power in W.`, 15*n, `Friction contributes negative power. The vertical forces give zero power.`, `Pnet = (${4*n} − ${n}) × 5 = ${15*n} W.`]
      ];
    }],
    [18, "Use net power to track kinetic energy", "When net power is constant, kinetic energy increases by PΔt.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cart of mass ${n} kg has speed 2 m/s. Its drive delivers constant net power of ${3*n} W for 2 s.`,
        [`Find the kinetic energy gained in J.`, 6*n, `Multiply net power by time.`, `ΔK = ${3*n} × 2 = ${6*n} J.`],
        [`Find the final speed in m/s.`, 4, `Add the initial kinetic energy ${2*n} J before converting back to speed.`, `Kf = ${8*n} J, so v = √16 = 4 m/s.`]
      ];
    }],
    [18, "Put a limit on speed uphill", "At steady uphill speed, each joule delivered goes into gaining height or overcoming resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A powered cart of mass ${10*n} kg goes up a track where sin θ = 0.2. A constant ${5*n} N resistive force acts downhill. The motor provides ${100*n} W of mechanical power to the cart. Use g = 10 m/s².`,
        [`Find the uphill driving force in N at steady speed.`, 25*n, `Balance the downhill weight component and resistance.`, `Fdrive = ${20*n} + ${5*n} = ${25*n} N.`],
        [`Find the steady speed in m/s.`, 4, `Apply P = Fdrive v to the uphill driving force.`, `v = ${100*n}/${25*n} = 4 m/s.`]
      ];
    }]
  ]
};
