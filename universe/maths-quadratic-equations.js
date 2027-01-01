// Original guided problems based on ALLEN’s Quadratic Equation module.
(window.KgPhysicalCourses ||= {})['m-quadratic-equations'] = {
  name: 'Quadratic Equations',
  source: 'ALLEN · Quadratic Equation',
  lessons: [
    [30, "Read the standard form", "Move every term to one side before reading a, b and c in ax² + bx + c = 0.", variant => {
      const n = 2 + variant % 4;
      return [
        `Rewrite 3x² + ${n} = 5x in standard form.`,
        [`What is a?`, 3, `The coefficient of x² stays on the left.`, `a = 3.`],
        [`What is b?`, -5, `Subtract 5x from both sides.`, `The x term is −5x, so b = −5.`],
        [`What is c?`, n, `The term with no x is the constant.`, `c = ${n}.`]
      ];
    }],
    [30, "Use the zero-product rule", "A product of real numbers is zero only if at least one factor is zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve (x − ${n})(x + 3) = 0.`,
        [`What root comes from x + 3?`, -3, `Set that factor equal to zero.`, `x + 3 = 0 gives −3.`],
        [`What root comes from x − ${n}?`, n, `Set the other factor equal to zero.`, `The other root is ${n}.`],
        [`If the product instead equals 12, can you still set either factor to zero? Choose the reason.`, 1, `Think about what multiplying by zero gives.`, `A zero factor would make the product zero. The zero-product rule works after you move all terms to one side and factor an expression equal to zero.`, ['Yes, every factored equation has a zero factor.', 'No, the product must equal zero.', 'Yes, but only when the factors have different signs.']]
      ];
    }],
    [30, "Take both square roots", "When x² = k with k positive, both the positive and negative square roots are solutions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve x² = ${n*n}.`,
        [`Give the positive root.`, n, `Find the positive number whose square is ${n*n}.`, `The positive root is ${n}.`],
        [`Give the negative root.`, -n, `Changing the sign leaves the square unchanged.`, `The negative root is −${n}.`]
      ];
    }],
    [30, "Factor out a common x", "If every term has an x factor, factoring it out preserves the solution x = 0.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve 2x² − ${2*n}x = 0.`,
        [`What root comes from the common factor?`, 0, `Factor as 2x(x − ${n}).`, `The factor 2x is zero at x = 0.`],
        [`Find the nonzero root.`, n, `Set the remaining factor equal to zero.`, `x − ${n} = 0 gives x = ${n}.`],
        [`Which solution would dividing the original equation by x lose?`, 0, `Division by zero is undefined. Check the candidate that makes x vanish.`, `Dividing by x silently assumes x ≠ 0. Factoring keeps the zero root, and substituting x = 0 into the original equation confirms it.`]
      ];
    }],
    [30, "Find factor constants from a sum and product", "For a monic quadratic, the two factor constants add to the x coefficient and multiply to the constant term.", variant => {
      const n = 2 + variant % 4;
      return [
        `Factor x² + ${n+2}x + ${2*n}.`,
        [`One factor is (x + 2). Find the other factor’s constant.`, n, `Divide the constant term by 2.`, `The other factor is (x + ${n}).`],
        [`Find the smaller root or the repeated root if the roots coincide.`, -n, `Set each factor to zero. The larger factor constant gives the smaller root.`, `The roots are −2 and −${n}. The requested root is −${n}.`]
      ];
    }],
    [30, "Factor a non-monic quadratic", "Look for two integers whose sum is b and whose product is ac. Their product condition makes the two groups share a factor. If no convenient split appears, the quadratic formula works directly.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve 2x² + ${2*n+1}x + ${n} = 0.`,
        [`In a split of the x coefficient into 1 and one other integer, find that other integer.`, 2*n, `Subtract 1 from ${2*n+1}.`, `Use x + ${2*n}x for the middle term.`],
        [`Find the root from the factor with x coefficient 2.`, -0.5, `Group as 2x(x + ${n}) + (x + ${n}).`, `The factors are (2x + 1)(x + ${n}), so one root is −1/2.`],
        [`Find the other root.`, -n, `Set x + ${n} equal to zero.`, `The other root is −${n}.`]
      ];
    }],
    [30, "Complete a square in steps", "Use completing the square when you want to see the centre of the parabola or when factors are hard to spot. In (x + h)² the middle coefficient is 2h, so halve the x coefficient to find h, square h, and add the same amount to both sides.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve x² + ${2*n}x + ${n*n-9} = 0.`,
        [`What number completes x² + ${2*n}x into a perfect square?`, n*n, `Halve the x coefficient, then square it.`, `Add ${n*n} to get (x + ${n})².`],
        [`After completing the square, what does (x + ${n})² equal?`, 9, `Move the constant to the other side and add the completing term.`, `The right side is −(${n*n-9}) + ${n*n} = 9.`],
        [`Give the smaller root.`, -n-3, `Use x + ${n} = −3 for the smaller root.`, `The root is −${n} − 3 = −${n+3}.`],
        [`Give the larger root.`, 3-n, `Use x + ${n} = 3 for the larger root.`, `The root is 3 − ${n} = ${3-n}.`]
      ];
    }],
    [30, "Use the formula with signed coefficients", "The formula works even when factoring is slow. Write a, b and c from the standard form, then compute D before taking a square root. Treat −b and b² as separate operations, and divide the entire numerator by 2a.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve 2x² − ${2*n+3}x + ${3*n} = 0.`,
        [`Find D.`, (2*n-3)**2, `Use b = −${2*n+3} and c = ${3*n}.`, `D = (${2*n+3})² − 8 × ${3*n} = ${(2*n-3)**2}.`],
        [`Find the denominator 2a.`, 4, `Here a = 2.`, `The denominator is 4.`],
        [`Find the larger root.`, n, `Here √D = ${2*n-3}. Use the plus sign.`, `The larger root is (${2*n+3} + ${2*n-3})/4 = ${n}.`],
        [`Find the smaller root using the other sign.`, 1.5, `Keep the denominator 4 and subtract √D in the numerator.`, `The smaller root is (${2*n+3} − ${2*n-3})/4 = 6/4 = 3/2.`],
        [`Check both roots at once. What is their product?`, 1.5*n, `The product should match c/a. A denominator or sign slip can break this check.`, `The product is ${n} × 3/2 = ${1.5*n}, which agrees with ${3*n}/2.`]
      ];
    }],
    [31, "Classify roots from D", "For real coefficients, D greater than zero gives two distinct real roots. Zero gives one repeated value, and a negative D gives no real roots.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider x² − ${2*n}x + ${n*n+1} = 0.`,
        [`Find D.`, -4, `Subtract four times the constant term from the square of the x coefficient.`, `D = ${4*n*n} − ${4*(n*n+1)} = −4.`],
        [`How many distinct real solutions are there?`, 0, `A negative discriminant has no real square root.`, `There are zero real solutions.`]
      ];
    }],
    [31, "Choose a parameter for a repeated root", "A quadratic has a repeated root exactly when its discriminant vanishes.", variant => {
      const n = 2 + variant % 4;
      return [
        `For x² + ${2*n}x + k = 0, choose k so the equation has a repeated root.`,
        [`Find the value of k.`, n*n, `Solve (${2*n})² − 4k = 0.`, `The constant is ${n*n}.`],
        [`Find the repeated root.`, -n, `Use −b/(2a).`, `The root is −${2*n}/2 = −${n}.`]
      ];
    }],
    [31, "Separate irrational and complex roots", "A positive discriminant can give irrational real roots. A negative discriminant gives complex conjugates for real coefficients.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare (x − ${n})² = 2 with (x − ${n})² = −4.`,
        [`How many irrational real roots does the first equation have?`, 2, `Taking the two square roots gives ${n} ± √2.`, `Both solutions are irrational real numbers.`],
        [`What is the positive imaginary coefficient of the complex root in the second equation?`, 2, `The complex square roots of −4 are ±2i.`, `The roots are ${n} ± 2i, so the positive coefficient is 2.`]
      ];
    }],
    [30, "Read the sum and product of roots", "For ax² + bx + c = 0, the two roots counted with multiplicity have sum −b/a and product c/a.", variant => {
      const n = 2 + variant % 4;
      return [
        `The roots of 2x² − ${4*n}x + ${2*(n*n-1)} = 0 are r and s.`,
        [`Find r + s.`, 2*n, `Use the negative of the x coefficient divided by the leading coefficient.`, `The sum is ${4*n}/2 = ${2*n}.`],
        [`Find rs.`, n*n-1, `Use the constant term divided by the leading coefficient.`, `The product is ${n*n-1}.`]
      ];
    }],
    [30, "Recover the missing root from Vieta’s formulas", "When one root is known, subtract it from the root sum, then use the product to solve for an unknown coefficient.", variant => {
      const n = 2 + variant % 4;
      return [
        `One root of x² − ${n+4}x + c = 0 is 4.`,
        [`Find the other root.`, n, `The total of the roots is ${n+4}.`, `The other root is ${n+4} − 4 = ${n}.`],
        [`Find c.`, 4*n, `For a monic quadratic, the product of roots is the constant term.`, `c = 4 × ${n} = ${4*n}.`]
      ];
    }],
    [30, "Build a quadratic from shifted roots", "Shifting both roots by k adds 2k to their sum. The new monic equation has negative root sum as its x coefficient.", variant => {
      const n = 2 + variant % 4;
      return [
        `The roots of a monic polynomial are ${n} and ${n+2}. Shift both roots upward by 3.`,
        [`Find the new root sum.`, 2*n+8, `The new roots are ${n+3} and ${n+5}.`, `Their sum is ${2*n+8}.`],
        [`Find the constant coefficient of the new monic quadratic.`, (n+3)*(n+5), `The constant is the product of the new roots.`, `The product is ${n+3} × ${n+5} = ${(n+3)*(n+5)}.`]
      ];
    }],
    [31, "Find the sum of squared roots without solving", "If S is the sum and P the product, r² + s² = S² − 2P.", variant => {
      const n = 2 + variant % 4;
      return [
        `The roots of x² − ${2*n+2}x + ${n*(n+2)} = 0 are r and s.`,
        [`Find S.`, 2*n+2, `Use the negative x coefficient for a monic polynomial.`, `S = ${2*n+2}.`],
        [`Find r² + s².`, 2*n*n+4*n+4, `Square S and subtract twice the constant coefficient.`, `The result is (${2*n+2})² − 2 × ${n*(n+2)} = ${2*n*n+4*n+4}.`]
      ];
    }],
    [32, "Use the product to detect opposite signs", "If c/a is negative for a real quadratic, the roots are real and have opposite signs.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider x² + ${n}x − ${n+1} = 0.`,
        [`Find the product of the roots.`, -n-1, `Read c/a with its sign.`, `The product is −${n+1}.`],
        [`How many positive roots are there?`, 1, `A negative product needs one positive and one negative factor.`, `Exactly one root is positive.`]
      ];
    }],
    [37, "Locate the axis and minimum", "A parabola ax² + bx + c has axis x = −b/(2a). For a positive a the vertex gives its minimum.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = 2x² − ${4*n}x + ${2*n*n+3}.`,
        [`Find the axis coordinate.`, n, `Substitute b = −${4*n} and a = 2.`, `The axis is x = ${n}.`],
        [`Find the minimum value.`, 3, `Evaluate f at the axis or complete the square.`, `f(x) = 2(x − ${n})² + 3, so the minimum is 3.`]
      ];
    }],
    [37, "Find a maximum on a closed interval", "For a downward-opening parabola, test the vertex when it lies in the allowed interval and compare endpoints for the minimum.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = 16 − (x − ${n})² for ${n-1} ≤ x ≤ ${n+3}.`,
        [`Find the maximum output.`, 16, `The vertex x = ${n} lies inside the interval.`, `The squared term is zero there, so the maximum is 16.`],
        [`Find the minimum output.`, 7, `Of the endpoints, ${n+3} lies farther from the vertex.`, `The minimum is 16 − 3² = 7.`],
        [`How many inputs in the stated interval give output 12?`, 1, `A distance of 2 from the axis gives output 12. Check the left and right candidates against the interval.`, `The candidates are ${n-2} and ${n+2}. Only ${n+2} lies in the allowed interval, so there is one input.`]
      ];
    }],
    [38, "Find a minimum when the vertex is outside the interval", "On an interval lying entirely to one side of a parabola’s vertex, the nearest endpoint gives the minimum for a positive leading coefficient.", variant => {
      const n = 2 + variant % 4;
      return [
        `For f(x) = (x − ${n})² + 2, restrict x to ${n+2} ≤ x ≤ ${n+5}.`,
        [`Find the minimum output.`, 6, `The nearest allowed input is ${n+2}.`, `The minimum is 2² + 2 = 6.`],
        [`Find the maximum output.`, 27, `The farthest allowed input is ${n+5}.`, `The maximum is 5² + 2 = 27.`]
      ];
    }],
    [36, "Use a sign chart for a strict inequality", "Each simple factor changes sign at its root. Between two distinct roots the factors have opposite signs, making a monic product negative. Check whether the comparison includes equality before counting any endpoints.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve (x − ${n})(x − ${n+5}) < 0 over the integers.`,
        [`Give the first allowed integer.`, n+1, `The point x = ${n} makes the expression zero and is excluded.`, `The first allowed integer is ${n+1}.`],
        [`Find the number of integer solutions.`, 4, `The last allowed integer is ${n+4}.`, `There are four consecutive integers.`],
        [`Which test value verifies that the product is negative on the interior interval?`, 1, `Use a point strictly between the roots. At the roots you would only see zero.`, `At x = ${n+2} the factors are 2 and −3, so the product is negative. No factor can change sign again before the next root.`, [`${n-1}`, `${n+2}`, `${n+5}`]],
        [`How many integers qualify if the comparison changes from < 0 to ≤ 0?`, 6, `The same four interior integers remain. Check both endpoints where a factor vanishes.`, `Both roots now qualify, bringing the count to six.`]
      ];
    }],
    [35, "Handle a repeated factor in an inequality", "An even-multiplicity root touches zero and leaves the sign unchanged across the root.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider the inequality −(x − ${n})² ≥ 0.`,
        [`Find its only real solution.`, n, `The negative of a square is nonpositive. Equality occurs when the square is zero.`, `Only x = ${n} gives zero.`],
        [`How many real solutions remain if ≥ is replaced by >?`, 0, `The expression never becomes positive.`, `The strict inequality has zero solutions.`]
      ];
    }],
    [36, "Keep track of a cancelled denominator", "A factor may cancel algebraically but a zero of the original denominator remains forbidden.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve ((x − ${n})(x − ${n+4}))/(x − ${n+4}) ≤ 4 over integers ${n-2} through ${n+5}.`,
        [`Which original input is forbidden?`, n+4, `The denominator is zero at ${n+4}.`, `Exclude x = ${n+4}.`],
        [`How many integers satisfy the inequality?`, 6, `The simplified inequality is x − ${n} ≤ 4, with the original hole excluded.`, `The allowed integers run from ${n-2} through ${n+3}, six values.`],
        [`What value does the simplified formula predict at the excluded input?`, 4, `The simplified formula is x − ${n}. Evaluate that expression alone.`, `It predicts 4 at x = ${n+4}. The original fraction is undefined there, so the simplified formula cannot fill that hole.`],
        [`On the same integer range, how many inputs satisfy the original inequality if its right-hand side changes to 5?`, 7, `The relaxed inequality adds the last point. The original denominator still excludes one input.`, `All eight values satisfy the simplified bound. Remove ${n+4}, leaving seven.`]
      ];
    }],
    [34, "Find a common root by subtracting equations", "Subtracting two monic quadratic equations eliminates the squared term at any root they share.", variant => {
      const n = 2 + variant % 4;
      return [
        `The equations (x − ${n})(x − 1) = 0 and (x − ${n})(x + 2) = 0 share a root.`,
        [`What root is forced by their difference 3(x − ${n})?`, n, `At a shared root both original left sides are zero, so their difference is zero.`, `The only candidate is x = ${n}.`],
        [`How many distinct real roots are common to the two equations?`, 1, `Substitute the candidate in both factored forms.`, `Both vanish there, and no other candidate can satisfy the difference.`]
      ];
    }],
    [33, "Check when a parameter removes the quadratic term", "A formula with a parameter must be checked when its leading coefficient vanishes. The remaining equation may be linear.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider (k − ${n})x² + 2x − 6 = 0.`,
        [`Find the value of k that makes this a linear equation.`, n, `Set the coefficient of x² to zero.`, `The equation is linear at k = ${n}.`],
        [`Find x for that parameter value.`, 3, `The remaining equation is 2x − 6 = 0.`, `The linear solution is x = 3.`]
      ];
    }],
    [44, "Locate roots on either side of a test point", "For an upward-opening quadratic, a negative value at x = t places t strictly between two real roots.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use f(x) = (x − ${n})² − 4 and test t = ${n+1}.`,
        [`Find f(t).`, -3, `The shift inside the square is one.`, `f(t) = 1 − 4 = −3.`],
        [`How many roots lie strictly below t?`, 1, `A negative test value places t inside the interval between the roots.`, `Exactly one root is below t.`]
      ];
    }],
    [44, "Require both roots to exceed a threshold", "For f(x) = (x − h)² − k with k positive, its smaller root is h − √k. Both roots exceed a threshold if the smaller one does.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = (x − ${n+3})² − k. Take k to be a positive integer and require both roots to exceed ${n}.`,
        [`Give the greatest integer k allowed.`, 8, `The smaller root exceeds ${n} precisely when √k < 3.`, `The condition is k < 9, so the largest positive integer is 8.`],
        [`For k = 9, give the smaller root.`, n, `At equality √k equals 3.`, `The smaller root is ${n+3} − 3 = ${n}, which misses the strict bound.`],
        [`If the requirement changes to both roots at least ${n}, find the new greatest integer k.`, 9, `Equality at the smaller root is now allowed. The larger root always clears the threshold for positive k.`, `The bound becomes √k ≤ 3, so the new maximum is 9.`],
        [`Under the original strict requirement, how many roots exceed ${n} if k = 16?`, 1, `The square root is 4. Compute both roots relative to the centre ${n+3}.`, `The roots are ${n-1} and ${n+7}. Only the larger one exceeds ${n}.`]
      ];
    }],
    [44, "Require one root in a finite interval", "An upward-opening quadratic with strict opposite signs at two endpoints has exactly one root between them.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = (x − ${n})(x − ${n+5}). Test the interval from ${n-1} to ${n+2}.`,
        [`Find f at the lower endpoint.`, 6, `There the two factors are −1 and −6.`, `Their product is 6.`],
        [`Find f at the upper endpoint.`, -6, `There the factors are 2 and −3.`, `Their product is −6.`],
        [`How many roots lie strictly inside the interval?`, 1, `The signs differ, and neither endpoint is a root.`, `Only the root ${n} lies inside.`]
      ];
    }],
    [42, "Solve a quadratic in an exponential substitution", "Substituting t = 2 raised to x can turn an exponential equation into a quadratic. Real x requires t to be positive.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let t = 2 raised to x. The equation becomes t² − ${2**n-1}t − ${2**n} = 0.`,
        [`Find the positive t root.`, 2**n, `Factor as (t + 1)(t − ${2**n}).`, `The positive root is ${2**n}.`],
        [`Find the real value of x.`, n, `Use the exponent that produces ${2**n}.`, `The negative t root is inadmissible, so x = ${n}.`]
      ];
    }],
    [40, "Check signs before squaring a radical equation", "In √A = B, first require A ≥ 0 and B ≥ 0. Squaring can erase the difference between a positive and a negative value. Solve the squared equation, reject any root that violates the sign restriction, and substitute what survives into the original equation.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve √(x − ${n} + 6) = x − ${n} with y = x − ${n}.`,
        [`Find the lower bound on y from the right side’s sign.`, 0, `The right side equals a principal square root.`, `It must satisfy y ≥ 0.`],
        [`The squared equation is y² − y − 6 = 0. Find its admissible y.`, 3, `The factors are (y − 3)(y + 2). Test both candidates against y ≥ 0.`, `Only y = 3 survives and √9 = 3.`],
        [`Find x.`, n+3, `Undo y = x − ${n}.`, `The solution is x = ${n+3}.`],
        [`What x would you incorrectly keep by accepting the negative y root of the squared equation?`, n-2, `The other factored root was y = −2. Undo the translation.`, `It gives x = ${n-2}. The original right side would be −2 while the principal square root is 2, so it fails.`],
        [`In the related equation √(x − ${n} + 2) = x − ${n}, what is the valid x?`, n+2, `Let y = x − ${n}. Factor y² − y − 2 and enforce y ≥ 0 before converting back.`, `The squared roots are 2 and −1. Only 2 passes the sign check and substituting gives √4 = 2. Thus x = ${n+2}.`]
      ];
    }],
    [43, "Turn a rational range question into a condition on y", "For y = 1/(1 + (x − h)²), the denominator is at least 1 and can grow without bound. The output stays positive.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = 1/(1 + (x − ${n})²) on all real x.`,
        [`Find the maximum output.`, 1, `Minimize the denominator at x = ${n}.`, `The denominator is 1 there, so the maximum is 1.`],
        [`Find the infimum of the outputs.`, 0, `As the squared term grows, the reciprocal approaches zero from above.`, `The infimum is zero. It is never attained.`],
        [`Find the larger input where f(x) = 1/5.`, n+2, `The denominator must be 5, so the square must equal 4.`, `The inputs are ${n} ± 2. The larger is ${n+2}.`]
      ];
    }],
    [38, "Choose a form for a fixed-perimeter problem", "Translate the constraint before choosing the method. A product of two lengths gives the area, and vertex form shows its maximum and how much it falls away from the optimum.", variant => {
      const n = 2 + variant % 4;
      const half = n + 4;
      return [
        `A rectangle has perimeter ${4*half} cm. Its width is x cm. Only positive side lengths are allowed.`,
        [`What is the sum of width and length in cm?`, 2*half, `The perimeter counts each side length twice.`, `Divide the perimeter by two. The length is ${2*half} − x.`],
        [`Which form makes the maximum area easiest to read?`, 2, `Look for a square that measures distance from the vertex.`, `Complete the square. The area x(${2*half} − x) equals ${half*half} − (x − ${half})².`, ['A constant equal to the perimeter', 'A positive quadratic with no upper bound', 'A constant minus a square']],
        [`Find the width in cm at the maximum area.`, half, `The subtracted square is smallest when it equals zero.`, `The width is ${half} cm. It gives the same length, so both sides are positive.`],
        [`Find the maximum area in cm².`, half*half, `Use the vertex output, rather than the vertex input.`, `At x = ${half}, the squared term vanishes and the area is ${half*half} cm².`],
        [`Find the smaller width in cm for a rectangle with area ${half*half-9} cm² and the same perimeter.`, half-3, `Use the area form you found and solve for how far the width can move from the optimum. Check that the smaller width is still positive.`, `The area drops by 9 cm², so the width moves 3 cm from the optimum. Both widths are positive. The smaller one is ${half-3} cm.`]
      ];
    }],
    [44, "Choose a test-point method for a root constraint", "When you only need to locate roots relative to a threshold, the sign at that threshold may be enough. A monic quadratic tends upward at both ends, so a strictly negative test value forces one root on each side.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = (x − ${n})² − k with k a nonnegative integer. You want exactly one root strictly below ${n+2} and one strictly above it.`,
        [`Which test establishes that the threshold lies strictly between the roots?`, 1, `An upward-opening parabola is below the axis in the region between distinct roots.`, `Use a negative value at the test point. Zero would put one root on the threshold itself.`, ['Check that f at the threshold is positive.', 'Check that f at the threshold is negative.', 'Check only that the discriminant is nonnegative.']],
        [`What number is subtracted from k if you rewrite the test as k minus a constant greater than zero?`, 4, `The threshold is two units right of x = ${n}.`, `The test gives 4 − k < 0, equivalent to k − 4 > 0.`],
        [`Find the least allowed integer k.`, 5, `Strictly greater than 4 means 4 fails.`, `At k = 4 one root is exactly ${n+2}. The least allowed integer is 5.`],
        [`If the threshold moves to ${n+4} and the separation remains strict, find the least allowed integer k.`, 17, `Recompute the square at the new test point, then pick the first integer strictly above it.`, `The new test is 16 − k < 0. Thus the least allowed k is 17.`]
      ];
    }]
  ]
};
