// Original guided two-dimensional and projectile exercises based on checked ALLEN Kinematics pages.
(window.KgPhysicalCourses ||= {})['p-kinematics-2d-projectiles'] = {
  name: 'Kinematics 2D & Projectiles',
  source: 'ALLEN · Particle Kinematics',
  lessons: [
    [11, "Treat the axes independently", "Without air resistance the horizontal acceleration is zero and the vertical acceleration is downward. Use the same time in both directions.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball has horizontal velocity ${n} m/s and vertical velocity +10 m/s. Take up as positive and g = 10 m/s². Look after 1 s.`,
        [`Find horizontal velocity after 1 s in m/s.`, n, `Horizontal acceleration vanishes.`, `The horizontal component stays ${n} m/s.`],
        [`Find vertical velocity after 1 s in m/s.`, 0, `Gravity reduces the vertical component by 10 m/s each second.`, `10 − 10 × 1 = 0 m/s.`]
      ];
    }],
    [11, "Resolve an oblique launch", "A launch angle measured above horizontal gives uₓ = u cos θ and uᵧ = u sin θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball is thrown at ${2*n} m/s at 30° above horizontal. Use sin 30° = 1/2 and cos 30° = √3/2.`,
        [`Find its upward component in m/s.`, n, `Use sine for the vertical projection.`, `${2*n} × 1/2 = ${n} m/s.`],
        [`Find the coefficient of √3 m/s in the horizontal component.`, n, `Use cosine for the horizontal projection.`, `The horizontal component is ${n}√3 m/s.`]
      ];
    }],
    [11, "Get launch speed from components", "Perpendicular velocity components form a right triangle. Square and add to recover the speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `The initial components are ${3*n} m/s to the right and ${4*n} m/s upward.`,
        [`Find the initial speed in m/s.`, 5*n, `Use the scaled 3–4–5 triangle.`, `The speed is ${5*n} m/s.`],
        [`Find the sine of the angle above horizontal.`, 0.8, `Divide the vertical component by the speed.`, `sin θ = 4/5.`]
      ];
    }],
    [12, "Find velocity while the ball descends", "A projectile keeps its horizontal velocity while its vertical velocity can change sign.", variant => {
      const n = 2 + variant % 4;
      return [
        `Initial velocity components are (${3*n}, ${2*n}) m/s and g = 10 m/s². Look after ${n/2} s before impact.`,
        [`Find its vertical velocity in m/s.`, -3*n, `Subtract g times the elapsed time.`, `${2*n} − 10 × ${n/2} = −${3*n} m/s.`],
        [`Find the speed as a coefficient of √2 m/s.`, 3*n, `The component magnitudes are both ${3*n} m/s.`, `The speed is ${3*n}√2 m/s.`]
      ];
    }],
    [12, "Find position at a common time", "Compute horizontal and vertical displacements independently, then combine the two coordinates.", variant => {
      const n = 2 + variant % 4;
      return [
        `Launch from the origin with velocity components (${2*n}, 15) m/s. Use g = 10 m/s² and t = 2 s.`,
        [`Find the x-coordinate in m.`, 4*n, `Use constant uₓ for two seconds.`, `x = ${2*n} × 2 = ${4*n} m.`],
        [`Find the y-coordinate in m.`, 10, `Subtract ½gt² from uᵧt.`, `15 × 2 − 5 × 4 = 10 m.`]
      ];
    }],
    [12, "Find the apex time", "Vertical velocity vanishes at the highest point. Horizontal velocity is generally nonzero there.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball has initial components (${3*n}, 20) m/s. Take g = 10 m/s².`,
        [`Find the time to the highest point in s.`, 2, `Solve 20 − 10t = 0.`, `The apex occurs after 2 s.`],
        [`Find speed at the apex in m/s.`, 3*n, `Only the horizontal component remains.`, `Speed there is ${3*n} m/s.`]
      ];
    }],
    [12, "Find the rise to the apex", "At the top, the vertical component of velocity is zero. Use H = uᵧ²/(2g) for the height above launch.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball has upward speed ${10*n} m/s and also a horizontal component. Use g = 10 m/s².`,
        [`Find apex time in s.`, n, `Divide the vertical component by g.`, `${10*n} ÷ 10 = ${n} s.`],
        [`Find the rise in m.`, 5*n*n, `Use the vertical component alone in the height relation.`, `(${10*n})²/20 = ${5*n*n} m.`]
      ];
    }],
    [12, "Use same-height flight time", "When launch and landing are at the same height, the time down from the apex equals the time up, assuming constant gravity and no drag.", variant => {
      const n = 2 + variant % 4;
      return [
        `Launch and landing are level. Initial components are (${4*n}, 15) m/s. Use g = 10 m/s².`,
        [`Find total airtime in s.`, 3, `Double the apex time of 15/10 s.`, `2 × 1.5 = 3 s.`],
        [`Find the level-ground range in m.`, 12*n, `Multiply the unchanged horizontal velocity by airtime.`, `${4*n} × 3 = ${12*n} m.`]
      ];
    }],
    [12, "Derive the level-ground range from components", "For equal launch and landing heights, nonzero flight time is 2uᵧ/g. The horizontal range is 2uₓuᵧ/g.", variant => {
      const n = 2 + variant % 4;
      return [
        `A shuttle has uₓ = ${n} m/s and uᵧ = 25 m/s. Use g = 10 m/s². Landing is at launch level.`,
        [`Find the vertical velocity on return in m/s.`, -25, `The vertical component reverses on return to launch level.`, `The landing component is −25 m/s.`],
        [`Find the horizontal range in m.`, 5*n, `Multiply uₓ by the 5 s flight time.`, `Range is ${n} × 5 = ${5*n} m.`]
      ];
    }],
    [12, "Use the double-angle range formula", "Over level ground, range is u² sin(2θ)/g. This form combines both launch components.", variant => {
      const n = 2 + variant % 4;
      return [
        `Launch speed is ${10*n} m/s at 45° above level ground. Use g = 10 m/s².`,
        [`Find sin(2θ).`, 1, `Double 45° before taking the sine.`, `sin 90° = 1.`],
        [`Find range in m.`, 10*n*n, `Divide squared speed by g and multiply by the sine.`, `(${10*n})²/10 = ${10*n*n} m.`]
      ];
    }],
    [12, "Compare complementary launch angles", "At equal speed and level landing, angles θ and 90° − θ yield equal range because their doubled sines match.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two flights start at ${10*n} m/s and angles 30° and 60°. Both land at launch level. Use g = 10 m/s².`,
        [`Find the first flight's airtime in s.`, n, `For 30° the upward speed is half the launch speed.`, `2 × ${5*n}/10 = ${n} s.`],
        [`Find 60° airtime divided by 30° airtime, as a coefficient of √3.`, 1, `Compare sin 60° with sin 30° at the same speed.`, `The ratio is √3, so its coefficient is 1.`]
      ];
    }],
    [12, "Choose the longest level-ground range", "Fixed speed and equal landing height give the longest range at the maximum of sin(2θ).", variant => {
      const n = 2 + variant % 4;
      return [
        `At speed ${10*n} m/s and g = 10 m/s², vary the launch angle between 0° and 90° above level ground.`,
        [`Find the launch angle in degrees for greatest horizontal range.`, 45, `The sine of the doubled angle is largest at 90°.`, `Half of 90° is 45°.`],
        [`Find that largest range in m.`, 10*n*n, `At this angle sin(2θ) = 1.`, `The maximum is u²/g = ${10*n*n} m.`]
      ];
    }],
    [12, "Compare two crossings of one height", "With no drag, vertical motion is symmetric in time around the apex. A given height below the apex can occur on both sides.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball has uᵧ = 20 m/s, uₓ = ${3*n} m/s and g = 10 m/s². At t = 1 s it crosses a marked height on the way up.`,
        [`Find the later crossing time in s.`, 3, `The apex is at 2 s and the first crossing is 1 s before it.`, `The second crossing is at 3 s.`],
        [`Find horizontal separation of the crossings in m.`, 6*n, `Use horizontal speed times the two-second interval.`, `${3*n} × (3 − 1) = ${6*n} m.`]
      ];
    }],
    [12, "Find the height at a given horizontal position", "Use x = uₓt to obtain time, then substitute into the vertical equation.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball has uₓ = ${2*n} m/s and uᵧ = 15 m/s. Use g = 10 m/s² and measure positions from launch.`,
        [`Find arrival time at x = ${4*n} m in s.`, 2, `Divide horizontal displacement by horizontal velocity.`, `${4*n} ÷ ${2*n} = 2 s.`],
        [`Find height above launch there in m.`, 10, `Use uᵧt − ½gt².`, `15 × 2 − 5 × 4 = 10 m.`]
      ];
    }],
    [12, "Read the slope of the trajectory", "The slope dy/dx at an instant equals vᵧ/vₓ if the horizontal velocity is nonzero. It changes as gravity changes vᵧ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball starts with components (${2*n}, ${4*n}) m/s, with g = 10 m/s². Inspect the path at t = ${n/10} s.`,
        [`Find vᵧ in m/s.`, 3*n, `Subtract gt from its upward start.`, `${4*n} − ${n} = ${3*n} m/s.`],
        [`Find the signed trajectory slope.`, 1.5, `Divide vᵧ by vₓ.`, `The slope is ${3*n}/${2*n} = 1.5.`]
      ];
    }],
    [12, "Eliminate time from a trajectory", "Substituting t = x/uₓ gives y = (uᵧ/uₓ)x − gx²/(2uₓ²) for launch at the origin.", variant => {
      const n = 2 + variant % 4;
      return [
        `In SI units take uₓ = ${n}, uᵧ = ${2*n}, and g = 10. Express y as ax − bx², with a and b positive.`,
        [`Find the straight-line coefficient a.`, 2, `a is the ratio of the initial components.`, `${2*n}/${n} = 2.`],
        [`Find b numerically in m⁻¹.`, 5/(n*n), `Substitute the horizontal speed into g/(2uₓ²).`, `b = 5/${n*n} m⁻¹.`]
      ];
    }],
    [11, "Drop and launch from the same height", "Two objects starting with the same vertical conditions have the same vertical motion even if their horizontal speeds differ.", variant => {
      const n = 2 + variant % 4;
      return [
        `From height 20 m, release one ball and launch another horizontally at ${3*n} m/s. Use g = 10 m/s² and ignore drag.`,
        [`Find the time both take to reach level ground in s.`, 2, `Both fall from rest in the vertical direction. Solve 20 = 5t².`, `t = 2 s for each.`],
        [`Find horizontal distance of the launched ball in m.`, 6*n, `Use horizontal velocity times the common duration.`, `${3*n} × 2 = ${6*n} m.`]
      ];
    }],
    [12, "Read impact speed after a horizontal launch", "The falling ball gains a downward component. The impact speed combines it with the unchanged horizontal component.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball rolls horizontally off a platform at ${15*n} m/s and falls for ${2*n} s before impact. Use g = 10 m/s².`,
        [`Find vertical impact velocity in m/s with up positive.`, -20*n, `The initial vertical component was zero.`, `vᵧ = −10 × ${2*n} = −${20*n} m/s.`],
        [`Find its impact speed in m/s.`, 25*n, `Combine the perpendicular components using the 15–20–25 right triangle.`, `Speed is ${25*n} m/s.`]
      ];
    }],
    [12, "Find platform height from flight data", "For horizontal launch, time can be found from horizontal motion. The vertical fall is ½gt².", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball leaves a platform horizontally at ${4*n} m/s and lands ${12*n} m away. Use g = 10 m/s².`,
        [`Find elapsed flight time in s.`, 3, `Range divided by horizontal speed gives time.`, `${12*n} ÷ ${4*n} = 3 s.`],
        [`Find platform height above level ground in m.`, 45, `Initial vertical velocity is zero.`, `½ × 10 × 3² = 45 m.`]
      ];
    }],
    [13, "Launch upward from a raised platform", "For landing below the origin, use the negative vertical displacement. Drop the negative-time root.", variant => {
      const n = 2 + variant % 4;
      return [
        `Initial components are (${n}, 5) m/s from a platform 30 m above ground. Use g = 10 m/s² and measure y from launch.`,
        [`Find the positive hit time in s from y = −30 m.`, 3, `Rearrange −30 = 5t − 5t² to t² − t − 6 = 0.`, `The roots are 3 and −2. The time after launch is 3 s.`],
        [`Find distance from the platform base in m.`, 3*n, `Multiply horizontal speed by the hit time.`, `${n} × 3 = ${3*n} m.`]
      ];
    }],
    [13, "Launch downward from a platform", "With up positive, a downward launch begins with negative uᵧ and continues to accelerate downward.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball has components (${2*n}, −5) m/s at a height of 30 m. Take g = 10 m/s².`,
        [`Find the positive time to ground in s.`, 2, `Set −30 = −5t − 5t², then retain the positive root.`, `t² + t − 6 = 0 gives t = 2 s or −3 s.`],
        [`Find the vertical impact velocity in m/s.`, -25, `Use initial vertical velocity minus gt.`, `−5 − 10 × 2 = −25 m/s.`]
      ];
    }],
    [13, "Check clearance at an obstacle", "The obstacle's horizontal position determines when clearance is checked. Compare trajectory height and obstacle height at that time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball launches at (${2*n}, 20) m/s. A fence 8 m above launch level stands ${2*n} m away. Use g = 10 m/s².`,
        [`Find the time at the fence in s.`, 1, `Divide fence distance by horizontal speed.`, `The crossing time is 1 s.`],
        [`Find clearance above the fence in m.`, 7, `Calculate y at one second, then subtract the fence height.`, `At the fence y = 20 − 5 = 15 m, so clearance is 7 m.`]
      ];
    }],
    [13, "Solve for a launch component from a target", "The horizontal time fixes the equation that the vertical launch component must satisfy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball has uₓ = ${3*n} m/s and must pass through x = ${6*n} m, y = 8 m relative to launch. Use g = 10 m/s².`,
        [`Find time to the target x-coordinate in s.`, 2, `Divide x by uₓ.`, `The target check is at t = 2 s.`],
        [`Find required uᵧ in m/s.`, 14, `Use 8 = uᵧt − 5t² with t = 2.`, `8 + 20 = 2uᵧ, so uᵧ = 14 m/s.`]
      ];
    }],
    [14, "Resolve gravity along a slope", "For a plane tilted upward by α, gravity has component −g sin α along uphill and −g cos α along the outward normal.", variant => {
      const n = 2 + variant % 4;
      return [
        `An inclined plane rises at 30° to the horizontal. Take g = ${2*n} m/s² for this model.`,
        [`Find gravity's signed uphill component in m/s².`, -n, `Use sin 30° = 1/2 and a downhill sign.`, `The along-plane component is −${n} m/s².`],
        [`Find the coefficient of √3 m/s² in the signed outward-normal component.`, -n, `Use cos 30° = √3/2 and a sign into the surface.`, `The normal component is −${n}√3 m/s².`]
      ];
    }],
    [14, "Find time to an inclined surface", "A throw from a slope returns to the plane when its outward-normal displacement next becomes zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `Relative to the inclined plane, a ball has initial normal velocity ${2*n} m/s and inward acceleration magnitude ${n} m/s².`,
        [`Find time to maximum normal distance in s.`, 2, `Set the normal velocity to zero.`, `${2*n}/${n} = 2 s.`],
        [`Find time to return to the plane in s.`, 4, `The normal motion returns to its starting level after twice the apex time.`, `The positive return time is 4 s.`]
      ];
    }],
    [15, "Intersect a rising plane in Cartesian coordinates", "Landing on a plane described by y = sx requires the projectile coordinates to satisfy that equation at the same time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball starts at the origin with uₓ = ${2*n} m/s and uᵧ = ${n+10} m/s. The plane has y = x/2 and g = 10 m/s².`,
        [`Find the positive landing time in s.`, 2, `Substitute x = ${2*n}t into y = x/2, and compare with the projectile y.`, `The term ${n}t cancels, leaving 10t − 5t² = 0. The nonzero root is 2 s.`],
        [`Find horizontal landing coordinate in m.`, 4*n, `Multiply uₓ by the landing time.`, `x = ${2*n} × 2 = ${4*n} m.`]
      ];
    }],
    [15, "Convert horizontal run to distance on a slope", "Distance along a plane is the horizontal run divided by the cosine of the incline angle.", variant => {
      const n = 2 + variant % 4;
      return [
        `The landing point lies ${3*n} m horizontally uphill from launch on a slope with cos α = 3/5 and sin α = 4/5.`,
        [`Find plane distance from launch to landing in m.`, 5*n, `Divide horizontal run by 3/5.`, `${3*n} × 5/3 = ${5*n} m.`],
        [`Find the vertical rise of the landing point in m.`, 4*n, `Multiply plane distance by sin α.`, `${5*n} × 4/5 = ${4*n} m.`]
      ];
    }],
    [15, "Find the angle that maximises uphill range", "At fixed launch speed on a rising slope α, the along-plane range is proportional to sin θ cos(θ+α) for θ measured above the plane. Its maximum occurs at 2θ + α = 90°.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a model the slope angle α is ${10*n}°. Aim uphill from the slope and ignore drag.`,
        [`Find the optimal launch angle θ measured above the slope, in degrees.`, 45-5*n, `Solve 2θ + α = 90°.`, `θ = (90° − ${10*n}°)/2 = ${45-5*n}°.`],
        [`Find the resulting optimal angle measured from horizontal, in degrees.`, 45+5*n, `Add the slope's angle to the angle above it.`, `${45-5*n}° + ${10*n}° = ${45+5*n}°.`]
      ];
    }],
    [12, "Recover launch components from range and height", "For same-height landing, maximum height gives the vertical launch speed and time. Range then gives the horizontal component.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball reaches 20 m above launch and lands ${8*n} m along level ground at the initial height. Use g = 10 m/s².`,
        [`Find the initial vertical speed in m/s.`, 20, `Use uᵧ² = 2gH.`, `2 × 10 × 20 = 400, giving uᵧ = 20 m/s.`],
        [`Find initial horizontal speed in m/s.`, 2*n, `The total flight time is 4 s. Divide range by time.`, `${8*n} ÷ 4 = ${2*n} m/s.`]
      ];
    }],
    [12, "Read an impact angle from velocity", "Below-horizontal inclination comes from the magnitude of vᵧ/vₓ when vₓ is positive and vᵧ is negative.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ball starts and lands at the same height with launch components (${4*n}, ${3*n}) m/s. Ignore drag.`,
        [`Find vᵧ at landing in m/s.`, -3*n, `On return to the launch height, the vertical component reverses.`, `vᵧ = −${3*n} m/s.`],
        [`Find the tangent of the impact angle measured below horizontal.`, 0.75, `Use the downward magnitude divided by the unchanged horizontal component.`, `tan β = ${3*n}/${4*n} = 0.75.`]
      ];
    }],
  ]
};
