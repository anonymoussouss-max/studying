// Original guided problems based on the ALLEN physics modules’ circular motion sections.
(window.KgPhysicalCourses ||= {})['p-circular-motion'] = {
  name: 'Circular Motion',
  source: 'ALLEN Physics modules',
  lessons: [
    ["38 (Newton’s Laws of Motion)", "Start with arc length", "An angle in radians equals the arc length divided by the radius.", variant => {
      const n = 2 + variant % 4;
      return [
        `A point moves along a circular path of radius ${n} m and turns through 2 radians.`,
        [`Find the arc length in m.`, 2*n, `Multiply the radius by the angle in radians.`, `s = ${n} × 2 = ${2*n} m.`],
        [`If it travels that arc in 4 s, find its average speed in m/s.`, n/2, `Divide the distance along the arc by the elapsed time.`, `vavg = ${2*n}/4 = ${n/2} m/s.`]
      ];
    }],
    ["20 (Kinematics)", "Convert turns to radians", "One revolution is 2π radians. Counting revolutions can simplify angular calculations.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wheel makes ${n} complete revolutions in 4 s at constant rate.`,
        [`How many multiples of π radians does it turn through?`, 2*n, `Each revolution contributes 2π radians.`, `The angle is ${2*n}π rad.`],
        [`Give its angular speed as a multiple of π rad/s.`, n/2, `Divide the accumulated angle by 4 s.`, `ω = ${n/2}π rad/s.`]
      ];
    }],
    ["20 (Kinematics)", "Assign angular signs", "A choice of positive rotation gives the sign of angular displacement and angular velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A disc turns clockwise through ${6*n} rad in 3 s without changing its angular speed. Counterclockwise is positive.`,
        [`Find signed angular displacement in rad.`, -6*n, `Clockwise is negative in this convention.`, `Δθ = −${6*n} rad.`],
        [`Find signed angular velocity in rad/s.`, -2*n, `Divide the signed displacement by 3 s.`, `ω = −${2*n} rad/s.`]
      ];
    }],
    ["38 (Newton’s Laws of Motion)", "Connect period and frequency", "The period is the time per lap. Frequency is laps per second.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rotor makes ${2*n} turns in ${n} s at constant angular speed.`,
        [`Find its frequency in Hz.`, 2, `Divide the number of turns by time.`, `f = ${2*n}/${n} = 2 Hz.`],
        [`Find its period in s.`, 0.5, `Take the reciprocal of frequency.`, `T = 1/2 = 0.5 s.`]
      ];
    }],
    ["38 (Newton’s Laws of Motion)", "Find speed from angular speed", "At fixed angular speed, points farther from the axis have greater tangential speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two beads at radii ${n} m and ${3*n} m rotate with the same platform at 2 rad/s.`,
        [`Find the inner bead’s speed in m/s.`, 2*n, `Use v = rω.`, `vinner = ${n} × 2 = ${2*n} m/s.`],
        [`Find the outer bead’s speed in m/s.`, 6*n, `Repeat with the larger radius.`, `vouter = ${3*n} × 2 = ${6*n} m/s.`]
      ];
    }],
    ["37 (Newton’s Laws of Motion)", "Distinguish a path from displacement", "A complete lap covers one circumference, returning the object to its starting position.", variant => {
      const n = 2 + variant % 4;
      return [
        `A marble follows one lap of a circle of radius ${n} m.`,
        [`Give the distance travelled as a multiple of π m.`, 2*n, `The length of one lap is 2πr.`, `The distance is ${2*n}π m.`],
        [`Find the magnitude of its displacement in m.`, 0, `Compare the endpoint and the starting point.`, `They coincide, so displacement is 0 m.`]
      ];
    }],
    ["38 (Newton’s Laws of Motion)", "Find inward acceleration", "Even at constant speed, a moving object needs inward acceleration to turn the velocity vector.", variant => {
      const n = 2 + variant % 4;
      return [
        `A puck moves at ${3*n} m/s in a circle of radius ${n} m. Its speed stays constant.`,
        [`Find its tangential acceleration in m/s².`, 0, `Tangential acceleration measures the rate of change of speed.`, `The speed is constant, so at = 0.`],
        [`Find its inward acceleration in m/s².`, 9*n, `Use ar = v²/r.`, `ar = (${3*n})²/${n} = ${9*n} m/s².`]
      ];
    }],
    ["38 (Newton’s Laws of Motion)", "Compare accelerations at fixed speed", "At the same linear speed, a tighter turn demands a greater inward acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cart travels at ${2*n} m/s first around a curve of radius ${n} m, then around one of radius ${2*n} m.`,
        [`Find its inward acceleration on the tighter curve in m/s².`, 4*n, `Divide speed squared by the smaller radius.`, `ar = (${2*n})²/${n} = ${4*n} m/s².`],
        [`Find its inward acceleration on the wider curve in m/s².`, 2*n, `The radius doubles and speed is unchanged.`, `The inward acceleration halves to ${2*n} m/s².`]
      ];
    }],
    ["38 (Newton’s Laws of Motion)", "Compare at fixed angular speed", "At fixed ω, inward acceleration grows with radius because speed also grows with radius.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two points at radii ${n} m and ${4*n} m co-rotate at 3 rad/s.`,
        [`Find the inner point’s inward acceleration in m/s².`, 9*n, `Use ar = ω²r.`, `ar = 9 × ${n} = ${9*n} m/s².`],
        [`Find the outer point’s inward acceleration in m/s².`, 36*n, `Use the same angular speed at four times the radius.`, `ar = 9 × ${4*n} = ${36*n} m/s².`]
      ];
    }],
    ["21 (Kinematics)", "Read tangent and radius as different directions", "The velocity is tangent to the circle. The inward acceleration is perpendicular to it at constant speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle is at the easternmost point of a circle of radius ${n} m. It travels counterclockwise at ${2*n} m/s. East and north are positive.`,
        [`Find the signed north component of velocity in m/s.`, 2*n, `At the easternmost point, the counterclockwise tangent points north.`, `vy = +${2*n} m/s.`],
        [`Find the signed east component of acceleration in m/s².`, -4*n, `Inward is west at this position. Use v²/r for the magnitude.`, `ax = −(${2*n})²/${n} = −${4*n} m/s².`]
      ];
    }],
    ["20 (Kinematics)", "Track constant angular acceleration", "At constant angular acceleration, use Δθ = ω₀t + αt²/2.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wheel starts at ω₀ = ${n} rad/s and speeds up at 2 rad/s² for 3 s.`,
        [`Find the final angular speed in rad/s.`, n+6, `Use ω = ω₀ + αt.`, `ω = ${n} + 6 = ${n+6} rad/s.`],
        [`Find the angular displacement in rad.`, 3*n+9, `Multiply the average of initial and final angular speeds by time.`, `Δθ = 3 × (${n} + 3) = ${3*n+9} rad.`]
      ];
    }],
    ["20 (Kinematics)", "Turn through a known angle", "Under constant α, ω² − ω₀² = 2αΔθ links speeds to angle directly.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rotor starts from rest and turns through ${4*n} rad with angular acceleration ${2*n} rad/s².`,
        [`Find the final angular speed in rad/s.`, 4*n, `Take the positive square root of 2αΔθ.`, `ω = √(2 × ${2*n} × ${4*n}) = ${4*n} rad/s.`],
        [`Find the elapsed time in s.`, 2, `Use t = ω/α for a start from rest.`, `t = ${4*n}/${2*n} = 2 s.`]
      ];
    }],
    ["38 (Newton’s Laws of Motion)", "Separate the two acceleration components", "Use at = rα to change speed and ar = rω² to change direction.", variant => {
      const n = 2 + variant % 4;
      return [
        `At one instant a marker at radius ${n} m has angular speed 2 rad/s and angular acceleration 3 rad/s² in the same sense as the motion.`,
        [`Find its forward tangential acceleration in m/s².`, 3*n, `Multiply radius by angular acceleration.`, `at = ${n} × 3 = ${3*n} m/s².`],
        [`Find the magnitude of its total acceleration in m/s².`, 5*n, `The inward component is ${4*n} m/s² and is perpendicular to the tangential component.`, `The 3–4–5 ratio gives ${5*n} m/s².`]
      ];
    }],
    ["38 (Newton’s Laws of Motion)", "Turn while slowing down", "A backward tangential acceleration reduces speed. The radial component stays inward.", variant => {
      const n = 2 + variant % 4;
      return [
        `At one instant a runner on a marked circle of radius ${n} m has speed ${2*n} m/s and is slowing at ${3*n} m/s². Forward along the path is positive tangentially.`,
        [`Find the signed tangential acceleration in m/s².`, -3*n, `The rate of change of speed is negative.`, `at = −${3*n} m/s².`],
        [`Find inward acceleration in m/s².`, 4*n, `The inward component uses the instantaneous speed squared.`, `ar = (${2*n})²/${n} = ${4*n} m/s² and points to the centre.`]
      ];
    }],
    ["39 (Newton’s Laws of Motion)", "Use a real force as the inward force", "Centripetal force is the net inward component of the actual forces on the body.", variant => {
      const n = 2 + variant % 4;
      return [
        `A puck of mass ${n} kg moves in a circle on a smooth horizontal table. A taut string pulls horizontally toward the centre. The radius is ${n} m and speed is ${2*n} m/s.`,
        [`Find its inward acceleration in m/s².`, 4*n, `Use v²/r.`, `ar = (${2*n})²/${n} = ${4*n} m/s².`],
        [`Find the string tension in N.`, 4*n*n, `Tension is the only horizontal force.`, `T = m ar = ${4*n*n} N.`]
      ];
    }],
    ["37 (Newton’s Laws of Motion)", "Release an object from circular motion", "When the inward force is removed and no net horizontal force remains, the object follows the tangent at release.", variant => {
      const n = 2 + variant % 4;
      return [
        `A puck at the northernmost point of a circle is moving clockwise at ${3*n} m/s when the string is cut. The table is smooth and horizontal. East and north are positive.`,
        [`Find signed east velocity just after release in m/s.`, 3*n, `At the top of the plan-view circle, clockwise motion points east.`, `vx = +${3*n} m/s.`],
        [`Find the northward displacement in m over the next 2 s.`, 0, `The puck has no northward velocity or acceleration after release.`, `Its displacement is entirely eastward.`]
      ];
    }],
    ["40 (Newton’s Laws of Motion)", "Turn on a level road", "Static friction can supply the whole inward force on an unbanked turn.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${10*n} kg test cart turns at ${2*n} m/s on a level circular track of radius ${2*n*n} m. Use g = 10 m/s².`,
        [`Find the inward friction magnitude required in N.`, 20*n, `Find v²/r, then multiply by mass.`, `ar = 2 m/s² and f = ${10*n} × 2 = ${20*n} N.`],
        [`Find the minimum μs for this speed.`, 0.2, `Divide the friction needed by the normal force mg.`, `μs,min = 2/10 = 0.2.`]
      ];
    }],
    ["40 (Newton’s Laws of Motion)", "Allow friction to turn and speed up", "When only friction acts horizontally, its radial and tangential components share one static limit.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cart travels around a level circle of radius ${n*n} m at ${3*n} m/s. At this instant it accelerates forward tangentially at 12 m/s². Use g = 10 m/s².`,
        [`Find its radial acceleration in m/s².`, 9, `Use the speed at that instant.`, `ar = (${3*n})²/${n*n} = 9 m/s².`],
        [`Find the minimum μs for both acceleration components.`, 1.5, `Find the total horizontal acceleration, then divide it by g.`, `√(9² + 12²) = 15 m/s², so μs,min = 1.5.`]
      ];
    }],
    ["40 (Newton’s Laws of Motion)", "Find a safe radius at a given speed", "At fixed speed, the static limit sets the minimum radius on a level curve.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cart travels at ${2*n} m/s. The level track has μs = 0.4 and g = 10 m/s².`,
        [`Find the maximum inward acceleration in m/s² before slip.`, 4, `Divide the static force limit μsmg by mass.`, `amax = μsg = 4 m/s².`],
        [`Find the tightest possible radius in m at this speed.`, n*n, `Set v²/r equal to 4 m/s².`, `rmin = (${2*n})²/4 = ${n*n} m.`]
      ];
    }],
    ["41 (Newton’s Laws of Motion)", "Bank a road without needing friction", "At design speed, the normal force supplies the inward component while its vertical component balances weight.", variant => {
      const n = 2 + variant % 4;
      return [
        `A curve of radius ${n*n} m has a design speed of ${2*n} m/s. It is banked so friction is zero at that speed. Use g = 10 m/s².`,
        [`Find inward acceleration in m/s².`, 4, `Evaluate v²/r.`, `ar = (${2*n})²/${n*n} = 4 m/s².`],
        [`Find tan of the banking angle.`, 0.4, `Divide the horizontal normal component by its vertical component.`, `tan θ = ar/g = 4/10 = 0.4.`]
      ];
    }],
    ["42 (Newton’s Laws of Motion)", "Find the high-speed limit on a bank", "Above design speed the car tends to slip up the bank. At the upper limit, friction points down the bank.", variant => {
      const n = 2 + variant % 4;
      return [
        `A track of radius ${n*n} m is banked with sin θ = 0.6 and cos θ = 0.8. μs = 0.25 and g = 10 m/s². A car of mass ${3*n} kg is at the upper speed limit.`,
        [`Find the normal force in N.`, 600*n/13, `The vertical equation is N cos θ − μsN sin θ = mg.`, `The vertical coefficient is 0.65, so N = ${30*n}/0.65 = ${600*n}/13 N.`],
        [`Find the maximum inward acceleration in m/s².`, 160/13, `The inward force is N(sin θ + μs cos θ). Divide by mass.`, `ar = 10 × 0.8/0.65 = 160/13 m/s².`]
      ];
    }],
    ["41 (Newton’s Laws of Motion)", "Find the low-speed limit on a bank", "Below design speed the car tends to slip down the bank. At the lower limit, friction points up and radially outward.", variant => {
      const n = 2 + variant % 4;
      return [
        `A track of radius ${n*n} m is banked with sin θ = 0.6 and cos θ = 0.8. μs = 0.25 and g = 10 m/s². A car of mass ${n} kg is at the lower speed limit.`,
        [`Find the normal force in N.`, 200*n/19, `Here the vertical friction component points upward. Use N(cos θ + μs sin θ) = mg.`, `N = ${10*n}/0.95 = ${200*n}/19 N.`],
        [`Find the minimum inward acceleration in m/s².`, 80/19, `The inward force is N(sin θ − μs cos θ). Divide by mass.`, `ar = 10 × 0.4/0.95 = 80/19 m/s².`]
      ];
    }],
    ["39 (Newton’s Laws of Motion)", "Keep a rider from sliding down a wall", "The wall’s normal force supplies radial acceleration. Static friction supports the rider vertically.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rider of mass ${10*n} kg rotates against a cylindrical wall of radius ${n*n} m. The floor drops away. μs = 0.4 and g = 10 m/s².`,
        [`Find the minimum normal force in N to hold the rider vertically.`, 250*n, `Require μsN ≥ mg.`, `Nmin = ${100*n}/0.4 = ${250*n} N.`],
        [`Find the minimum linear speed in m/s.`, 5*n, `Set mv²/r equal to that normal force.`, `vmin = √(25 × ${n*n}) = ${5*n} m/s.`]
      ];
    }],
    ["41 (Newton’s Laws of Motion)", "Resolve a conical pendulum", "For a horizontal circle, T cos θ balances weight and T sin θ supplies the inward force. θ is measured from vertical.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bob of mass ${n} kg moves steadily in a horizontal circle. Its string makes an angle with vertical with sin θ = 0.6 and cos θ = 0.8. Use g = 10 m/s².`,
        [`Find the tension in N.`, 12.5*n, `Balance the vertical component with mg.`, `T = ${10*n}/0.8 = ${12.5*n} N.`],
        [`Find the inward acceleration in m/s².`, 7.5, `Divide the horizontal tension component by mass.`, `ar = 0.6 × ${12.5*n}/${n} = 7.5 m/s².`]
      ];
    }],
    ["41 (Newton’s Laws of Motion)", "Relate string length to conical radius", "The circle radius is L sin θ. Combining this with ar = g tan θ gives ω² = g/(L cos θ).", variant => {
      const n = 2 + variant % 4;
      return [
        `A bob traces a horizontal circle on a string of length ${2.5*n} m. The string has sin θ = 0.6 and cos θ = 0.8, with θ from vertical. Use g = 10 m/s².`,
        [`Find the circle radius in m.`, 1.5*n, `Use the horizontal projection of the string.`, `r = ${2.5*n} × 0.6 = ${1.5*n} m.`],
        [`Find ω² in (rad/s)².`, 5/n, `Use the vertical projection L cos θ in the denominator.`, `ω² = 10/${2*n} = 5/${n}.`]
      ];
    }],
    ["19 (Work, Power and Energy)", "Draw the bottom of a vertical circle", "At the bottom, inward points up. Tension must overcome weight and still supply the upward net force.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bob of mass ${n} kg on a light string moves at ${4*n} m/s at the bottom of a vertical circle of radius ${2*n*n} m. Use g = 10 m/s².`,
        [`Find the inward acceleration in m/s².`, 8, `Use v²/r at the bottom.`, `ar = (${4*n})²/${2*n*n} = 8 m/s².`],
        [`Find the tension at the bottom in N.`, 18*n, `Write T − mg = m ar.`, `T = ${n} × (10 + 8) = ${18*n} N.`]
      ];
    }],
    ["19 (Work, Power and Energy)", "Draw the top of a vertical circle", "At the top, both weight and tension point inwards for a taut string.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bob of mass ${n} kg on a light string travels at ${6*n} m/s at the top of a vertical circle of radius ${2*n*n} m. Use g = 10 m/s².`,
        [`Find its inward acceleration in m/s².`, 18, `Divide speed squared by radius.`, `ar = (${6*n})²/${2*n*n} = 18 m/s².`],
        [`Find tension at the top in N.`, 8*n, `Write T + mg = m ar.`, `T = ${n} × (18 − 10) = ${8*n} N, so the string stays taut there.`]
      ];
    }],
    ["19 (Work, Power and Energy)", "Find the critical speeds for an entire loop", "An ideal string first loses tension at the top in a critical full loop. The bottom is 2r lower.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pendulum bob starts at the bottom of a vertical circle of radius ${10*n*n} m. Ignore drag and use g = 10 m/s².`,
        [`Find the minimum top speed in m/s for zero tension at the top.`, 10*n, `At the threshold, weight alone provides mv²/r.`, `vtop = √(gr) = ${10*n} m/s.`],
        [`Find the minimum bottom speed squared in m²/s² to reach the top with that speed.`, 500*n*n, `The rise costs a change of 4gr in squared speed.`, `vbottom² = gr + 4gr = ${500*n*n} m²/s².`]
      ];
    }],
    ["20 (Work, Power and Energy)", "Find where a string goes slack", "Combine conservation of energy with T − mg cos θ = mv²/r, measuring θ from the lowest point.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bob starts at the bottom of a vertical circle with speed squared equal to 3gr. Its string has radius of motion ${3*n} m. Ignore drag and use g = 10 m/s².`,
        [`Find cos θ where the rising bob first reaches zero tension.`, -1/3, `Use v² = gr(1 + 2 cos θ) and 0 − g cos θ = v²/r.`, `Equating gives −cos θ = 1 + 2 cos θ, so cos θ = −1/3.`],
        [`Find the height gained in m at this point.`, 4*n, `Use h = r(1 − cos θ).`, `h = ${3*n} × 4/3 = ${4*n} m. Here v² = gr/3, so the bob is still moving.`]
      ];
    }],
    ["22 (Work, Power and Energy)", "Compare apparent weight at a crest and dip", "The inward direction reverses between the top of a crest and the bottom of a dip.", variant => {
      const n = 2 + variant % 4;
      return [
        `A passenger of mass ${10*n} kg rides at a constant speed around a crest and a dip. Each arc has radius ${n*n} m, and v² = ${4*n*n} m²/s². Use g = 10 m/s².`,
        [`Find the normal force on the passenger at the crest in N.`, 60*n, `Inward points down, so mg − N = mv²/r.`, `N = ${10*n} × (10 − 4) = ${60*n} N.`],
        [`Find the normal force at the dip in N.`, 140*n, `Inward points up, so N − mg = mv²/r.`, `N = ${10*n} × (10 + 4) = ${140*n} N.`]
      ];
    }]
  ]
};
