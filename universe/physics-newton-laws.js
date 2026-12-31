// Original guided problems based on the ALLEN Newton’s Laws of Motion module.
(window.KgPhysicalCourses ||= {})['p-newton-s-laws-of-motion'] = {
  name: 'Newton’s Laws of Motion',
  source: 'ALLEN · Newton’s Laws of Motion',
  lessons: [
    [2, "Start with balanced forces", "A body with zero net force keeps its velocity in an inertial frame.", variant => {
      const n = 2 + variant % 4;
      return [
        `A puck is sliding east at ${n} m/s. Two horizontal forces of ${4*n} N each act east and west. Take east as positive.`,
        [`Find the signed horizontal net force in N.`, 0, `Add the forces with their directions.`, `${4*n} − ${4*n} = 0 N.`],
        [`Find its signed horizontal velocity in m/s one second later.`, n, `With zero net force, the velocity stays constant.`, `The puck still moves east at ${n} m/s.`]
      ];
    }],
    [1, "Connect mass and velocity", "Linear momentum is mass times signed velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg cart moves west at 3 m/s. East is positive.`,
        [`Find its signed momentum in kg·m/s.`, -3*n, `West means v = −3 m/s.`, `p = ${n} × (−3) = −${3*n} kg·m/s.`],
        [`Find its signed change in momentum in kg·m/s if it stops.`, 3*n, `Subtract initial momentum from final momentum.`, `Δp = 0 − (−${3*n}) = ${3*n} kg·m/s.`]
      ];
    }],
    [3, "Turn a force into acceleration", "The net force divided by mass gives acceleration for a constant-mass body.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg sled feels a net horizontal force of ${6*n} N east. It starts from rest and the force stays constant for 2 s.`,
        [`Find the acceleration eastward in m/s².`, 6, `Use a = Fnet/m.`, `a = ${6*n}/${n} = 6 m/s².`],
        [`Find the eastward speed after 2 s in m/s.`, 12, `Use v = u + at with u = 0.`, `v = 6 × 2 = 12 m/s.`]
      ];
    }],
    [3, "Give opposing forces signs", "Acceleration follows the net force even when the velocity points the other way.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 2 kg cart moves east at ${4*n} m/s. It feels ${3*n} N east and ${7*n} N west. East is positive.`,
        [`Find its signed net force in N.`, -4*n, `Assign the larger west force a negative sign.`, `Fnet = ${3*n} − ${7*n} = −${4*n} N.`],
        [`Find its signed acceleration in m/s².`, -2*n, `Divide the signed force by the mass.`, `a = −${4*n}/2 = −${2*n} m/s². The cart initially slows down.`]
      ];
    }],
    [2, "Compare inertia", "The same net force produces a smaller acceleration on a larger mass.", variant => {
      const n = 2 + variant % 4;
      return [
        `A constant eastward force of ${12*n} N acts separately on a ${2*n} kg cart and a ${3*n} kg cart.`,
        [`Find the lighter cart’s acceleration in m/s².`, 6, `Use the smaller mass in Fnet/m.`, `${12*n}/${2*n} = 6 m/s².`],
        [`Find the heavier cart’s acceleration in m/s².`, 4, `Use the larger mass with the same net force.`, `${12*n}/${3*n} = 4 m/s².`]
      ];
    }],
    [3, "Find the third-law partner", "Interaction forces come in equal and opposite pairs on different bodies.", variant => {
      const n = 2 + variant % 4;
      return [
        `Cart A pushes cart B east with ${6*n} N. B has mass ${2*n} kg and this is its only horizontal force. East is positive.`,
        [`Find the signed force of B on A in N.`, -6*n, `Swap the bodies and reverse the direction.`, `B pushes A west with ${6*n} N.`],
        [`Find B’s signed acceleration in m/s².`, 3, `Use only forces that act on B.`, `The only horizontal force on B is +${6*n} N, giving aB = +3 m/s².`]
      ];
    }],
    [5, "Isolate a resting box", "Include only forces acting on your selected body in its free-body diagram.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg box rests on a level table. Its vertical forces are gravity and the table’s normal force. Use g = 10 m/s² and take up as positive.`,
        [`Find the signed weight in N.`, -10*n, `Gravity acts down.`, `W = −${n} × 10 = −${10*n} N.`],
        [`Find the table’s upward force on the box in N.`, 10*n, `Both forces act on the box and sum to zero.`, `N = ${10*n} N. Its third-law partner is the box’s downward force on the table.`]
      ];
    }],
    [3, "Separate mass from weight", "Mass stays fixed. Weight depends on local gravitational acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} kg instrument is tested where g = 10 m/s² and again where g = 4 m/s².`,
        [`Find its weight magnitude at the first site in N.`, 20*n, `Multiply mass by local g.`, `W = ${2*n} × 10 = ${20*n} N.`],
        [`Find its weight magnitude at the second site in N.`, 8*n, `Use the same mass and the smaller g.`, `W = ${2*n} × 4 = ${8*n} N.`]
      ];
    }],
    [5, "Find a changed normal force", "The normal force follows the perpendicular force equation.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} kg crate stays on a level floor while a hand presses vertically down with ${5*n} N. Use g = 10 m/s².`,
        [`Find the total downward force magnitude on the crate in N.`, 25*n, `Add weight and the hand force.`, `The down forces total ${20*n} + ${5*n} = ${25*n} N.`],
        [`Find the floor’s upward normal force in N.`, 25*n, `The crate has zero vertical acceleration.`, `N balances both down forces, so N = ${25*n} N.`]
      ];
    }],
    [3, "Free fall and support", "A freely falling object still has weight. A scale only reads the support force.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg object and its scale fall together with no drag. Use g = 10 m/s², up positive.`,
        [`Find the signed gravitational force on the object in N.`, -10*n, `Gravity still acts downward.`, `W = −${10*n} N.`],
        [`Find the scale reading in N.`, 0, `Use N − mg = ma with a = −g.`, `N − ${10*n} = −${10*n}, so N = 0 N.`]
      ];
    }],
    [4, "Trace an ideal string", "A taut light string over an ideal pulley has a common tension magnitude along its length.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hanging ${n} kg mass stays at rest on one end of a light string over a fixed ideal pulley. You hold the other end down. Use g = 10 m/s².`,
        [`Find the upward rope force on the hanging mass in N.`, 10*n, `The mass has no vertical acceleration.`, `The left strand must supply T = ${10*n} N.`],
        [`Find the downward force you apply to the free end in N.`, 10*n, `The pulley changes the direction of the string.`, `The other end has the same tension, so the holding force is ${10*n} N downward.`]
      ];
    }],
    [7, "Read the sign in Hooke’s law", "The spring’s force on its endpoint opposes the signed displacement from the spring’s natural length.", variant => {
      const n = 2 + variant % 4;
      return [
        `A horizontal spring has k = 100 N/m. Pull its free end ${n} cm right of its natural position and hold it still. Right is positive.`,
        [`Find the spring’s signed restoring force on the endpoint in N.`, -n, `Convert centimetres to metres and use Fs = −kx.`, `Fs = −100 × ${n}/100 = −${n} N.`],
        [`Find the signed force you must apply on the endpoint in N.`, n, `At rest the external force cancels the restoring force.`, `Your force is +${n} N.`]
      ];
    }],
    [7, "Balance each axis", "Translational equilibrium requires the net component to be zero along each axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle has forces of ${3*n} N east and ${4*n} N north. A third force keeps it at rest. East and north are positive.`,
        [`Find the third force’s signed east component in N.`, -3*n, `Cancel the eastward force by adding a westward component.`, `Fx = −${3*n} N.`],
        [`Find the third force’s magnitude in N.`, 5*n, `The north component is −${4*n} N. Use the Pythagorean theorem.`, `The 3–4–5 ratio gives ${5*n} N.`]
      ];
    }],
    [10, "Choose axes on a smooth incline", "The weight components are mg sin θ along the plane and mg cos θ into it.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block rests on a smooth 30° ramp and a rope holds it parallel to the slope. Use g = 10 m/s².`,
        [`Find the magnitude of the weight component down the ramp in N.`, 5*n, `Use mg sin 30° and sin 30° = 1/2.`, `Wparallel = ${10*n}/2 = ${5*n} N.`],
        [`Find the rope’s tension in N.`, 5*n, `The rope balances the downhill component.`, `Since a = 0 along the plane, T = ${5*n} N.`]
      ];
    }],
    [10, "Release a block on an incline", "Without a rope or friction, the downhill weight component gives a = g sin θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block is released on a smooth incline with sin θ = 0.6 and cos θ = 0.8. Use g = 10 m/s².`,
        [`Find the normal force in N while contact continues.`, 8*n, `Use the perpendicular equation N = mg cos θ.`, `N = ${10*n} × 0.8 = ${8*n} N.`],
        [`Find downhill acceleration in m/s².`, 6, `Divide the downhill weight component by mass.`, `a = 10 × 0.6 = 6 m/s².`]
      ];
    }],
    [13, "Resolve an angled pull", "A vertical component can change the normal force even when the motion is horizontal.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} kg crate is pulled right with a rope of tension ${5*n} N at angle θ above a smooth floor, cos θ = 0.8 and sin θ = 0.6. Use g = 10 m/s².`,
        [`Find its rightward acceleration in m/s².`, 2, `Use only the horizontal component in Fx = m ax.`, `ax = ${4*n}/${2*n} = 2 m/s².`],
        [`Find its normal force in N.`, 17*n, `The floor and the rope’s upward component share the support.`, `N = ${20*n} − ${3*n} = ${17*n} N.`]
      ];
    }],
    [13, "Use two perpendicular accelerations", "The same mass divides each net force component independently.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle of mass ${n} kg feels net components ${3*n} N east and ${4*n} N south. East and north are positive.`,
        [`Find the signed north component of acceleration in m/s².`, -4, `South is negative on the north axis.`, `ay = −${4*n}/${n} = −4 m/s².`],
        [`Find the magnitude of the acceleration in m/s².`, 5, `Combine the perpendicular components ax = 3 and ay = −4.`, `The 3–4–5 triangle gives magnitude 5 m/s².`]
      ];
    }],
    [13, "Push two blocks in contact", "Find the shared acceleration from the combined system, then isolate one block to find the contact force.", variant => {
      const n = 2 + variant % 4;
      return [
        `Blocks A and B of masses ${n} kg and ${2*n} kg touch on a smooth floor. A is left of B and is pushed right by ${9*n} N.`,
        [`Find their rightward acceleration in m/s².`, 3, `Divide the external horizontal force by the total mass.`, `a = ${9*n}/${3*n} = 3 m/s².`],
        [`Find the magnitude of the contact force on B in N.`, 6*n, `The contact force is B’s only horizontal force.`, `Fcontact = ${2*n} × 3 = ${6*n} N.`]
      ];
    }],
    [14, "Pull with a taut horizontal string", "Equal accelerations follow from fixed separation. The string tension supplies the rear mass’s acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `The front cart has mass ${3*n} kg and the rear cart ${n} kg. A light taut string connects them on a smooth floor. Pull the front cart forward with ${16*n} N.`,
        [`Find the forward acceleration in m/s².`, 4, `Ignore the internal tension for the pair’s force equation.`, `a = ${16*n}/${4*n} = 4 m/s².`],
        [`Find the tension in N.`, 4*n, `Isolate the rear cart, which only feels tension horizontally.`, `T = ${n} × 4 = ${4*n} N.`]
      ];
    }],
    [15, "Compare two tensions in a chain", "Ideal tension is uniform along one light string. Different strings can pull different total masses.", variant => {
      const n = 2 + variant % 4;
      return [
        `Three carts, front to rear, have masses ${n}, ${2*n} and ${3*n} kg. They are joined by separate light taut strings on a smooth floor. Pull the front cart with ${12*n} N.`,
        [`Find the tension between middle and rear carts in N.`, 6*n, `The whole chain’s acceleration is 2 m/s². Isolate the rear cart.`, `Trear = ${3*n} × 2 = ${6*n} N.`],
        [`Find the tension between front and middle carts in N.`, 10*n, `Isolate the middle and rear carts together.`, `Tfront = (${2*n} + ${3*n}) × 2 = ${10*n} N.`]
      ];
    }],
    [16, "Account for a rope’s mass", "A massive rope’s tensions differ because their difference must accelerate the rope itself.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${3*n} kg block on a smooth floor is pulled horizontally with ${16*n} N through a uniform taut rope of mass ${n} kg. The force is on the free end.`,
        [`Find the block’s acceleration in m/s².`, 4, `The block and rope accelerate together.`, `a = ${16*n}/${4*n} = 4 m/s².`],
        [`Find the rope’s tension at the block end in N.`, 12*n, `Apply Newton’s second law to the block alone.`, `Tblock = ${3*n} × 4 = ${12*n} N. The gap of ${4*n} N accelerates the rope.`]
      ];
    }],
    [17, "Combine a table cart and a hanger", "Use axes along each body’s motion, then add the separate equations to eliminate tension.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${3*n} kg cart on a smooth table is attached over a fixed ideal pulley to a hanging ${2*n} kg mass with a taut light string. Use g = 10 m/s².`,
        [`Find the downward acceleration of the hanging mass in m/s².`, 4, `The cart gives T = mcart a and the hanger gives mhang g − T = mhang a.`, `Adding gives a = ${20*n}/${5*n} = 4 m/s².`],
        [`Find the tension in N.`, 12*n, `Isolate the table cart.`, `T = ${3*n} × 4 = ${12*n} N.`]
      ];
    }],
    [17, "Solve an Atwood machine", "Two unequal hanging masses share an acceleration magnitude because the string is inextensible.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal fixed pulley carries hanging masses ${2*n} kg and ${3*n} kg on the ends of a taut light string. Use g = 10 m/s².`,
        [`Find the heavier mass’s downward acceleration magnitude in m/s².`, 2, `Subtract weights in the direction of motion and divide by total mass.`, `a = (${30*n} − ${20*n})/${5*n} = 2 m/s².`],
        [`Find the tension in N.`, 24*n, `For the lighter rising mass, T − mg = ma.`, `T = ${2*n} × (10 + 2) = ${24*n} N.`]
      ];
    }],
    [17, "Connect an incline to a hanger", "Compare the hanging weight with the incline component to choose the acceleration directions.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${3*n} kg block on a smooth 30° incline is connected over a fixed ideal pulley to a ${2*n} kg hanging mass. The taut light string runs parallel to the incline. Use g = 10 m/s².`,
        [`Find the hanger’s downward acceleration in m/s².`, 1, `Compare its weight with the other block’s downhill component of ${15*n} N.`, `The driving difference is ${5*n} N, so a = ${5*n}/${5*n} = 1 m/s² downward for the hanger.`],
        [`Find the tension in N.`, 18*n, `On the hanger use mg − T = ma.`, `T = ${2*n} × (10 − 1) = ${18*n} N.`]
      ];
    }],
    [11, "Read a scale in a rising lift", "The scale reads the normal force. An upward acceleration requires N greater than mg.", variant => {
      const n = 2 + variant % 4;
      return [
        `A person of mass ${10*n} kg stands on a scale in a lift accelerating up at 2 m/s². Use g = 10 m/s².`,
        [`Find the person’s net vertical force upward in N.`, 20*n, `Multiply mass by acceleration.`, `Fnet = ${10*n} × 2 = ${20*n} N.`],
        [`Find the scale reading in N.`, 120*n, `On the person use N − mg = ma.`, `N = ${10*n} × (10 + 2) = ${120*n} N.`]
      ];
    }],
    [11, "A descending lift can read heavier", "Use acceleration rather than the direction of motion to determine apparent weight.", variant => {
      const n = 2 + variant % 4;
      return [
        `A lift moving down starts to slow with acceleration 3 m/s² upward. A ${10*n} kg passenger stands on its scale. Use g = 10 m/s² and take up as positive.`,
        [`Find the signed net vertical force on the passenger in N.`, 30*n, `The lift accelerates up while it slows.`, `Fnet = +${10*n} × 3 = +${30*n} N.`],
        [`Find the scale reading in N.`, 130*n, `The reading is the normal force, which exceeds weight by ma.`, `N = ${100*n} + ${30*n} = ${130*n} N.`]
      ];
    }],
    [10, "Count the supporting strands", "A light movable pulley supported by two vertical segments of the same ideal string feels upward force 2T.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${2*n} kg load hangs from a massless movable pulley. One rope end is fixed to the ceiling. The other goes up over a fixed pulley and hangs down so you can hold the load at rest. Use g = 10 m/s².`,
        [`Find the tension in each strand in N.`, 10*n, `Two strands together balance the load’s ${20*n} N weight.`, `2T = ${20*n}, giving T = ${10*n} N.`],
        [`Find your downward holding force in N.`, 10*n, `The tension is the same along this ideal rope.`, `At the free end you hold with force ${10*n} N.`]
      ];
    }],
    [19, "Use a moving-pulley constraint", "The free mass moves twice as far as the movable pulley because two rope segments change length with the pulley.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mass A of ${n} kg hangs from a taut light rope that goes over a fixed pulley, under a movable pulley carrying mass B of ${8*n} kg, then up to a fixed point. All rope segments are vertical and pulleys are ideal. B moves down. Use g = 10 m/s².`,
        [`Find B’s downward acceleration in m/s².`, 5, `Use aA = 2aB upward, T − mAg = 2mAaB and mBg − 2T = mBaB.`, `Eliminate T. The effective coefficient of aB is mB + 4mA = ${12*n} kg, so aB = ${60*n}/${12*n} = 5 m/s².`],
        [`Find the tension in N.`, 20*n, `A rises with acceleration 10 m/s².`, `T = ${n} × (10 + 10) = ${20*n} N.`]
      ];
    }],
    [3, "Use force to reverse momentum", "For constant net force, Fnet Δt equals the signed change in momentum.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object of mass ${n} kg starts at 4 m/s east and leaves a contact moving at 2 m/s west after 0.5 s. East is positive.`,
        [`Find its signed momentum change in kg·m/s.`, -6*n, `Subtract +4 m/s from −2 m/s before multiplying by mass.`, `Δp = ${n} × (−2 − 4) = −${6*n} kg·m/s.`],
        [`Find the signed average net force in N.`, -12*n, `Use the signed momentum change divided by the time interval.`, `Favg = (−${6*n})/0.5 = −${12*n} N.`]
      ];
    }],
    [15, "Solve a three-cart challenge from a reading", "A measured internal force yields the common acceleration once you know which mass the force accelerates.", variant => {
      const n = 2 + variant % 4;
      return [
        `On a smooth floor the front cart has mass ${3*n} kg, the middle ${2*n} kg and the rear ${n} kg. Light taut strings connect consecutive carts. A rightward pull acts on the front cart. The rear string reads ${3*n} N.`,
        [`Find the forward acceleration in m/s².`, 3, `Isolate the rear cart, which feels only its string horizontally.`, `a = ${3*n}/${n} = 3 m/s².`],
        [`Find the external pull in N.`, 18*n, `Use the same acceleration and all three masses for the whole-system equation.`, `F = ${6*n} × 3 = ${18*n} N. The front string would read ${9*n} N.`]
      ];
    }]
  ]
};
