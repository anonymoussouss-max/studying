// Original guided examples based on the ALLEN Kinematics module's relative and dependent motion sections.
(window.KgPhysicalCourses ||= {})['p-relative-motion'] = {
  name: 'Relative Motion',
  source: 'ALLEN · Particle Kinematics',
  lessons: [
    [16, "Choose the observer", "A relative position is object position minus observer position, using a common axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `East is positive. Object A is at ${4*n} m and observer B is at ${n} m.`,
        [`Find A's signed position relative to B in m.`, 3*n, `Subtract B's position from A's.`, `A is +${3*n} m relative to B.`],
        [`Find B's signed position relative to A in m.`, -3*n, `Swap the subtraction order.`, `B is −${3*n} m relative to A.`]
      ];
    }],
    [16, "Use two negative positions", "Positions west of the origin can still have a positive relative separation.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take east positive. A is at −${n} m and observer B is at −${4*n} m.`,
        [`Find the signed position of A relative to B in m.`, 3*n, `Subtract B's negative position.`, `−${n} − (−${4*n}) = ${3*n} m.`],
        [`Find their unsigned separation in m.`, 3*n, `Distance between positions is the magnitude of their difference.`, `They are ${3*n} m apart.`]
      ];
    }],
    [16, "Find the rate of a changing gap", "Relative velocity equals object velocity minus observer velocity in the same frame.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two cyclists move east. A travels at ${5*n} m/s and B at ${2*n} m/s.`,
        [`Find A's velocity relative to B in m/s.`, 3*n, `Subtract B's eastward velocity from A's.`, `A moves at +${3*n} m/s in B's frame.`],
        [`Find B's velocity relative to A in m/s.`, -3*n, `Reverse the subtraction.`, `B moves at −${3*n} m/s in A's frame.`]
      ];
    }],
    [16, "Subtract velocities of opposite signs", "When object and observer travel in opposite directions, signed subtraction can add their speed magnitudes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A moves east at ${4*n} m/s and B travels west at ${n} m/s. East is positive.`,
        [`Find B's signed ground velocity in m/s.`, -n, `West has a negative sign.`, `vB = −${n} m/s.`],
        [`Find A's velocity relative to B in m/s.`, 5*n, `Subtract −${n} from +${4*n}.`, `The relative velocity is +${5*n} m/s.`]
      ];
    }],
    [16, "Recognise shared velocity", "If both objects have identical velocities, their relative position stays fixed while that velocity persists.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two carts move on the same straight line at ${n} m/s east. A starts 12 m ahead of B.`,
        [`Find A's relative velocity in m/s.`, 0, `The ground velocities cancel.`, `The relative velocity vanishes.`],
        [`Find the gap in m after 4 s at those velocities.`, 12, `Neither cart gains on the other.`, `The separation stays 12 m.`]
      ];
    }],
    [16, "Close a gap head-on", "Objects meet when their relative position becomes zero. Opposite motions toward each other make the gap close at the sum of their speeds.", variant => {
      const n = 2 + variant % 4;
      return [
        `A and B start ${30*n} m apart and approach with respective speeds ${4*n} and ${2*n} m/s.`,
        [`Find closing speed in m/s.`, 6*n, `Add the speeds toward one another.`, `The gap shrinks by ${6*n} m each second.`],
        [`Find time until the meeting in s.`, 5, `Divide initial gap by closing speed.`, `${30*n} ÷ ${6*n} = 5 s.`]
      ];
    }],
    [16, "Overtake a slower object", "In the lead object's frame, a faster follower gains at the speed difference.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rides behind B by ${15*n} m. Both travel east, at ${5*n} and ${2*n} m/s respectively.`,
        [`Find closing speed in m/s.`, 3*n, `Subtract the slower speed from the faster speed.`, `The gap shrinks at ${3*n} m/s.`],
        [`Find time for A to draw level with B in s.`, 5, `Divide the gap by closing speed.`, `${15*n} ÷ ${3*n} = 5 s.`]
      ];
    }],
    [16, "Find the meeting coordinate", "Solve for the time using relative motion, then switch back to a single ground coordinate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A leaves x = 0 at +${2*n} m/s. B leaves x = ${20*n} m at −${3*n} m/s at the same time.`,
        [`Find their meeting time in s.`, 4, `The closing speed is ${5*n} m/s.`, `${20*n} ÷ ${5*n} = 4 s.`],
        [`Find their meeting coordinate in m.`, 8*n, `A travels at ${2*n} m/s for that whole interval.`, `A arrives at x = ${8*n} m. B arrives at the same coordinate.`]
      ];
    }],
    [16, "Fit a delayed start into a chase", "Measure the gap at the instant the second object begins moving. Start the chase clock at that instant.", variant => {
      const n = 2 + variant % 4;
      return [
        `A walker leaves a marker at ${2*n} m/s. Three seconds later a cyclist leaves the same marker at ${5*n} m/s in the same direction.`,
        [`Find the walker's lead in m when the cyclist starts.`, 6*n, `Use the walker's three seconds of head start.`, `The lead is ${6*n} m.`],
        [`Find the catch-up time in s measured from the cyclist's start.`, 2, `Divide the lead by the positive speed difference, ${3*n} m/s.`, `The cyclist needs two seconds to close the gap.`]
      ];
    }],
    [16, "Compute a moving gap with no meeting", "Check the sign of relative velocity against the initial relative position. A positive gap growing positive has no future zero at constant velocities.", variant => {
      const n = 2 + variant % 4;
      return [
        `A is ${n} m east of B. A moves east at ${4*n} m/s and B at ${n} m/s.`,
        [`Find A's signed velocity relative to B in m/s.`, 3*n, `Subtract the observer's speed.`, `A separates from B at +${3*n} m/s.`],
        [`Find the gap after 3 s in m.`, 10*n, `Add the initial gap to three seconds of separation growth.`, `${n} + ${9*n} = ${10*n} m.`]
      ];
    }],
    [16, "Account for object length when passing", "Passing is complete when the rear of the faster object clears the front of the slower one. The relative travel can span both lengths.", variant => {
      const n = 2 + variant % 4;
      return [
        `Train A of length ${20*n} m overtakes B of length ${40*n} m. Ground speeds are ${8*n} and ${5*n} m/s. Start the clock when A's front reaches B's rear.`,
        [`Find the needed relative travel in m.`, 60*n, `Clear both train lengths.`, `${20*n} + ${40*n} = ${60*n} m.`],
        [`Find time to pass completely in s.`, 20, `Use the speed difference ${3*n} m/s.`, `${60*n} ÷ ${3*n} = 20 s.`]
      ];
    }],
    [16, "Add relative velocities through a chain", "The intermediate frame cancels in vA/C = vA/B + vB/C. Keep one consistent sign convention.", variant => {
      const n = 2 + variant % 4;
      return [
        `A conveyor surface moves +${2*n} m/s relative to the floor. A parcel moves +${n} m/s relative to its surface.`,
        [`Find the parcel's velocity relative to the floor in m/s.`, 3*n, `Add relative velocity to the velocity of the intermediate frame.`, `${n} + ${2*n} = ${3*n} m/s.`],
        [`Find floor velocity as seen from the parcel in m/s.`, -3*n, `Reverse the frame pair.`, `The floor is seen moving at −${3*n} m/s.`]
      ];
    }],
    [16, "Transform acceleration between frames", "In translating axes, relative acceleration is the difference of the two accelerations. Axes here do not rotate.", variant => {
      const n = 2 + variant % 4;
      return [
        `Object A accelerates at +${3*n} m/s² while observer B accelerates at +${n} m/s² in the same direction.`,
        [`Find A's relative acceleration in m/s².`, 2*n, `Subtract the observer acceleration.`, `The relative acceleration is +${2*n} m/s².`],
        [`If relative velocity starts at zero, find it after 3 s in m/s.`, 6*n, `Multiply by elapsed time.`, `Relative speed grows to +${6*n} m/s.`]
      ];
    }],
    [16, "Use a relative acceleration to find meeting time", "Relative position follows the same constant-acceleration formula when each original acceleration is constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `A starts ${8*n} m ahead of B. Their initial velocities are equal. A's acceleration is +${n} m/s² and B's is +${2*n} m/s².`,
        [`Find A's relative acceleration in m/s².`, -n, `Subtract B's acceleration from A's.`, `A accelerates at −${n} m/s² relative to B.`],
        [`Find the seconds until their positions coincide.`, 4, `Solve 0 = ${8*n} − ½ × ${n} × t².`, `t² = 16, so meeting is at t = 4 s.`]
      ];
    }],
    [16, "Subtract two perpendicular velocities", "Subtraction works component by component even when object and observer move in different directions.", variant => {
      const n = 2 + variant % 4;
      return [
        `One object moves east at ${3*n} m/s. The observer moves north at ${4*n} m/s. Use east and north as positive axes.`,
        [`Find the north component of the object's relative velocity in m/s.`, -4*n, `The object has zero north velocity. Subtract the observer's north velocity.`, `The relative north component is −${4*n} m/s.`],
        [`Find the magnitude of the relative velocity in m/s.`, 5*n, `Combine the east and north components as perpendicular legs.`, `The 3–4–5 pattern gives ${5*n} m/s.`]
      ];
    }],
    [16, "Advance a relative position vector", "Initial relative position plus relative velocity times time gives the new relative position in a constant-velocity model.", variant => {
      const n = 2 + variant % 4;
      return [
        `Initial position of A from B is (${n}, ${2*n}) m. A's relative velocity is (${n}, −${n}) m/s.`,
        [`Find A's relative x-coordinate after 2 s in m.`, 3*n, `Add the initial x and the x displacement in two seconds.`, `${n} + ${2*n} = ${3*n} m.`],
        [`Find the separation at that time in m.`, 3*n, `The y-coordinate reaches zero.`, `The relative position is (${3*n}, 0) m, so separation is ${3*n} m.`]
      ];
    }],
    [16, "Find closest separation in planar motion", "For constant relative velocity along x, closest passage occurs when the relative x-coordinate reaches zero, if that time lies in the future.", variant => {
      const n = 2 + variant % 4;
      return [
        `A has initial relative position (${6*n}, ${4*n}) m from B and relative velocity (−${3*n}, 0) m/s.`,
        [`Find the time of closest approach in s.`, 2, `Solve ${6*n} − ${3*n}t = 0.`, `Closest passage occurs after 2 s.`],
        [`Find the minimum separation in m.`, 4*n, `The north separation never changes.`, `Only the ${4*n} m perpendicular gap remains.`]
      ];
    }],
    [16, "Read apparent rain direction", "Rain velocity relative to a moving observer is rain's ground velocity minus observer velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `Rain falls straight down at ${4*n} m/s. An observer cycles east at ${3*n} m/s. East and up are positive.`,
        [`Find the apparent east component of rain in m/s.`, -3*n, `Rain has no horizontal ground velocity. Subtract the cyclist's velocity.`, `The drops have a westward component in the cyclist's frame.`],
        [`Find apparent rain speed in m/s.`, 5*n, `Combine the two perpendicular component magnitudes.`, `The relative speed is ${5*n} m/s.`]
      ];
    }],
    [16, "Find a rain angle from vertical", "For a tilt measured from the vertical, tangent is horizontal magnitude divided by downward magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `Rain falls vertically at ${4*n} m/s, and a walker moves east at ${3*n} m/s.`,
        [`Find tangent of its apparent angle from the downward vertical.`, 0.75, `Use the rider's speed for the horizontal magnitude.`, `tan θ = 3/4.`],
        [`Find the angle to the nearest tenth of a degree.`, 36.9, `Take the inverse tangent of 3/4.`, `The apparent tilt is approximately 36.9°.`]
      ];
    }],
    [16, "Choose a walking speed so rain appears vertical", "When the observer matches the rain's horizontal ground velocity, the relative horizontal component vanishes.", variant => {
      const n = 2 + variant % 4;
      return [
        `Rain moves east at ${n} m/s as it falls at ${4*n} m/s. An observer can walk east along level ground.`,
        [`Find the walking speed in m/s for rain to appear vertical.`, n, `Set rain's horizontal velocity minus walking velocity to zero.`, `The observer should move east at ${n} m/s.`],
        [`Find the apparent downward speed at that walking speed in m/s.`, 4*n, `Changing the horizontal observer velocity leaves the downward component alone.`, `The apparent downward speed is ${4*n} m/s.`]
      ];
    }],
    [17, "Combine current and boat speed", "Boat velocity relative to land equals boat velocity relative to water plus water velocity relative to land.", variant => {
      const n = 2 + variant % 4;
      return [
        `A boat heads directly north at ${4*n} m/s relative to water. The river flows east at ${3*n} m/s.`,
        [`Find the boat's eastward velocity relative to the bank in m/s.`, 3*n, `The aim provides no eastward component relative to water.`, `The current supplies the full eastward component.`],
        [`Find its speed relative to the bank in m/s.`, 5*n, `The north and east components form perpendicular legs.`, `Its ground speed is ${5*n} m/s.`]
      ];
    }],
    [17, "Find river crossing time and drift", "Only the cross-stream component contributes to crossing. The downstream component builds drift in that same time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A river is ${20*n} m wide with eastward current ${2*n} m/s. A boat points north at ${4*n} m/s relative to water.`,
        [`Find crossing time in s.`, 5, `Divide width by the northward speed.`, `${20*n} ÷ ${4*n} = 5 s.`],
        [`Find downstream drift in m.`, 10*n, `Multiply current speed by crossing time.`, `${2*n} × 5 = ${10*n} m.`]
      ];
    }],
    [17, "Aim upstream for no drift", "Choose an upstream component that cancels the current. The remaining perpendicular component determines travel time.", variant => {
      const n = 2 + variant % 4;
      return [
        `Boat speed relative to water is ${5*n} m/s. Eastward current is ${3*n} m/s. The opposite point is ${16*n} m north.`,
        [`Find the signed eastward component of the boat's velocity relative to water in m/s.`, -3*n, `Use a westward component equal to the eastward current.`, `The net eastward component becomes zero.`],
        [`Find the time to cross directly opposite in s.`, 4, `The northward component is √(5²−3²) times ${n} = ${4*n} m/s.`, `${16*n} ÷ ${4*n} = 4 s.`]
      ];
    }],
    [17, "Compare fastest crossing with zero drift", "A straight-across heading maximises speed across the river. Steering upstream to eliminate drift uses some of the available swimming speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A swimmer has still-water speed ${5*n} m/s in eastward current ${3*n} m/s. The river is ${20*n} m wide north to south.`,
        [`Find the fastest crossing time in s.`, 4, `Point every bit of swimming velocity across the river.`, `${20*n} ÷ ${5*n} = 4 s.`],
        [`Find how many extra seconds the no-drift crossing takes.`, 1, `Cancel current with an upstream component, leaving ${4*n} m/s across.`, `The zero-drift path takes 5 s, one second more.`]
      ];
    }],
    [17, "Test no-drift feasibility", "To reach a point directly opposite in finite time, the boat needs both full current cancellation and a nonzero cross-stream component.", variant => {
      const n = 2 + variant % 4;
      return [
        `The current is ${6*n} m/s east and the boat can only move at ${5*n} m/s relative to water.`,
        [`Find the greatest westward component available in m/s, as a magnitude.`, 5*n, `Point entirely upstream to maximise that component.`, `The largest possible cancellation is ${5*n} m/s.`],
        [`Find the least possible eastward ground velocity in m/s over all headings.`, n, `Subtract maximal upstream speed from current.`, `At least ${n} m/s eastward motion remains. No heading cancels the current.`]
      ];
    }],
    [17, "Find drifting distance for a midstream wait", "A passive boat follows the water. Cross-stream velocity is zero while the boat is not paddling in this ideal example.", variant => {
      const n = 2 + variant % 4;
      return [
        `A boat spends 2 s drifting with east current ${n} m/s, then paddles north at ${3*n} m/s relative to water for 4 s in the same current.`,
        [`Find total eastward drift in m.`, 6*n, `The current acts in both stages for 6 s in total.`, `Eastward drift is ${n} × 6 = ${6*n} m.`],
        [`Find total northward motion in m.`, 12*n, `Count northward progress only during the paddling stage.`, `Northward motion is ${3*n} × 4 = ${12*n} m.`]
      ];
    }],
    [16, "Compare airspeed and ground speed", "Airspeed is relative to the moving air. Wind must be added to obtain velocity relative to ground.", variant => {
      const n = 2 + variant % 4;
      return [
        `A small glider's airspeed is ${5*n} m/s due east. Uniform wind velocity is ${2*n} m/s west.`,
        [`Find ground speed in m/s.`, 3*n, `Use signed airspeed plus signed wind velocity.`, `${5*n} − ${2*n} = ${3*n} m/s east.`],
        [`Find time to travel ${12*n} m over the ground in s.`, 4, `Divide displacement by the ground speed.`, `Time is ${12*n} ÷ ${3*n} = 4 s.`]
      ];
    }],
    [16, "Cancel crosswind to keep a straight track", "A straight ground track requires the vehicle's sideways air velocity to cancel sideways wind.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model plane has airspeed ${5*n} m/s. The wind moves east at ${3*n} m/s. Its intended ground track is due north.`,
        [`Find the signed eastward component of velocity relative to air in m/s.`, -3*n, `The sideways components must cancel.`, `The required air component is −${3*n} m/s.`],
        [`Find the resulting northward ground speed in m/s.`, 4*n, `Find the remaining perpendicular component using the 3–4–5 triangle.`, `The northward ground speed is ${4*n} m/s.`]
      ];
    }],
    [18, "Keep a rope length fixed", "For one rope over a fixed pulley, the two vertical segment lengths sum to a constant. Their signed rates sum to zero if downward is positive on both sides.", variant => {
      const n = 2 + variant % 4;
      return [
        `A moves downward at ${n} m/s and is tied to B over a fixed pulley. Assume a massless inextensible taut rope.`,
        [`Find total signed rate of change of the two hanging segment lengths in m/s.`, 0, `The fixed pulley contribution is constant as well.`, `The sum of hanging segment lengths does not change.`],
        [`Find B's signed downward velocity in m/s.`, -n, `Its segment shortens as A's lengthens.`, `B moves upward at ${n} m/s, so its signed downward velocity is −${n} m/s.`]
      ];
    }],
    [18, "Count two supports of a moving pulley", "If two rope segments each shorten when one moving pulley rises, their total shortening is twice the pulley displacement. A free segment lengthens by that amount.", variant => {
      const n = 2 + variant % 4;
      return [
        `A free end is pulled down ${6*n} m. The two supporting segments are vertical, their other ends fixed, and the rope stays taut. Ignore changing contact arc lengths.`,
        [`Find the combined decrease of the two supporting lengths in m.`, 6*n, `The total rope length remains unchanged.`, `They shorten by the free segment's ${6*n} m increase.`],
        [`Find the pulley's upward displacement in m.`, 3*n, `Both supporting segments shorten by the same amount.`, `${6*n} ÷ 2 = ${3*n} m upward.`]
      ];
    }],
  ]
};
