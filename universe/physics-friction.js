// Original guided problems based on the friction section of ALLEN’s Newton’s Laws of Motion module.
(window.KgPhysicalCourses ||= {})['p-friction'] = {
  name: 'Friction',
  source: 'ALLEN · Newton’s Laws of Motion',
  lessons: [
    [20, "Start with contact", "A level floor supplies a normal force even when no tangential force is needed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg tile rests on a rough level floor with no horizontal forces applied. Use g = 10 m/s².`,
        [`Find the upward normal force in N.`, 10*n, `Balance the vertical forces.`, `N = ${n} × 10 = ${10*n} N.`],
        [`Find the static friction magnitude in N.`, 0, `What force would cause horizontal slipping here?`, `There is no tendency to slip, so static friction is 0 N.`]
      ];
    }],
    [21, "Let static friction match demand", "Static friction adjusts to hold a contact still up to a limit of μsN.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} kg box starts at rest on a level floor. A hand pushes it right with ${4*n} N. μs = 0.5 and g = 10 m/s². Right is positive.`,
        [`Find the maximum static friction magnitude in N.`, 10*n, `First find N from the vertical balance.`, `μsN = 0.5 × ${20*n} = ${10*n} N.`],
        [`Find the actual signed friction in N.`, -4*n, `The push is smaller than the static limit.`, `The floor supplies −${4*n} N to balance the push.`]
      ];
    }],
    [21, "Identify the threshold", "Static friction equals its maximum only just before slipping.", variant => {
      const n = 2 + variant % 4;
      return [
        `A box on a horizontal floor has normal force ${20*n} N and μs = 0.3. A horizontal pull is increased from zero.`,
        [`Find the maximum pull the box can balance in N.`, 6*n, `Use F = μsN at the threshold.`, `F = 0.3 × ${20*n} = ${6*n} N.`],
        [`Find its acceleration in m/s² while it is still at rest at the threshold.`, 0, `The friction force still matches the pull at this point.`, `The net force is zero, so a = 0 m/s².`]
      ];
    }],
    [21, "Use kinetic friction during sliding", "Kinetic friction opposes velocity relative to the surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block slides right along a stationary level floor with μk = 0.2. No other horizontal force acts. Use g = 10 m/s² and right positive.`,
        [`Find signed friction in N.`, -2*n, `Its magnitude is μkmg and its direction is left.`, `Fk = −0.2 × ${10*n} = −${2*n} N.`],
        [`Find signed acceleration in m/s² as it slides.`, -2, `Divide the signed friction by mass.`, `a = −${2*n}/${n} = −2 m/s².`]
      ];
    }],
    [21, "Cross from static to kinetic", "Compare the push to μsN to decide if sliding starts, then use μkN to find acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg crate starts at rest on a level floor. Pull it right with ${7*n} N. μs = 0.5, μk = 0.3 and g = 10 m/s².`,
        [`Find the static threshold in N.`, 5*n, `The normal force equals weight on this floor.`, `μsN = 0.5 × ${10*n} = ${5*n} N, so the crate slips.`],
        [`Find its rightward acceleration while sliding in m/s².`, 4, `Use μkN = ${3*n} N after slipping starts.`, `a = (${7*n} − ${3*n})/${n} = 4 m/s².`]
      ];
    }],
    [21, "Solve backward for a coefficient", "A measured threshold gives μs. A pull at steady sliding speed gives μk.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block on a level floor requires a horizontal force of ${5*n} N to start sliding and ${3*n} N to maintain steady sliding. Use g = 10 m/s².`,
        [`Find μs.`, 0.5, `At onset, divide the threshold force by the normal force.`, `μs = ${5*n}/${10*n} = 0.5.`],
        [`Find μk.`, 0.3, `At steady speed the horizontal forces balance.`, `μk = ${3*n}/${10*n} = 0.3.`]
      ];
    }],
    [20, "Change the direction of slipping", "Kinetic friction follows the relative slip direction even when the applied push points the same way as friction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg pad initially slides left on a level floor. A hand pushes it right with ${3*n} N. μk = 0.2 and g = 10 m/s². Right is positive.`,
        [`Find the signed kinetic friction in N while it is still sliding left.`, 2*n, `Friction opposes the leftward slip.`, `Friction is +${2*n} N.`],
        [`Find the signed acceleration in m/s² during that slip.`, 5, `The push and friction act in the same direction.`, `a = (${3*n} + ${2*n})/${n} = +5 m/s².`]
      ];
    }],
    [21, "Keep sliding with zero acceleration", "Constant speed requires zero net force, even though surfaces are sliding against each other.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} kg sled slides along a level floor at 4 m/s. A horizontal pull maintains this speed. μk = 0.25 and g = 10 m/s².`,
        [`Find the kinetic friction magnitude in N.`, 5*n, `Multiply the normal force by μk.`, `Fk = 0.25 × ${20*n} = ${5*n} N.`],
        [`Find the pulling force in N.`, 5*n, `Set the net horizontal force equal to zero.`, `The pulling force equals ${5*n} N.`]
      ];
    }],
    [21, "Increase the normal force", "A vertical push changes N and therefore changes the static limit.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg box rests on a level floor. Press it vertically downward with ${5*n} N. μs = 0.4 and g = 10 m/s².`,
        [`Find the normal force in N.`, 15*n, `Balance weight plus the downward press.`, `N = ${10*n} + ${5*n} = ${15*n} N.`],
        [`Find the maximum horizontal pull it can balance in N.`, 6*n, `Multiply the new normal force by μs.`, `The static limit is 0.4 × ${15*n} = ${6*n} N.`]
      ];
    }],
    [25, "Resolve a slanted pull", "An upward component reduces the normal force while a horizontal component drives sliding.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} kg box is sliding right along a level floor. A rope pulls it right and up with tension ${10*n} N, sin θ = 0.6 and cos θ = 0.8, measured above horizontal. μk = 0.25 and g = 10 m/s².`,
        [`Find N in N.`, 14*n, `Subtract the upward component from weight.`, `N = ${20*n} − ${6*n} = ${14*n} N.`],
        [`Find the rightward acceleration in m/s².`, 2.25, `Subtract μkN from the horizontal pull, then divide by mass.`, `a = (${8*n} − ${3.5*n})/${2*n} = 2.25 m/s².`]
      ];
    }],
    [23, "Combine the normal force and friction", "The contact force is the vector sum of the perpendicular normal and tangential friction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A box remains at rest on a horizontal floor under a rightward pull of ${3*n} N. Its weight is ${4*n} N and the static limit exceeds the pull.`,
        [`Find the friction magnitude in N.`, 3*n, `Horizontal force balance sets the friction.`, `Static friction is ${3*n} N left.`],
        [`Find the magnitude of the total floor contact force in N.`, 5*n, `Combine N = ${4*n} N and friction as perpendicular vectors.`, `The 3–4–5 ratio gives a contact force of ${5*n} N.`]
      ];
    }],
    [22, "Read the angle of friction", "At impending slip, tan of the contact-force angle from the normal equals μs.", variant => {
      const n = 2 + variant % 4;
      return [
        `A box is about to slide on a level floor. Its normal force is ${4*n} N and limiting static friction is ${3*n} N.`,
        [`Find the tangent of the angle from the normal to the contact force.`, 0.75, `Use the tangential force divided by the normal force.`, `tan λ = ${3*n}/${4*n} = 0.75.`],
        [`Find μs for the contact.`, 0.75, `At the static limit friction equals μsN.`, `μs = 0.75.`]
      ];
    }],
    [22, "Hold position on a ramp", "Check the needed uphill friction against the static limit.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg box rests on a ramp where sin θ = 0.6 and cos θ = 0.8. μs = 0.8 and g = 10 m/s².`,
        [`Find the static limit in N.`, 6.4*n, `Use N = mg cos θ.`, `μsN = 0.8 × ${8*n} = ${6.4*n} N.`],
        [`Find the actual uphill static friction in N.`, 6*n, `Balance the downhill weight component, which is below the limit.`, `Friction matches mg sin θ = ${6*n} N.`]
      ];
    }],
    [22, "Find the angle of repose", "At the critical tilt, the downhill weight component equals limiting friction. The mass cancels.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block begins to slip just beyond a tilt whose sine is 0.6 and cosine is 0.8. Use g = 10 m/s².`,
        [`Find the downhill component of weight at the threshold in N.`, 6*n, `Multiply mg by the sine.`, `Wparallel = ${10*n} × 0.6 = ${6*n} N.`],
        [`Find μs.`, 0.75, `Divide the required friction by mg cos θ.`, `μs = ${6*n}/${8*n} = 0.75.`]
      ];
    }],
    [24, "Slide downhill on a rough ramp", "For downhill slip, friction acts uphill, so a = g(sin θ − μk cos θ).", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block slides downhill on a ramp where sin θ = 0.6 and cos θ = 0.8. μk = 0.25 and g = 10 m/s².`,
        [`Find the uphill kinetic friction in N.`, 2*n, `Multiply μk by the perpendicular normal force.`, `Fk = 0.25 × ${8*n} = ${2*n} N.`],
        [`Find its downhill acceleration in m/s².`, 4, `Subtract friction from the downhill weight component.`, `a = (${6*n} − ${2*n})/${n} = 4 m/s².`]
      ];
    }],
    [24, "Slide uphill on the same kind of ramp", "During uphill slip, both kinetic friction and the downhill weight component point downhill.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block is travelling up a ramp where sin θ = 0.6 and cos θ = 0.8. μk = 0.25 and g = 10 m/s². Uphill is positive.`,
        [`Find the signed kinetic friction force in N during upward slip.`, -2*n, `Kinetic friction points down the slope.`, `Fk = −0.25 × ${8*n} = −${2*n} N.`],
        [`Find signed acceleration in m/s² during upward slip.`, -8, `Add two downhill forces before dividing by mass.`, `a = (−${6*n} − ${2*n})/${n} = −8 m/s².`]
      ];
    }],
    [24, "Let a horizontal push act on a ramp", "Resolve a horizontal push along the incline and into it before comparing force components.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg box stays at rest on a rough incline with sin θ = 0.6 and cos θ = 0.8. It is pushed horizontally toward the uphill side with ${10*n} N. μs = 0.4 and g = 10 m/s². Uphill is positive.`,
        [`Find the normal force in N.`, 14*n, `The push adds F sin θ into the ramp.`, `N = ${8*n} + ${6*n} = ${14*n} N.`],
        [`Find signed static friction in N.`, -2*n, `Without friction, the uphill push component exceeds the downhill weight component.`, `Friction is −${2*n} N to balance ${8*n} − ${6*n}. The available limit exceeds the demand.`]
      ];
    }],
    [24, "Choose a pull that needs no friction", "On a ramp, friction vanishes if the other forces already balance along the surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} kg crate is held at rest by a horizontal force toward the uphill side of a ramp with sin θ = 0.6 and cos θ = 0.8. Static friction is zero. Use g = 10 m/s².`,
        [`Find the horizontal applied force in N.`, 15*n, `Use F cos θ = mg sin θ.`, `F = ${12*n}/0.8 = ${15*n} N.`],
        [`Find the ramp’s normal force in N.`, 25*n, `The normal balances both mg cos θ and F sin θ.`, `N = ${16*n} + ${9*n} = ${25*n} N.`]
      ];
    }],
    [26, "Use friction to hold a book on a wall", "For a vertical wall, the normal force is horizontal and static friction can point upward.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg book is held against a vertical wall with a perpendicular push. μs = 0.25 and g = 10 m/s².`,
        [`Find the actual friction needed in N.`, 10*n, `Friction alone balances gravity vertically.`, `The wall must supply ${10*n} N upward.`],
        [`Find the minimum perpendicular push in N.`, 40*n, `At the threshold μsF equals the weight.`, `Fmin = ${10*n}/0.25 = ${40*n} N.`]
      ];
    }],
    [25, "Minimise the force needed to start sliding", "A rope at angle θ has threshold F = μs mg/(cos θ + μs sin θ), smallest when tan θ = μs.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${5*n} kg box rests on a level floor. μs = 0.75 and g = 10 m/s². You may choose the angle of the upward pull.`,
        [`Find tan θ at the minimum threshold.`, 0.75, `The largest possible projection of the coefficients (1, μs) occurs along their direction.`, `The best angle has tan θ = μs = 0.75.`],
        [`Find the minimum threshold force in N.`, 30*n, `The maximum denominator is √(1 + 0.75²) = 1.25.`, `Fmin = 0.75 × ${50*n}/1.25 = ${30*n} N.`]
      ];
    }],
    [22, "Balance a hanging chain", "At impending motion, weight of the hanging part equals limiting friction on the supported part.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform chain of total length ${3*n} m has one end hanging over a smooth-edged level table. μs = 0.5 between chain and tabletop.`,
        [`Find the maximum length that can hang in m.`, n, `Weight per metre cancels in x = μs(L − x).`, `x = 0.5L/1.5 = ${n} m.`],
        [`Find the length still supported by the table in m at that point.`, 2*n, `Subtract the overhang from the total length.`, `The tabletop supports ${3*n} − ${n} = ${2*n} m.`]
      ];
    }],
    [26, "Let a belt carry a block with slipping", "The surface velocity relative to the block determines the direction of kinetic friction on the block.", variant => {
      const n = 2 + variant % 4;
      return [
        `A belt runs right at 8 m/s. A ${2*n} kg block is placed gently on it at rest relative to the ground. μk = 0.2 and g = 10 m/s². Right is positive.`,
        [`Find the signed friction on the block in N immediately after contact.`, 4*n, `The block slips left relative to the belt.`, `The belt exerts +0.2 × ${20*n} = +${4*n} N.`],
        [`Find the time in seconds for the block to reach belt speed.`, 4, `Its acceleration while slipping is 2 m/s².`, `t = 8/2 = 4 s.`]
      ];
    }],
    [27, "Accelerate an upper block without slipping", "Only friction accelerates the upper block. If it sticks, use the acceleration of the pair to find that friction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block sits on a ${3*n} kg block on a smooth floor. A horizontal force of ${8*n} N pulls the lower block right. Between blocks μs = 0.4 and g = 10 m/s².`,
        [`Assuming no slip, find the rightward acceleration in m/s².`, 2, `Use both masses in the combined equation.`, `a = ${8*n}/${4*n} = 2 m/s².`],
        [`Find actual friction on the upper block in N.`, 2*n, `Use f = mtop a and check μsmtopg.`, `f = ${2*n} N right, below the ${4*n} N limit.`]
      ];
    }],
    [27, "Find when stacked blocks begin to slip", "Without floor friction the largest common acceleration is μs g, which sets the pull threshold.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block rides on a ${2*n} kg base. The floor is smooth. A rightward force pulls the base. Between blocks μs = 0.3 and g = 10 m/s².`,
        [`Find the maximum shared acceleration in m/s².`, 3, `Set the upper block’s static friction to μs mtop g.`, `amax = 0.3 × 10 = 3 m/s².`],
        [`Find the largest rightward pull in N that keeps them together.`, 9*n, `Multiply amax by the combined mass.`, `Fmax = ${3*n} × 3 = ${9*n} N.`]
      ];
    }],
    [27, "Find both accelerations during slip", "Once the upper block slips, use opposite kinetic friction forces on two separate free-body diagrams.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block slides backward relative to a ${2*n} kg base, which is being pulled right with ${14*n} N across a smooth floor. μk = 0.2 between blocks and g = 10 m/s². Right is positive.`,
        [`Find the upper block’s acceleration in m/s².`, 2, `Friction on the upper block is rightward with magnitude μk mtop g.`, `atop = ${2*n}/${n} = 2 m/s².`],
        [`Find the base’s acceleration in m/s².`, 6, `The partner friction force on the base acts left.`, `abase = (${14*n} − ${2*n})/${2*n} = 6 m/s².`]
      ];
    }],
    [28, "Check floor slip before upper slip", "The floor and stacked interface can reach their limits at different applied forces.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block sits on a ${3*n} kg base. A horizontal force pulls the base. At the floor μs = 0.25 and μk = 0.15. Between the blocks μs = 0.3. Use g = 10 m/s².`,
        [`Find the threshold pull in N that first breaks static equilibrium with the floor.`, 10*n, `The floor supports the weight of both blocks.`, `The floor threshold is 0.25 × ${40*n} = ${10*n} N. The upper block needs zero friction before motion.`],
        [`When the floor is sliding, find the greatest pull in N before the upper contact also slips.`, 18*n, `The floor kinetic force is ${6*n} N and the upper contact permits a common acceleration up to 3 m/s².`, `Fmax = ${6*n} + ${4*n} × 3 = ${18*n} N.`]
      ];
    }],
    [24, "Connect two blocks on a rough incline", "For an already sliding pair, different friction coefficients can create tension when the lower block would accelerate faster on its own.", variant => {
      const n = 2 + variant % 4;
      return [
        `An upper block of mass ${n} kg and a lower block of mass ${n} kg slide down the same incline and are joined by a taut light string parallel to the slope. The upper block has μk = 0.5 and the lower has μk = 0.25. sin θ = 0.6, cos θ = 0.8 and g = 10 m/s².`,
        [`Find their common downhill acceleration in m/s².`, 3, `Add the net external downhill forces for both blocks.`, `a = (${12*n} − ${4*n} − ${2*n})/${2*n} = 3 m/s².`],
        [`Find the tension in N.`, n, `The lower block alone has downhill weight minus friction equal to ${4*n} N. Tension acts uphill.`, `T = ${4*n} − ${n} × 3 = ${n} N.`]
      ];
    }],
    [22, "Link a rough table and a hanger", "Check the candidate static balance before solving the pair with kinetic friction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${3*n} kg block on a level table is connected over a fixed ideal pulley to a hanging ${n} kg mass. The string is light and taut. μs = 0.3, μk = 0.2 and g = 10 m/s².`,
        [`Find the static friction limit on the table in N.`, 9*n, `Find the normal force on just the table block.`, `μsN = 0.3 × ${30*n} = ${9*n} N, below the hanger’s weight of ${10*n} N.`],
        [`Find the hanger’s downward acceleration in m/s².`, 1, `Subtract the table’s kinetic friction from the hanger’s weight and divide by total mass.`, `a = (${10*n} − ${6*n})/${4*n} = 1 m/s².`]
      ];
    }],
    [21, "Stop a sliding block", "Kinetic friction gives constant deceleration on a level surface if the coefficient and normal force stay fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block slides at 6 m/s on a stationary level surface with μk = 0.3. No applied horizontal force acts. Use g = 10 m/s².`,
        [`Find the time until it stops in s.`, 2, `The deceleration magnitude is μkg = 3 m/s².`, `t = 6/3 = 2 s.`],
        [`Find the distance it slides in m.`, 6, `Average the initial and final speeds during constant deceleration.`, `d = (6 + 0)/2 × 2 = 6 m.`]
      ];
    }],
    [28, "Combine two slip regimes", "Check each interface in order, then apply kinetic friction at the interfaces that are slipping.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg upper block rides on a ${2*n} kg base initially at rest. A constant rightward force of ${19*n} N is applied to the base. At the floor μs = 0.3, μk = 0.2. Between blocks μs = 0.3, μk = 0.1. Use g = 10 m/s² and right positive.`,
        [`Find the upper block’s rightward acceleration after slipping begins in m/s².`, 1, `The floor threshold is ${9*n} N. If the stack stuck together while moving, its acceleration would be 13/3 m/s², above the upper interface limit of 3.`, `With upper slip, f = ${n} N. Thus atop = 1 m/s².`],
        [`Find the base’s rightward acceleration after both interfaces slip in m/s².`, 6, `Subtract both leftward kinetic forces from the applied force.`, `abase = (${19*n} − ${6*n} − ${n})/${2*n} = 6 m/s².`]
      ];
    }]
  ]
};
