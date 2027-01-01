// Original guided problems based on ALLEN’s Complex Number module.
(window.KgPhysicalCourses ||= {})['m-complex-numbers'] = {
  name: 'Complex Numbers',
  source: 'ALLEN · Complex Number',
  lessons: [
    [27, "Read a complex number as two coordinates", "The real part of a + bi is a. The imaginary part is the number b. On the Argand plane the point is (a,b).", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z = ${n} − 3i.`,
        [`Find the real part.`, n, `Read the term without i.`, `The real coordinate is ${n}.`],
        [`Find the imaginary part.`, -3, `Take the signed coefficient of i.`, `The imaginary coordinate is −3.`],
        [`How many units below the real axis is the point?`, 3, `Distance uses the magnitude of the vertical coordinate.`, `A vertical coordinate of −3 puts it 3 units below the axis.`]
      ];
    }],
    [27, "Reduce powers of i using the cycle", "The relation i² = −1 forces i⁴ = 1. Each block of four powers can therefore be dropped.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider i raised to ${4*n+3}.`,
        [`How many full blocks of four are in the exponent?`, n, `Divide the exponent by 4 and take the integer quotient.`, `There are ${n} full blocks.`],
        [`What exponent remains after dropping those blocks?`, 3, `Use the remainder, rather than the quotient.`, `The remainder is 3, leaving i³ = −i.`],
        [`Find the imaginary coefficient of the resulting value.`, -1, `Multiply i² by i to get i³.`, `The resulting coefficient is −1.`]
      ];
    }],
    [27, "Add and subtract coordinates independently", "When adding or subtracting, combine real with real and imaginary with imaginary. Distribute a subtraction across both coordinates.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take z = ${n} + 3i and w = 1 − 2i.`,
        [`Find Re(z + w).`, n+1, `Add the horizontal coordinates.`, `The sum’s real part is ${n+1}.`],
        [`Find Im(z + w).`, 1, `Add 3 and −2.`, `The sum’s imaginary part is 1.`],
        [`Find Im(z − w).`, 5, `Subtract the signed imaginary coefficient of w.`, `The difference is 3 − (−2) = 5.`]
      ];
    }],
    [27, "Multiply without treating i² as positive", "Expand all four terms. The product of the two imaginary terms contributes to the real part because i² = −1.", variant => {
      const n = 2 + variant % 4;
      return [
        `Multiply (${n} + 2i)(3 + i).`,
        [`What real term comes from (2i)i?`, -2, `Replace i² by −1.`, `That term is −2.`],
        [`Find the real part of the full product.`, 3*n-2, `Combine the real product with the i² term.`, `The real coordinate is ${3*n} − 2 = ${3*n-2}.`],
        [`Find the imaginary part.`, n+6, `Add the two cross terms.`, `The coefficient is ${n} + 6 = ${n+6}.`]
      ];
    }],
    [28, "Match coefficients to solve two unknowns", "Two complex numbers are equal only if both coordinates agree. Match the two parts separately before solving.", variant => {
      const n = 2 + variant % 4;
      return [
        `Suppose (x + ${n}) + (2y − 1)i = ${n+4} + 7i with real x and y.`,
        [`Find x.`, 4, `Match real parts on both sides.`, `Subtract ${n} from ${n+4} to get 4.`],
        [`Find y.`, 4, `Matching imaginary parts gives 2y − 1 = 7.`, `Then 2y = 8, so y = 4.`],
        [`If the right imaginary part instead becomes ${2*n+1}, find the new y.`, n+1, `Match only the imaginary parts. The real equation stays the same.`, `Now 2y = ${2*n+2}, giving y = ${n+1}.`]
      ];
    }],
    [29, "Reflect a point with conjugation", "Conjugation sends a + bi to a − bi. It is reflection across the real axis and preserves distance from the origin.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z = ${n} − 4i and write conjugate(z) for its conjugate.`,
        [`Find Im(conjugate(z)).`, 4, `Reverse the sign of the vertical coordinate.`, `The imaginary coefficient becomes +4.`],
        [`Find Re(z + conjugate(z)).`, 2*n, `The two real coordinates match and the imaginary terms cancel.`, `The sum is ${2*n}.`],
        [`Find Im(z − conjugate(z)).`, -8, `Subtract +4 from −4.`, `The difference is −8i.`]
      ];
    }],
    [29, "Find modulus with Pythagoras", "The modulus is a nonnegative distance. Square both coordinates before adding them and taking a square root.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z = −${3*n} + ${4*n}i.`,
        [`Find the square of the real coordinate.`, 9*n*n, `Square the whole signed coordinate.`, `The square is ${9*n*n}.`],
        [`Find the square of the modulus.`, 25*n*n, `Add the squared horizontal and vertical coordinates.`, `The result is ${9*n*n} + ${16*n*n} = ${25*n*n}.`],
        [`Find the modulus.`, 5*n, `Take the nonnegative square root.`, `The modulus is ${5*n}.`]
      ];
    }],
    [35, "Use z times its conjugate to find a reciprocal", "The conjugate product cancels the imaginary cross terms and gives the squared modulus. This lets you divide by a real number.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z = ${n}(1 + 2i). Write 1/z as a + bi.`,
        [`Find the squared modulus of 1 + 2i.`, 5, `Add 1² and 2².`, `The product with its conjugate is 5.`],
        [`Find a.`, 1/(5*n), `Multiply by the conjugate of 1 + 2i and keep the factor ${n} in the denominator.`, `The real part is 1/${5*n}.`],
        [`Find b.`, -2/(5*n), `The conjugated imaginary term is −2i, not +2i.`, `The imaginary coefficient is −2/${5*n}.`]
      ];
    }],
    [27, "Divide by multiplying by a conjugate", "Multiply both numerator and denominator by the denominator’s conjugate. Doing it to only one changes the quotient.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compute (${n} + 3i)/(1 − i).`,
        [`Find the real denominator after rationalizing.`, 2, `Multiply (1 − i)(1 + i).`, `The denominator is 1 − i² = 2.`],
        [`Find the real part of the quotient.`, (n-3)/2, `The numerator after multiplying by 1 + i has a real term from 3i².`, `The real part is (${n} − 3)/2 = ${(n-3)/2}.`],
        [`Find its imaginary part.`, (n+3)/2, `Divide the sum of both cross term coefficients by 2.`, `The imaginary coefficient is ${(n+3)/2}.`]
      ];
    }],
    [29, "Recover both square roots of a complex number", "When (a + bi)² = A + Bi, match a² − b² = A and 2ab = B. A modulus check gives a² + b².", variant => {
      const n = 2 + variant % 4;
      return [
        `Find the square roots of ${3*n*n} + ${4*n*n}i.`,
        [`Find the modulus of the given number.`, 5*n*n, `Use the 3–4–5 triangle scaled by ${n*n}.`, `The modulus is ${5*n*n}.`],
        [`Find the positive a of one square root.`, 2*n, `Add a² − b² to a² + b², then divide by two.`, `a² is ${4*n*n}, so the positive a is ${2*n}.`],
        [`For that a, find b.`, n, `The positive imaginary part forces a and b to have the same sign.`, `From 2ab = ${4*n*n}, b = ${n}.`],
        [`Give the imaginary coefficient of the other square root.`, -n, `Negating the entire root leaves its square unchanged.`, `The other root is −${2*n} − ${n}i.`]
      ];
    }],
    [30, "Choose the correct quadrant for the argument", "Arctangent alone gives a reference angle. Use both coordinates to place the argument in the right quadrant.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z = −${n} + ${n}i. Give principal arguments between −180° and 180°, with 180° included.`,
        [`Find the acute reference angle in degrees.`, 45, `The two coordinate magnitudes match.`, `Their ratio is 1, so the acute angle is 45°.`],
        [`Find the principal argument of z in degrees.`, 135, `Negative real and positive imaginary coordinates place it in quadrant II.`, `The direction is 180° − 45° = 135°.`],
        [`Find the principal argument of its conjugate in degrees.`, -135, `Reflection reverses the angle off the real axis.`, `The resulting argument is −135°.`]
      ];
    }],
    [30, "Distinguish a principal argument from other arguments", "Adding a full turn gives an equivalent angle. For a principal argument, reduce to (−180°,180°].", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z = −${n}i.`,
        [`Give its positive argument between 0° and 360°.`, 270, `The point lies straight down from the origin.`, `Its positive direction is 270°.`],
        [`Give the principal argument in degrees.`, -90, `Subtract a full turn from 270°.`, `The principal argument is −90°.`],
        [`How many arguments does the origin have?`, 0, `An angle would require a direction from the origin to the point.`, `At the origin there is no direction, so there are zero defined arguments.`]
      ];
    }],
    [34, "Convert polar form to coordinates", "For modulus r and angle θ, the real coordinate is r cos θ and the imaginary coordinate is r sin θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A number has modulus ${2*n} and angle 120°.`,
        [`Find the value of cos 120°.`, -0.5, `The reference angle is 60°, and cosine is negative in quadrant II.`, `The cosine is −1/2.`],
        [`Find the real coordinate.`, -n, `Multiply the modulus by the signed cosine.`, `The real coordinate is −${n}.`],
        [`Find the coefficient of √3 in the imaginary coordinate.`, n, `The sine stays positive and equals √3/2.`, `The imaginary coordinate is ${n}√3.`]
      ];
    }],
    [34, "Convert a Cartesian number to polar form", "The modulus fixes the length, and the signs of the coordinates determine the direction. Use a familiar triangle when the coordinates contain √3.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z = ${n}√3 − ${n}i.`,
        [`Find the modulus.`, 2*n, `Square the coordinates and add before taking a square root.`, `The squared length is 3 × ${n*n} + ${n*n} = ${4*n*n}, so the modulus is ${2*n}.`],
        [`Find the reference angle in degrees.`, 30, `The vertical magnitude divided by the horizontal one is 1/√3.`, `That is tan 30°.`],
        [`Give the principal argument in degrees.`, -30, `Positive real and negative imaginary put it below the positive real axis.`, `The principal argument is −30°.`]
      ];
    }],
    [36, "Multiply easily in polar form", "For a product, multiply the moduli and add the angles. Reduce the angle only after adding.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two numbers have moduli ${n} and 3 and arguments 140° and 100°.`,
        [`Find the product’s modulus.`, 3*n, `Multiply the two positive lengths.`, `The product modulus is ${3*n}.`],
        [`What angle do you get before reducing?`, 240, `Add the two input arguments.`, `The sum is 240°.`],
        [`Give the principal argument in degrees.`, -120, `Subtract 360° once.`, `The principal argument is −120°.`]
      ];
    }],
    [36, "Divide easily in polar form", "For a quotient with nonzero denominator, divide the moduli and subtract the denominator’s argument from the numerator’s.", variant => {
      const n = 2 + variant % 4;
      return [
        `The numerator has modulus ${6*n} and argument −150°. The denominator has modulus 2 and argument 100°.`,
        [`Find the quotient’s modulus.`, 3*n, `Divide the two lengths.`, `The quotient has modulus ${3*n}.`],
        [`Find the raw angle difference in degrees.`, -250, `Use numerator angle minus denominator angle.`, `The raw angle is −250°.`],
        [`Find the principal argument in degrees.`, 110, `Add 360° because the raw angle lies below −180°.`, `The principal argument is 110°.`]
      ];
    }],
    [39, "Read multiplication by i as a quarter-turn", "Multiplying x + yi by i yields −y + xi. This is a counterclockwise quarter-turn with the same modulus.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z = ${n} + 3i.`,
        [`Find Re(iz).`, -3, `The old vertical coordinate becomes the negative horizontal coordinate.`, `The real part is −3.`],
        [`Find Im(iz).`, n, `The old horizontal coordinate becomes the new vertical coordinate.`, `The imaginary part is ${n}.`],
        [`Find Im(−iz).`, -n, `The negative sign reverses both coordinates of iz.`, `The imaginary part becomes −${n}.`]
      ];
    }],
    [41, "Raise a complex number to a power", "De Moivre’s theorem raises the modulus to the power and multiplies the angle by that power. It avoids repeated expansion.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let z have modulus ${n} and argument 60°. Compute z raised to the fourth power.`,
        [`Which operation gives the new modulus?`, 1, `Repeated multiplication multiplies lengths at each step.`, `Four copies of the original modulus are multiplied.`, ["Multiply the modulus by four.","Raise the modulus to the fourth power.","Keep the modulus fixed."]],
        [`Give the modulus.`, n**4, `Raise ${n} to the fourth power.`, `The modulus is ${n**4}.`],
        [`Give the principal argument in degrees.`, -120, `Multiply 60° by four, then reduce by one full turn.`, `240° is equivalent to −120°.`],
        [`Find the real part.`, -(n**4)/2, `Multiply the new modulus by cos(−120°).`, `Cosine is −1/2, giving −${n**4}/2.`]
      ];
    }],
    [43, "Find all roots from equal angular spacing", "To solve zᵏ = w, take the positive k-th root of the modulus, then divide each angle θ + 360°j by k for j = 0 through k − 1.", variant => {
      const n = 2 + variant % 4;
      return [
        `Find the fourth roots of −${n**4}. List their angles from 0° up to 360°.`,
        [`Find the modulus of each root.`, n, `Take the fourth root of the positive modulus of the given number.`, `Each root has modulus ${n}.`],
        [`Find the first positive angle in degrees.`, 45, `The input angle is 180°, and taking a fourth root divides it by four.`, `The first angle is 45°.`],
        [`Find the spacing of consecutive angles in degrees.`, 90, `A change of one full turn before division gives a quarter turn afterward.`, `The roots are spaced by 90°.`],
        [`Find the third angle in the ordered list.`, 225, `Add two intervals of 90° to 45°.`, `The third angle is 225°.`]
      ];
    }],
    [42, "Reduce expressions in a cube root of unity", "A nonreal cube root ω satisfies ω³ = 1 and 1 + ω + ω² = 0. First reduce exponents, then use the sum relation.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let ω be a nonreal cube root of unity. Consider ω raised to ${3*n+1} plus ω raised to ${3*n+2}.`,
        [`What exponent remains from ${3*n+1} modulo 3?`, 1, `Remove ${n} full groups of three.`, `The remaining exponent is 1.`],
        [`Find the real value of the stated sum.`, -1, `The terms reduce to ω and ω².`, `Their sum is −1 because adding 1 gives zero.`],
        [`Find the real value of the sum if you also add ω raised to ${3*n}.`, 0, `The new power is a whole number of complete cycles.`, `It is 1, which gives total zero.`]
      ];
    }],
    [43, "Read the geometry of roots of unity", "The k-th roots of unity form a regular k-gon on the unit circle. Their angles are spaced by 360°/k and their vector sum is zero for k > 1.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take the ${2*n} distinct roots of unity of order ${2*n}.`,
        [`Find the angular gap between neighbours in degrees.`, 180/n, `Divide a full turn by ${2*n}.`, `The gap is 180/${n} degrees.`],
        [`How many unordered opposite pairs are there?`, n, `Each vertex has one opposite vertex since the count is even.`, `Pairing the vertices gives ${n} pairs.`],
        [`Find the real part of the sum of all roots.`, 0, `Each opposite pair sums to zero as vectors.`, `The real part of the sum is zero.`]
      ];
    }],
    [32, "Compute a distance using a complex difference", "The displacement from a to b is b − a. Its modulus is the distance, independent of the direction used.", variant => {
      const n = 2 + variant % 4;
      return [
        `Points A and B have complex coordinates ${n} + i and ${4*n} + ${4*n+1}i.`,
        [`Find Re(B − A).`, 3*n, `Subtract the horizontal coordinates.`, `The horizontal difference is ${3*n}.`],
        [`Find Im(B − A).`, 4*n, `Subtract the vertical coordinates.`, `The vertical difference is ${4*n}.`],
        [`Find the distance between A and B.`, 5*n, `Apply Pythagoras to the displacement coordinates.`, `The distance is ${5*n}.`]
      ];
    }],
    [38, "Locate an internal division point by displacement", "Moving t of the way from A to B gives A + t(B − A). The closer point receives more weight if you write this as a weighted average.", variant => {
      const n = 2 + variant % 4;
      return [
        `A = ${n} + 2i and B = ${n+9} + 8i. Move one third of the way from A to B.`,
        [`Find the horizontal move.`, 3, `The full horizontal separation is 9.`, `One third of 9 is 3.`],
        [`Find the new real coordinate.`, n+3, `Add the move to A’s real coordinate.`, `The new real coordinate is ${n+3}.`],
        [`Find the new imaginary coordinate.`, 4, `Take one third of the vertical displacement, then add A’s height.`, `The vertical coordinate is 2 + (8 − 2)/3 = 4.`]
      ];
    }],
    [39, "Test perpendicularity with a quotient", "A quotient of two nonzero direction vectors measures their relative rotation and scale. A purely imaginary quotient means the directions are perpendicular.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two directed segments have displacements u = ${n}(2 + i) and v = ${n}(−1 + 2i).`,
        [`Find the real part of v/u.`, 0, `Notice that multiplying 2 + i by i produces −1 + 2i.`, `The quotient is i, so its real part is 0.`],
        [`Give the angle by which u must rotate to point along v, in degrees.`, 90, `Multiplying by i is a counterclockwise quarter-turn.`, `The directed angle is 90°.`],
        [`If v is reversed, give the new directed angle as a principal angle.`, -90, `The quotient changes from i to −i.`, `The new directed angle is −90°.`]
      ];
    }],
    [44, "Read a circle from a modulus equation", "A condition M(z − c) = r says the distance from centre c is r. Read c from the subtraction inside the modulus.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider the circle M(z − (${n} − 2i)) = 4.`,
        [`Find the real coordinate of its centre.`, n, `The subtracted number is the centre itself.`, `The real coordinate is ${n}.`],
        [`Find the imaginary coordinate of the centre.`, -2, `Keep the sign of the centre’s imaginary coefficient.`, `It is −2.`],
        [`Find the largest real coordinate on the circle.`, n+4, `Move four units horizontally right from the centre.`, `The rightmost coordinate is ${n+4}.`]
      ];
    }],
    [44, "Find the line of equal distances", "Points equidistant from two fixed points lie on their perpendicular bisector. For two points with the same height this bisector is vertical.", variant => {
      const n = 2 + variant % 4;
      return [
        `The fixed points are ${n} + 2i and ${n+8} + 2i.`,
        [`Find the real coordinate of their midpoint.`, n+4, `Average the horizontal coordinates.`, `The midpoint has real coordinate ${n+4}.`],
        [`What is the real coordinate of an equidistant point at height 7?`, n+4, `The perpendicular bisector is a vertical line through the midpoint.`, `Its real coordinate is always ${n+4}.`],
        [`How far horizontally is the line from either fixed point?`, 4, `The two fixed points are eight horizontal units apart.`, `Half the separation is 4.`]
      ];
    }],
    [33, "Find extreme moduli on an off-centre circle", "Use distances along the line through the origin and the centre. Add the radius for the farthest point and subtract it for the nearest when the origin is outside.", variant => {
      const n = 2 + variant % 4;
      return [
        `A circle is centred at ${3*n} + ${4*n}i with radius ${n}.`,
        [`Find the origin-to-centre distance.`, 5*n, `Compute the modulus of the centre.`, `The 3–4–5 ratios give ${5*n}.`],
        [`Find the smallest modulus of a point on the circle.`, 4*n, `The near edge is one radius closer along the same line.`, `The smallest modulus is ${5*n} − ${n} = ${4*n}.`],
        [`Find the largest modulus.`, 6*n, `The far edge is one radius farther from the origin.`, `The largest modulus is ${5*n} + ${n} = ${6*n}.`],
        [`If the circle is filled and its radius instead grows to ${6*n}, find the smallest modulus in that disk.`, 0, `Check whether the origin belongs to the disk before subtracting lengths.`, `The new radius exceeds the centre distance, so the origin belongs to the disk and gives zero.`]
      ];
    }],
    [36, "Use a distance ratio to locate a circle", "A fixed non-unit distance ratio gives a circle. Square the two nonnegative distances, group terms, then complete a square.", variant => {
      const n = 2 + variant % 4;
      return [
        `A point z = x + yi obeys M(z) = 2M(z − ${3*n}).`,
        [`After squaring, what coefficient multiplies x² + y² when you subtract the left side from the right?`, 3, `The right side is 4((x − ${3*n})² + y²). Subtract x² + y².`, `The remaining coefficient is 3.`],
        [`After dividing that rearranged equation by 3, what is the coefficient of x?`, -8*n, `Expand the shifted square and preserve the minus sign.`, `The linear coefficient is −${8*n}.`],
        [`Find the real coordinate of the circle’s centre.`, 4*n, `Complete the square using half the x coefficient, with its sign reversed for the centre.`, `The squared form contains (x − ${4*n})².`],
        [`Find the radius.`, 2*n, `After completing the square, the squared radius is (${4*n})² − ${12*n*n}.`, `That equals ${4*n*n}, so the radius is ${2*n}.`],
        [`Find the smaller of its two real-axis intersections.`, 2*n, `Subtract the radius from the centre coordinate.`, `The left intersection is ${4*n} − ${2*n} = ${2*n}.`]
      ];
    }],
    [33, "Combine a circle and a bisector without expanding", "Read each geometric condition first. A perpendicular bisector can fix one coordinate before the circle equation determines the other.", variant => {
      const n = 2 + variant % 4;
      return [
        `A point is at distance ${5*n} from 1 + i. It is also equidistant from 1 + i and ${6*n+1} + i.`,
        [`Which condition fixes the real coordinate directly?`, 1, `Look for a vertical line through a midpoint.`, `The two fixed points share a height, so their perpendicular bisector is vertical.`, ["The fixed distance from 1 + i.","The equal-distance condition.","Both conditions force the same real coordinate on their own."]],
        [`Find the real coordinate.`, 3*n+1, `Average the two real coordinates in the equal-distance condition.`, `The midpoint coordinate is ${3*n+1}.`],
        [`Find the horizontal displacement from the circle’s centre.`, 3*n, `Subtract the circle centre’s real coordinate 1.`, `The horizontal displacement is ${3*n}.`],
        [`Find the magnitude of the vertical displacement.`, 4*n, `The squared displacements add to the squared radius. Use the 3–4–5 ratio.`, `The vertical displacement has magnitude ${4*n}.`],
        [`Find the imaginary coordinate of the lower intersection.`, 1-4*n, `Move down from the centre’s imaginary coordinate 1.`, `The lower coordinate is 1 − ${4*n} = ${1-4*n}.`]
      ];
    }],
    [41, "Choose polar form for a power and quotient", "When a calculation combines powers and division, track modulus and angle separately. A negative raw angle may need more than one full turn of adjustment.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let a have modulus 2 and argument −100°. Let b have modulus ${n} and argument 20°. Find information about a⁴/b.`,
        [`Which representation avoids expanding the fourth power?`, 0, `Look for a form where raising to a power multiplies the direction angle.`, `Polar form lets us treat length and direction separately.`, ["Polar form.","A factored quadratic in a.","Coordinate addition of a and b."]],
        [`Find the resulting modulus.`, 16/n, `Raise 2 to the fourth power, then divide by the modulus of b.`, `The modulus is 16/${n}.`],
        [`Give the raw argument in degrees.`, -420, `Multiply the first angle by four before subtracting the second angle.`, `The raw difference is −400° − 20° = −420°.`],
        [`Give the principal argument in degrees.`, -60, `Add full turns until the angle lies in the principal range.`, `Adding 360° once gives −60°.`],
        [`Find the real part of the quotient.`, 8/n, `Multiply the modulus by cos(−60°).`, `The cosine is 1/2, so the real part is 8/${n}.`]
      ];
    }]
  ]
};
