// Original one-dimensional motion exercises based on checked ALLEN Kinematics pages.
(window.KgPhysicalCourses ||= {})['p-kinematics-1d'] = {
  name: 'One-Dimensional Kinematics',
  source: 'ALLEN · Particle Kinematics',
  lessons: [
    [1, "Choose an origin and direction", "A coordinate tells you where an object is relative to an origin. A negative coordinate means the object is on the negative side.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take east as positive. A trolley is ${n} m west of a marker and later is ${2*n} m east of it.`,
        [`Find its starting coordinate in m.`, -n, `West is on the negative side of the chosen origin.`, `The coordinate is −${n} m.`],
        [`Find its signed displacement in m.`, 3*n, `Subtract the starting coordinate from the final coordinate.`, `${2*n} − (−${n}) = +${3*n} m.`]
      ];
    }],
    [2, "Separate distance from displacement", "Distance adds each leg of a route. Displacement uses the final and initial positions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Walk ${4*n} m in +x, then ${n} m in −x.`,
        [`Find the distance travelled in m.`, 5*n, `Count both legs with positive length.`, `Distance is ${4*n} + ${n} = ${5*n} m.`],
        [`Find signed displacement in m.`, 3*n, `Subtract the return leg.`, `Displacement is ${4*n} − ${n} = ${3*n} m.`]
      ];
    }],
    [2, "Average speed and average velocity", "Average speed uses total distance. Average velocity uses signed displacement. Both use the full elapsed time.", variant => {
      const n = 2 + variant % 4;
      return [
        `Move ${6*n} m east in 3 s and ${2*n} m west in 1 s. East is positive.`,
        [`Find average speed in m/s.`, 2*n, `Divide ${8*n} m of total path by 4 s.`, `The average speed is ${2*n} m/s.`],
        [`Find average velocity in m/s.`, n, `Use signed displacement of ${4*n} m over 4 s.`, `The average velocity is +${n} m/s.`]
      ];
    }],
    [2, "Equal distances at different speeds", "For average speed, add the travel times. A slower leg of equal length uses more of the elapsed time.", variant => {
      const n = 2 + variant % 4;
      return [
        `Travel ${12*n} m at ${n} m/s, then ${12*n} m at ${3*n} m/s in the same direction.`,
        [`Find the total time in s.`, 16, `Divide each distance by its own speed.`, `12 s + 4 s = 16 s.`],
        [`Find average speed in m/s.`, 1.5*n, `Divide the combined distance by 16 s.`, `${24*n} ÷ 16 = ${1.5*n} m/s.`]
      ];
    }],
    [3, "Read the speed at an instant", "Velocity is the local slope of position versus time. Use the tangent rather than a wide secant when the graph curves.", variant => {
      const n = 2 + variant % 4;
      return [
        `The tangent to a position graph drops ${6*n} m from t = 1 s to t = 4 s.`,
        [`Find the signed tangent slope in m/s.`, -2*n, `Use a negative position change over a positive time change.`, `−${6*n} ÷ 3 = −${2*n} m/s.`],
        [`Find the instantaneous speed in m/s at that tangent.`, 2*n, `Speed is the magnitude of velocity.`, `The speed is ${2*n} m/s.`]
      ];
    }],
    [5, "Predict uniform motion", "If velocity is constant, each equal time interval gives the same signed displacement.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object starts at x = ${n} m and moves with velocity −${n} m/s for 3 s.`,
        [`Find displacement over the interval in m.`, -3*n, `Multiply signed velocity by elapsed time.`, `−${n} × 3 = −${3*n} m.`],
        [`Find its final coordinate in m.`, -2*n, `Add the displacement to the starting coordinate.`, `${n} − ${3*n} = −${2*n} m.`]
      ];
    }],
    [3, "Calculate average acceleration", "Average acceleration is signed change in velocity divided by elapsed time.", variant => {
      const n = 2 + variant % 4;
      return [
        `Velocity changes from −${n} m/s to +${3*n} m/s in 4 s.`,
        [`Find the signed change in velocity in m/s.`, 4*n, `Subtract the negative starting velocity.`, `${3*n} − (−${n}) = ${4*n} m/s.`],
        [`Find average acceleration in m/s².`, n, `Divide the velocity change by four seconds.`, `The average acceleration is +${n} m/s².`]
      ];
    }],
    [3, "Check speed when acceleration opposes motion", "Speed decreases when velocity and acceleration have opposite signs, until velocity reaches zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `At the start v = −${5*n} m/s. Constant acceleration is +${n} m/s² for 2 s.`,
        [`Find the signed new velocity in m/s.`, -3*n, `Add +${2*n} m/s to the start.`, `−${5*n} + ${2*n} = −${3*n} m/s.`],
        [`Find the magnitude of the decrease in speed in m/s.`, 2*n, `Compare velocity magnitudes before and after.`, `Speed falls from ${5*n} to ${3*n} m/s.`]
      ];
    }],
    [6, "Read signed area under velocity", "The area between a velocity graph and its axis gives displacement. Regions below the axis count negative.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object has velocity +${3*n} m/s for 2 s followed by velocity −${n} m/s for 3 s.`,
        [`Find net displacement in m.`, 3*n, `Add the positive rectangle and the negative rectangle.`, `${6*n} − ${3*n} = +${3*n} m.`],
        [`Find total distance in m.`, 9*n, `Add both rectangle magnitudes.`, `${6*n} + ${3*n} = ${9*n} m.`]
      ];
    }],
    [6, "Read a triangular velocity graph", "A linear ramp from zero velocity forms a triangle. Its area is half base times height.", variant => {
      const n = 2 + variant % 4;
      return [
        `Speed rises from zero to ${4*n} m/s over 4 s in +x with constant acceleration.`,
        [`Find acceleration in m/s² from the graph slope.`, n, `Divide the rise in velocity by the time.`, `${4*n}/4 = ${n} m/s².`],
        [`Find displacement in m from the triangle.`, 8*n, `Use half of the base times the height.`, `½ × 4 × ${4*n} = ${8*n} m.`]
      ];
    }],
    [7, "Read a trapezoid under velocity", "A linearly changing velocity can be averaged using its two endpoints.", variant => {
      const n = 2 + variant % 4;
      return [
        `Velocity rises linearly from ${2*n} to ${6*n} m/s in 3 s.`,
        [`Find mean velocity in m/s.`, 4*n, `Take half the sum of the endpoints.`, `(${2*n} + ${6*n})/2 = ${4*n} m/s.`],
        [`Find displacement in m.`, 12*n, `Multiply the mean velocity by the interval.`, `${4*n} × 3 = ${12*n} m.`]
      ];
    }],
    [6, "Integrate constant acceleration from a graph", "Area under the acceleration–time graph is the velocity change. Add it to the initial velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object starts at ${n} m/s. Acceleration stays at −${2*n} m/s² for 3 s.`,
        [`Find the signed area under a(t) in m/s.`, -6*n, `Use the rectangle area with the negative sign.`, `−${2*n} × 3 = −${6*n} m/s.`],
        [`Find final signed velocity in m/s.`, -5*n, `Add the change to the starting velocity.`, `${n} − ${6*n} = −${5*n} m/s.`]
      ];
    }],
    [6, "Find time to a stop", "With constant opposing acceleration, use v = u + at and set v to zero at the instant of stopping.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bicycle starts at ${6*n} m/s and brakes uniformly at −${2*n} m/s².`,
        [`Find the stop time in seconds.`, 3, `The speed loses ${2*n} m/s each second.`, `It takes ${6*n}/${2*n} = 3 s.`],
        [`Find its displacement before stopping in m.`, 9*n, `Average initial and final velocities, then multiply by 3 s.`, `The mean is ${3*n} m/s, so displacement is ${9*n} m.`]
      ];
    }],
    [6, "Calculate position with constant acceleration", "Use x = x₀ + ut + ½at² with signed u and a measured in the same axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start at x₀ = −${n} m with u = ${2*n} m/s and a = ${n} m/s². Look after 2 s.`,
        [`Find the acceleration contribution ½at² in m.`, 2*n, `Square the 2 s before multiplying.`, `½ × ${n} × 4 = ${2*n} m.`],
        [`Find the final coordinate in m.`, 5*n, `Combine the starting position, ut, and acceleration contribution.`, `−${n} + ${4*n} + ${2*n} = ${5*n} m.`]
      ];
    }],
    [7, "Use the time-free relation", "For constant acceleration, v² = u² + 2aΔx links speed and displacement without time.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take u = ${3*n} m/s, a = 2 m/s², and displacement ${4*n*n} m in +x.`,
        [`Find 2aΔx in m²/s².`, 16*n*n, `Multiply 2 by a and by displacement.`, `The change in v² is ${16*n*n} m²/s².`],
        [`Find the final speed in m/s.`, 5*n, `Add u² and take the positive square root.`, `The squared speed is ${25*n*n}; the speed is ${5*n} m/s.`]
      ];
    }],
    [7, "Find an acceleration from a stopping distance", "A speed squared falling to zero over positive displacement requires negative acceleration in that axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object moving at ${4*n} m/s brakes to rest over ${4*n*n} m along +x.`,
        [`Find the signed change v² − u² in m²/s².`, -16*n*n, `Final squared speed is zero.`, `The change is −${16*n*n} m²/s².`],
        [`Find the constant acceleration in m/s².`, -2, `Divide by twice the displacement.`, `−${16*n*n}/(2 × ${4*n*n}) = −2 m/s².`]
      ];
    }],
    [7, "Handle a reversal before finding distance", "If velocity changes sign, split at the turning point. Summing signed areas gives displacement. Summing magnitudes gives distance.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object starts at ${2*n} m/s and has acceleration −${n} m/s² for 4 s.`,
        [`Find the time at which velocity changes sign, in s.`, 2, `Set ${2*n} − ${n}t = 0.`, `Velocity crosses zero at 2 s.`],
        [`Find the total distance travelled in 4 s.`, 4*n, `There are two equal triangular speed areas.`, `Each area is ½ × 2 × ${2*n} = ${2*n} m, giving ${4*n} m.`]
      ];
    }],
    [7, "Compare displacement in successive seconds", "Use position at both interval endpoints. The displacement during one second is a difference of positions.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object starts at rest with constant acceleration ${2*n} m/s².`,
        [`Find displacement from t = 0 to t = 3 s in m.`, 9*n, `Use ½at² from the start.`, `At 3 s, displacement is ${9*n} m.`],
        [`Find displacement during the third second alone in m.`, 5*n, `Subtract the position at 2 s from the position at 3 s.`, `${9*n} − ${4*n} = ${5*n} m.`]
      ];
    }],
    [8, "Link two constant-acceleration stages", "Find the end velocity of the first stage, then use it as the starting velocity for the next stage.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cart starts at rest. It accelerates at ${n} m/s² for 2 s, then continues at the resulting constant velocity for 3 s.`,
        [`Find velocity at the end of the ramp in m/s.`, 2*n, `Add acceleration times ramp duration to zero.`, `The ramp ends at ${2*n} m/s.`],
        [`Find total displacement in m.`, 8*n, `Add triangular ramp area to the rectangle at constant velocity.`, `First ${2*n} m, then ${6*n} m, for ${8*n} m total.`]
      ];
    }],
    [7, "Drop an object from rest", "Choose down as positive in free fall. Near Earth take the stated constant g and ignore air resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `Drop an object from rest. Take g = 10 m/s² and elapsed time ${n} s before it hits anything.`,
        [`Find its speed in m/s.`, 10*n, `Use v = gt.`, `The downward speed is ${10*n} m/s.`],
        [`Find fall distance in m.`, 5*n*n, `With zero initial velocity, distance is ½gt².`, `½ × 10 × ${n}² = ${5*n*n} m.`]
      ];
    }],
    [7, "Throw straight up", "Take up as positive so acceleration is −g. At the highest point the velocity is momentarily zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `Throw an object vertically with speed ${10*n} m/s. Use g = 10 m/s² and ignore drag.`,
        [`Find time to the highest point in s.`, n, `The upward velocity drops by 10 m/s each second.`, `It reaches zero at ${n} s.`],
        [`Find the maximum height above launch in m.`, 5*n*n, `Use the mean upward velocity up to the peak.`, `½ × ${10*n} × ${n} = ${5*n*n} m.`]
      ];
    }],
    [7, "Return to launch height", "For vertical motion with constant downward acceleration, the return to the same height has zero displacement. The speed there matches the launch speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A projectile is thrown straight up at ${10*n} m/s and returns to the launch height. Use g = 10 m/s².`,
        [`Find total elapsed time in s.`, 2*n, `Up and down legs take equal times in this ideal model.`, `The time is 2 × ${n} = ${2*n} s.`],
        [`Find signed velocity on its return in m/s with up positive.`, -10*n, `Its direction is downward at the same height.`, `Return velocity is −${10*n} m/s.`]
      ];
    }],
    [8, "Find the distance in the last second of a fall", "Find positions at t and t−1. The last-second distance is their difference, not the total distance divided by time.", variant => {
      const n = 2 + variant % 4;
      return [
        `An object falls from rest and lands after ${n} s. Take g = 10 m/s².`,
        [`Find the full distance fallen in m.`, 5*n*n, `Use ½gt² for the full time.`, `Full height is ${5*n*n} m.`],
        [`Find the distance in the last second in m.`, 10*n-5, `Subtract 5(t−1)² from 5t².`, `The last second accounts for ${10*n-5} m.`]
      ];
    }],
    [5, "Differentiate a position function", "The derivative of x(t) is velocity. Differentiate again for acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A coordinate in metres is x(t) = ${n}t² − 4t with time in seconds.`,
        [`Find v at t = 2 s in m/s.`, 4*n-4, `Differentiate the quadratic and the linear term.`, `v(t) = ${2*n}t − 4, so v(2) = ${4*n-4}.`],
        [`Find acceleration in m/s².`, 2*n, `Differentiate the velocity function.`, `The acceleration is the constant ${2*n} m/s².`]
      ];
    }],
    [5, "Locate a turning point from a polynomial", "A turn occurs when velocity changes sign. A root of velocity is only a candidate until the sign change is checked.", variant => {
      const n = 2 + variant % 4;
      return [
        `Position is x = t² − ${2*n}t in metres with t ≥ 0 in seconds.`,
        [`Find the time when v = 0 in s.`, n, `First get v = 2t − ${2*n}.`, `The zero is at t = ${n} s, and v changes from negative to positive.`],
        [`Find the position at the turn in m.`, -n*n, `Substitute the turning time into position.`, `x(${n}) = −${n*n} m.`]
      ];
    }],
    [8, "Integrate velocity to find displacement", "Displacement is the time integral of velocity. A constant in v contributes a term linear in time.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let v(t) = ${n} + 3t² in m/s. Integrate from 0 to 2 s.`,
        [`Find displacement from the constant term alone in m.`, 2*n, `A constant velocity gives a rectangle.`, `The constant term contributes ${2*n} m.`],
        [`Find total displacement in m.`, 2*n+8, `The integral of 3t² is t³, giving 8 more metres.`, `The total is ${2*n} + 8 = ${2*n+8} m.`]
      ];
    }],
    [8, "Integrate variable acceleration", "First integrate acceleration to find the change of velocity. Include the initial velocity before integrating to find displacement.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle has a(t) = 2t in m/s² and v(0) = ${n} m/s.`,
        [`Find v(2) in m/s.`, n+4, `Integrate the acceleration from 0 to 2.`, `v(t) = ${n} + t², so v(2) = ${n+4}.`],
        [`Find displacement between 0 and 2 s in m.`, 2*n+8/3, `Integrate velocity, including its initial constant.`, `Displacement is ${2*n} + 8/3 m.`]
      ];
    }],
    [9, "Use position-dependent acceleration", "From a = v dv/dx, integrate a(x) over position to find half the change of squared speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `Starting at rest at x = 0, an object experiences a(x) = 4x in SI units. It moves in +x to x = ${n} m.`,
        [`Find the integral of a(x) from 0 to ${n} in m²/s².`, 2*n*n, `The antiderivative of 4x is 2x².`, `Its value at ${n} minus its value at zero is ${2*n*n}.`],
        [`Find the speed at that position in m/s.`, 2*n, `The integral gives ½v² because the start speed is zero.`, `v² = ${4*n*n}, so the speed is ${2*n} m/s.`]
      ];
    }],
    [10, "Use acceleration that depends on velocity", "When dv/dt = −kv with constant k, a positive initial velocity decays exponentially without reversing.", variant => {
      const n = 2 + variant % 4;
      return [
        `Initial velocity is ${4*n} m/s. Use k = ln 2 s⁻¹.`,
        [`Find the velocity after 1 s in m/s.`, 2*n, `The exponential factor after 1 s is e^(−ln 2) = 1/2.`, `The velocity halves to ${2*n} m/s.`],
        [`Find the velocity after 2 s in m/s.`, n, `Apply a second factor of one half.`, `The velocity is now ${n} m/s.`]
      ];
    }],
    [5, "Compare turning and passing the origin", "Position zero marks the origin. Velocity zero marks a possible reversal. They are separate conditions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use x(t) = t² − ${2*n}t in metres, with t ≥ 0. Ignore the initial origin crossing at t = 0.`,
        [`Find the later time when x = 0, in s.`, 2*n, `Factor x(t) as t(t − ${2*n}).`, `The later crossing is t = ${2*n} s.`],
        [`Find signed velocity at that later crossing in m/s.`, 2*n, `Use v = 2t − ${2*n} at t = ${2*n}.`, `Velocity is +${2*n} m/s, so the object passes through instead of turning there.`]
      ];
    }],
  ]
};
