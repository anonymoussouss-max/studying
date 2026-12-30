// Original vector problems based on checked pages from the local physics modules.
(window.KgPhysicalCourses ||= {})['p-vectors'] = {
  name: 'Vectors',
  source: 'Unit & Dimension, Basic Maths and Vector (ALLEN) and Mathematical Tools (Resonance)',
  lessons: [
    ["9 (ALLEN module)", "Give displacement a sign", "Pick a positive axis first. A move opposite the axis has a negative component.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take east as positive. A walker goes ${n} m west and then ${3*n} m east.`,
        [`Find the signed first displacement in m.`, -n, `West is opposite the chosen positive direction.`, `The first displacement is −${n} m.`],
        [`Find the final signed displacement from the start in m.`, 2*n, `Add the two signed displacements.`, `−${n} + ${3*n} = ${2*n} m.`]
      ];
    }],
    ["9 (ALLEN module)", "Balance with a negative vector", "The opposite vector reverses every component and has the same magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A displacement A = (${n}, −${2*n}) m is followed by −A.`,
        [`Find the x-component of −A in m.`, -n, `Change the sign of the original x-component.`, `The reverse x move is −${n} m.`],
        [`Find the y-component of the final displacement in m.`, 0, `Add the original y-component and its opposite.`, `−${2*n} + ${2*n} = 0 m.`]
      ];
    }],
    ["10 (ALLEN module)", "Join moves head to tail", "The resultant starts at the first tail and ends at the last head. Translated copies of the same vector retain their components.", variant => {
      const n = 2 + variant % 4;
      return [
        `A courier moves ${n} m east, ${2*n} m north, and ${3*n} m west.`,
        [`Find its final x-displacement in m with east positive.`, -2*n, `Combine east and west moves with signs.`, `${n} − ${3*n} = −${2*n} m.`],
        [`Find the square of its displacement magnitude in m².`, 8*n*n, `Square the two perpendicular components and add.`, `(−${2*n})² + (${2*n})² = ${8*n*n} m².`]
      ];
    }],
    ["10 (ALLEN module)", "Separate path length from displacement", "Distance adds lengths of every segment. Displacement measures the net change from the start.", variant => {
      const n = 2 + variant % 4;
      return [
        `Walk ${3*n} m east and then ${n} m west.`,
        [`Find total distance travelled in m.`, 4*n, `Both segments contribute positive distance.`, `The total distance is ${4*n} m.`],
        [`Find the magnitude of the displacement in m.`, 2*n, `The west segment cancels part of the east segment.`, `The net displacement is ${2*n} m east.`]
      ];
    }],
    ["11 (ALLEN module)", "Find the diagonal of a perpendicular sum", "When two vector components are perpendicular, the resultant magnitude is the hypotenuse.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pair of forces have perpendicular magnitudes ${3*n} N and ${4*n} N.`,
        [`Find the sum of squared magnitudes in N².`, 25*n*n, `Square each magnitude and add.`, `The squared resultant magnitude is ${25*n*n} N².`],
        [`Find the magnitude of the resultant in N.`, 5*n, `Take the positive square root.`, `The resultant has magnitude ${5*n} N.`]
      ];
    }],
    ["10 (ALLEN module)", "Subtract positions to make a displacement", "The vector from A to B is position B minus position A, component by component.", variant => {
      const n = 2 + variant % 4;
      return [
        `Positions in metres are A = (${n}, ${2*n}) and B = (${4*n}, ${n}).`,
        [`Find x-component of the vector from A to B in m.`, 3*n, `Use final x minus initial x.`, `${4*n} − ${n} = ${3*n} m.`],
        [`Find y-component of the reverse vector B to A in m.`, n, `Reverse the subtraction for B to A.`, `${2*n} − ${n} = ${n} m.`]
      ];
    }],
    ["11 (ALLEN module)", "Multiply a vector by a negative scalar", "A scalar multiplies every component. A negative factor reverses direction.", variant => {
      const n = 2 + variant % 4;
      return [
        `An acceleration vector a = (${n}, −${2*n}) m/s² is scaled by −3.`,
        [`Find the new x-component in m/s².`, -3*n, `Multiply the x-component by −3.`, `The result is −${3*n} m/s².`],
        [`Find the new y-component in m/s².`, 6*n, `A negative factor times a negative component gives a positive component.`, `−3 × (−${2*n}) = ${6*n} m/s².`]
      ];
    }],
    ["12 (ALLEN module)", "Resolve a magnitude into axes", "For an angle measured from +x, x = A cos θ and y = A sin θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A force of ${2*n} N points 60° above +x. Use cos 60° = 1/2 and sin 60° = √3/2.`,
        [`Find its x-component in N.`, n, `Multiply the force by the cosine.`, `${2*n} × 1/2 = ${n} N.`],
        [`Find the coefficient of √3 N in the y-component.`, n, `Multiply by the sine rather than the cosine.`, `The y-component is ${n}√3 N.`]
      ];
    }],
    ["12 (ALLEN module)", "Set signs from the quadrant", "Cosine gives the horizontal sign and sine gives the vertical sign. Check the quadrant before using component magnitudes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A force of ${2*n} N points 120° anticlockwise from +x.`,
        [`Find its x-component in N.`, -n, `At 120°, cosine is −1/2.`, `The force points partly left, with x-component −${n} N.`],
        [`Find the coefficient of √3 N in its y-component.`, n, `Sine is positive in quadrant two.`, `The force points partly up, with y-component ${n}√3 N.`]
      ];
    }],
    ["12 (ALLEN module)", "Use the quadrant to recover a direction", "The x and y signs decide the quadrant. A ratio of equal component magnitudes makes a 45° reference angle.", variant => {
      const n = 2 + variant % 4;
      return [
        `A velocity has components (${n}, −${n}) m/s.`,
        [`Find its acute reference angle with +x in degrees.`, 45, `The two component magnitudes are equal.`, `The reference angle is 45°.`],
        [`Express direction in degrees from +x, measured anticlockwise between 0 and 360.`, 315, `Positive x and negative y place the vector below +x.`, `360° − 45° = 315°.`]
      ];
    }],
    ["11 (ALLEN module)", "Make a unit vector", "Divide a nonzero vector by its magnitude to preserve direction and make length one.", variant => {
      const n = 2 + variant % 4;
      return [
        `Force A = (${3*n}, ${4*n}) N.`,
        [`Find the magnitude of A in N.`, 5*n, `Use the 3–4–5 right triangle.`, `Its magnitude is ${5*n} N.`],
        [`Find the y-component of A's unit vector.`, 0.8, `Divide Aᵧ by the magnitude.`, `${4*n}/${5*n} = 4/5 = 0.8.`]
      ];
    }],
    ["12 (ALLEN module)", "Normalise a vector in three dimensions", "A 3D magnitude is the square root of the sum of the three component squares.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take A = (${n}, ${2*n}, ${2*n}) in a common unit.`,
        [`Find the magnitude of A.`, 3*n, `Add the squares, then take the root.`, `The squared magnitude is 9 × ${n}².`],
        [`Find the x-component of the unit vector in A's direction.`, 1/3, `Divide x by the full 3D magnitude.`, `${n}/${3*n} = 1/3.`]
      ];
    }],
    ["10 (ALLEN module)", "Add two forces with a known angle", "For magnitudes A and B separated by θ, the squared resultant is A² + B² + 2AB cos θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two forces each have magnitude ${n} N, at an angle of 60° to each other.`,
        [`Find the cross term 2AB cos θ in N².`, n*n, `Cosine of 60° is one half.`, `The mixed term contributes ${n*n} N².`],
        [`Find the coefficient of √3 N in the resultant magnitude.`, n, `The squared terms and mixed term sum to three times one force squared.`, `Resultant magnitude is ${n}√3 N.`]
      ];
    }],
    ["11 (ALLEN module)", "Find minimum and maximum possible resultants", "The largest sum occurs when vectors point in the same direction. The smallest occurs when they oppose.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two forces have magnitudes ${5*n} N and ${2*n} N.`,
        [`Find the maximum possible resultant in N.`, 7*n, `Align the two forces.`, `${5*n} + ${2*n} = ${7*n} N.`],
        [`Find the minimum possible resultant in N.`, 3*n, `Point one force opposite the other.`, `The magnitude difference is ${3*n} N.`]
      ];
    }],
    ["24 (ALLEN module)", "Find an angle from a resultant", "Use the squared resultant equation to recover cos θ and then check which angle between 0° and 180° fits.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two vectors each have magnitude ${n}. Their sum has magnitude ${n} as well.`,
        [`Find the cosine of their included angle.`, -0.5, `Set n² = 2n² + 2n² cos θ.`, `The cosine is −1/2.`],
        [`Find θ in degrees.`, 120, `Choose the obtuse angle with cosine −1/2.`, `The included angle is 120°.`]
      ];
    }],
    ["24 (ALLEN module)", "Find the force that balances two others", "Equilibrium requires the vector sum to be zero. The balancing vector is the negative of the known resultant.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two forces are (${2*n}, 0) N and (0, −${3*n}) N.`,
        [`Find the balancing force's y-component in N.`, 3*n, `Reverse the resultant's negative y-component.`, `The balancing force has +${3*n} N in y.`],
        [`Find the squared magnitude of the full balancing force in N².`, 13*n*n, `The x-component is −${2*n}. Add the squared components.`, `(−${2*n})² + (${3*n})² = ${13*n*n} N².`]
      ];
    }],
    ["13 (ALLEN module)", "Compute a dot product in components", "The dot product multiplies corresponding components and adds the products to produce a scalar.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use A = (${n}, ${2*n}) and B = (3, −1) in consistent component units.`,
        [`Find the product of their x-components.`, 3*n, `Multiply the first entries.`, `${n} × 3 = ${3*n}.`],
        [`Find A · B.`, n, `Add the y-component product as well.`, `${3*n} − ${2*n} = ${n}.`]
      ];
    }],
    ["13 (ALLEN module)", "Interpret a negative dot product", "A dot product is negative for nonzero vectors at an obtuse angle.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two vectors of magnitudes ${n} and 4 make a 120° angle.`,
        [`Find cos 120°.`, -0.5, `The angle is 60° away from 180° and in quadrant two.`, `The cosine is −1/2.`],
        [`Find the dot product in the product of their units.`, -2*n, `Multiply magnitudes by the cosine.`, `${n} × 4 × (−1/2) = −${2*n}.`]
      ];
    }],
    ["20 (ALLEN module)", "Find an unknown perpendicular component", "Two nonzero vectors are perpendicular precisely when their dot product is zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A = (3, ${n}) and B = (${n}, b). Choose b so A is perpendicular to B.`,
        [`Find the product of the x-components.`, 3*n, `Multiply 3 by ${n}.`, `The dot product begins with ${3*n}.`],
        [`Find the required b.`, -3, `Make the y-product cancel the x-product.`, `${3*n} + ${n}b = 0 gives b = −3.`]
      ];
    }],
    ["13 (ALLEN module)", "Find a signed scalar projection", "The scalar projection of A onto B is A · B divided by the magnitude of B. Its sign indicates the direction along B.", variant => {
      const n = 2 + variant % 4;
      return [
        `A = (${3*n}, ${2*n}) N and B points west with components (−2, 0).`,
        [`Find A · B in the combined units.`, -6*n, `Only the x-product is nonzero.`, `${3*n} × (−2) = −${6*n}.`],
        [`Find the signed projection along B in N.`, -3*n, `Divide by the positive magnitude 2.`, `The result is −${3*n} N, opposite B.`]
      ];
    }],
    ["15 (ALLEN module)", "Build the parallel part of a vector", "The projection vector onto B is [(A · B)/(B · B)] B.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take A = (${3*n}, ${n}) and B = (1, 1) in consistent units.`,
        [`Find A · B.`, 4*n, `Add the two components of A because both of B's are one.`, `The dot product is ${4*n}.`],
        [`Find the x-component of the projection vector.`, 2*n, `Divide the dot product by B · B = 2 and multiply by Bₓ.`, `The parallel part is (${2*n}, ${2*n}).`]
      ];
    }],
    ["15 (ALLEN module)", "Remove the parallel part", "Subtract the projection vector to leave the component perpendicular to the chosen direction.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let A = (${4*n}, ${2*n}) and B = (1, 1).`,
        [`Find the x-component of A's projection onto B.`, 3*n, `The scale factor is (A · B)/(B · B) = ${6*n}/2.`, `The projection is (${3*n}, ${3*n}).`],
        [`Find the y-component of the perpendicular part of A.`, -n, `Subtract the projection's y-value from Aᵧ.`, `${2*n} − ${3*n} = −${n}. The perpendicular part is (${n}, −${n}).`]
      ];
    }],
    ["26 (ALLEN module)", "Compute work from force and displacement", "Work by a constant force is force dot displacement. Each perpendicular component pairs with the matching displacement component.", variant => {
      const n = 2 + variant % 4;
      return [
        `A force is (${n}, 3) N during displacement (4, −2) m.`,
        [`Find the contribution from the x-components in J.`, 4*n, `Multiply force x by displacement x.`, `The x-contribution is ${4*n} J.`],
        [`Find total work in J.`, 4*n-6, `Add the y-product, 3 × −2.`, `The total is ${4*n} − 6 = ${4*n-6} J.`]
      ];
    }],
    ["27 (ALLEN module)", "Get a component along velocity", "The tangential acceleration is the signed projection of acceleration onto the velocity direction.", variant => {
      const n = 2 + variant % 4;
      return [
        `Velocity v = (3, 4) m/s and acceleration a = (${n}, ${2*n}) m/s².`,
        [`Find a · v in the product of their units.`, 11*n, `Pair both Cartesian components.`, `3 × ${n} + 4 × ${2*n} = ${11*n}.`],
        [`Find tangential acceleration in m/s².`, 11*n/5, `Divide by speed 5 m/s.`, `The acceleration along the velocity is ${11*n}/5 m/s².`]
      ];
    }],
    ["31 (Mathematical Tools)", "Use the right-hand rule", "For mutually perpendicular vectors, cross-product magnitude is the product of magnitudes. Use right-hand orientation for its signed component.", variant => {
      const n = 2 + variant % 4;
      return [
        `A = (${n}, 0, 0) and B = (0, 4, 0).`,
        [`Find the magnitude of A × B.`, 4*n, `Sine of 90° equals one.`, `The magnitude is ${4*n}.`],
        [`Find the signed z-component of A × B.`, 4*n, `Positive x crossed into positive y points along positive z.`, `The z-component is +${4*n}.`]
      ];
    }],
    ["32 (Mathematical Tools)", "Reverse a cross product", "Reversing the factor order negates their cross product.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take A = (${n}, 0, 0) and B = (0, ${2*n}, 0).`,
        [`Find the signed z-component of A × B.`, 2*n*n, `Positive x crossed into positive y gives positive z.`, `The magnitude is ${n} × ${2*n}, directed along +z.`],
        [`Find the signed z-component of B × A.`, -2*n*n, `Reverse the direction when you swap the factors.`, `The z-component is −${2*n*n}.`]
      ];
    }],
    ["32 (Mathematical Tools)", "Calculate a cross-product component", "The z-component of A × B is AₓBᵧ − AᵧBₓ.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use A = (${n}, 2, 0) and B = (3, 4, 0).`,
        [`Find AₓBᵧ.`, 4*n, `Pair the first x-component with the second y-component.`, `The first term is ${4*n}.`],
        [`Find the signed z-component of A × B.`, 4*n-6, `Subtract 2 × 3.`, `The z-component is ${4*n} − 6 = ${4*n-6}.`]
      ];
    }],
    ["32 (Mathematical Tools)", "Find the area of a vector triangle", "Two vectors form a parallelogram of area the magnitude of A × B. The triangle has half the area.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two sides from a common vertex are A = (${3*n}, 0, 0) m and B = (${n}, 4, 0) m.`,
        [`Find the parallelogram area in m².`, 12*n, `Only AₓBᵧ survives in the cross product.`, `The parallelogram area is ${12*n} m².`],
        [`Find the triangle area in m².`, 6*n, `The triangle is half the parallelogram.`, `The area is ${6*n} m².`]
      ];
    }],
    ["32 (Mathematical Tools)", "Find direction of a torque", "The moment of a force around an origin is r × F. Its sign shows the right-hand direction about the chosen axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `A lever position is r = (${n}, 0, 0) m and force F = (0, −4, 0) N.`,
        [`Find torque magnitude in N·m.`, 4*n, `The vectors are perpendicular, so multiply magnitudes.`, `The torque magnitude is ${4*n} N·m.`],
        [`Find signed torque about the z-axis in N·m.`, -4*n, `Positive x crossed into negative y points along −z.`, `The signed torque is −${4*n} N·m.`]
      ];
    }],
    ["32 (Mathematical Tools)", "Add moments with signs", "The moment from multiple forces is the vector sum of the individual r × F values.", variant => {
      const n = 2 + variant % 4;
      return [
        `Moment A comes from r = (${n}, 0, 0) m with F = (0, 5, 0) N. Moment B comes from r = (${2*n}, 0, 0) m with F = (0, −2, 0) N.`,
        [`Find moment B's signed z-component in N·m.`, -4*n, `Multiply its x lever arm by the signed y force.`, `Moment B points along −z with magnitude ${4*n} N·m.`],
        [`Find the net signed z-moment in N·m.`, n, `Moment A contributes +${5*n}. Add moment B with its sign.`, `${5*n} − ${4*n} = ${n} N·m.`]
      ];
    }],
  ]
};
