// Original guided problems, checked against the Basic Mathematics study module and ALLEN exercises.
(window.KgPhysicalCourses ||= {})['m-basic-mathematics'] = {
  name: 'Basic Mathematics',
  source: 'Basic Mathematics study module',
  lessons: [
    [1, "Move along a signed number line", "Adding a negative number moves left. Subtracting a negative number moves right by its magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start at −${n} on the number line, then add 2 and subtract −4.`,
        [`Find the position after adding 2.`, 2-n, `Move two units right from the starting point.`, `The position is −${n} + 2 = ${2-n}.`],
        [`Find the final position after the subtraction.`, 6-n, `Subtracting −4 adds 4.`, `The final position is ${2-n} + 4 = ${6-n}.`]
      ];
    }],
    [1, "Distinguish absolute size from signed order", "For negative numbers, the value farther left has the greater distance from zero but is numerically smaller.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare −${n+3} and −${n}.`,
        [`Give the greater number.`, -n, `The greater number lies closer to zero here.`, `The greater value is −${n}.`],
        [`Give the distance between them.`, 3, `Subtract the smaller number from the larger one.`, `The distance is (−${n}) − (−${n+3}) = 3.`]
      ];
    }],
    [1, "Use prime factors to find common multiples", "For each prime, the greatest common divisor uses the smaller exponent. The least common multiple uses the larger exponent.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare the integers ${6*2**n} and ${9*2**n}.`,
        [`Find their greatest common divisor.`, 3*2**n, `Their common factors include 2 to the power ${n} and one factor of 3.`, `The greatest common divisor is 3 × 2 raised to ${n}, or ${3*2**n}.`],
        [`Find their least common multiple.`, 18*2**n, `Take the larger power of 2 and the larger power of 3 from the two factorizations.`, `This gives 18 × 2 raised to ${n}, or ${18*2**n}.`]
      ];
    }],
    [2, "Add unlike fractions with a common denominator", "Scale numerator and denominator by the same number to express both fractions with one denominator.", variant => {
      const n = 2 + variant % 4;
      return [
        `Calculate ${n}/6 + 1/4 using denominator 12. Keep the first answer as a numerator.`,
        [`What numerator represents the first fraction over 12?`, 2*n, `Multiply the numerator and denominator by 2.`, `The first fraction is ${2*n}/12.`],
        [`What is the numerator of the sum written over 12?`, 2*n+3, `The second fraction contributes 3/12.`, `The numerators add to ${2*n} + 3 = ${2*n+3}.`]
      ];
    }],
    [2, "Turn a repeating decimal into a fraction", "Multiply by a power of ten that shifts one full repeating block. Subtract the original equation so the recurring tails cancel.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let x = 0.${n}${n}${n}… with the single digit ${n} repeating.`,
        [`Find 10x − x.`, n, `The two expansions have identical fractional tails.`, `Subtracting gives the repeating digit as an integer, ${n}.`],
        [`Find x as a fraction or decimal.`, n/9, `Since 10x − x = 9x, divide the result by 9.`, `The exact value is ${n}/9.`]
      ];
    }],
    [5, "Scale a ratio to a known total", "A ratio gives relative shares. Add its parts, then divide the total by the part count to find the size of one part.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two quantities have ratio 2:3 with sum ${5*n+15}.`,
        [`Find the size of one ratio part.`, n+3, `There are 2 + 3 = 5 equal parts altogether.`, `One part is ${5*n+15}/5 = ${n+3}.`],
        [`Find the larger quantity.`, 3*n+9, `The larger quantity contains three parts.`, `It is 3 × ${n+3} = ${3*n+9}.`]
      ];
    }],
    [5, "Solve a linear equation by balancing", "Apply the same operation to both sides. When a factor multiplies a group, isolate the group before undoing the final addition or subtraction.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve 3(x − 2) = ${3*n}.`,
        [`Before solving for x, find x − 2.`, n, `Divide both sides by 3.`, `x − 2 = ${n}.`],
        [`Find x.`, n+2, `Add 2 to both sides.`, `x = ${n} + 2 = ${n+2}.`]
      ];
    }],
    [2, "Use a difference of squares", "The identity a² − b² = (a − b)(a + b) replaces two squares with easier factors.", variant => {
      const n = 2 + variant % 4;
      return [
        `Find the difference (${10*n+2})² − (${10*n-2})².`,
        [`Find the difference of the two bases.`, 4, `Their offsets from ${10*n} differ by four.`, `The base difference is 4.`],
        [`Find the difference of their squares.`, 80*n, `Multiply the base difference by the base sum.`, `The sum of the bases is ${20*n}, so the answer is 4 × ${20*n} = ${80*n}.`]
      ];
    }],
    [3, "Keep both middle terms when squaring a binomial", "Expanding (a+b)² gives a² + 2ab + b². The term 2ab comes from the two products ab and ba.", variant => {
      const n = 2 + variant % 4;
      return [
        `Expand (x + ${n})².`,
        [`Find the coefficient multiplying x.`, 2*n, `Set a = x and b = ${n} in 2ab.`, `The x coefficient is ${2*n}.`],
        [`Find the constant term.`, n*n, `Square the constant in the binomial.`, `The constant is (${n})² = ${n*n}.`]
      ];
    }],
    [3, "Simplify products and quotients of like powers", "For the same positive base, add exponents when multiplying and subtract exponents when dividing.", variant => {
      const n = 2 + variant % 4;
      return [
        `The base is 3. A product contains 3 raised to ${n} times 3 raised to 4, and is then divided by 3 raised to 2.`,
        [`Find the exponent before division.`, n+4, `Use the rule for multiplying powers of one base.`, `The product exponent is ${n} + 4 = ${n+4}.`],
        [`Find the exponent after division.`, n+2, `Subtract the denominator’s exponent from the product’s exponent.`, `The final exponent is ${n+4} − 2 = ${n+2}.`]
      ];
    }],
    [4, "Interpret fractional and negative exponents", "For positive base, exponent 1/2 gives the principal square root and exponent −1 gives the reciprocal.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use the positive number ${n*n} as a base.`,
        [`Find the value of its power 1/2.`, n, `Select the positive square root of ${n*n}.`, `The value is ${n}.`],
        [`Find the value of its power −1/2.`, 1/n, `A negative exponent takes the reciprocal of the corresponding positive power.`, `The value is 1/${n}.`]
      ];
    }],
    [4, "Simplify a surd by extracting a square factor", "Factor the radicand into a perfect square and a square-free part before adding surds.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider √${12*n*n} + √${3*n*n}. Express each term as a multiple of √3.`,
        [`Find the coefficient of √3 in the first term alone.`, 2*n, `Write the first radicand as (${2*n})² × 3.`, `The first coefficient is ${2*n}.`],
        [`Find the coefficient of √3 in the sum.`, 3*n, `The second term contributes ${n}√3.`, `The sum is ${2*n}√3 + ${n}√3 = ${3*n}√3.`]
      ];
    }],
    [4, "Use a conjugate to rationalize", "Multiplying conjugate surds gives a difference of squares. Multiply both numerator and denominator by the conjugate to keep the same value.", variant => {
      const n = 2 + variant % 4;
      return [
        `Rationalize ${n}/(√7 − √3). Write the result in the form k(√7 + √3).`,
        [`Find the denominator after multiplying by the conjugate.`, 4, `The mixed products cancel when the conjugates multiply.`, `The denominator is 7 − 3 = 4.`],
        [`Find k.`, n/4, `The numerator contains the factor ${n} and the new denominator is 4.`, `The result is k = ${n}/4.`]
      ];
    }],
    [6, "Read open and closed interval endpoints", "A closed bracket includes the displayed endpoint. An open parenthesis excludes it.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider the interval (−${n}, ${n+2}] on the real line.`,
        [`Find the smallest integer in the interval.`, 1-n, `The left endpoint is excluded, so move to the next integer.`, `The smallest integer is ${1-n}.`],
        [`Find the number of integers in the interval.`, 2*n+2, `The right endpoint ${n+2} is included. Count inclusively from ${1-n}.`, `The count is ${n+2} − (${1-n}) + 1 = ${2*n+2}.`]
      ];
    }],
    [6, "Reverse an inequality when dividing by a negative", "Multiplying or dividing both sides by a negative number reverses their order.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve −2x + 4 ≥ −${2*n} for integers x, from −3 upward.`,
        [`Find the greatest x that satisfies the inequality.`, n+2, `After subtracting 4, divide by −2 and reverse the inequality sign.`, `The result is x ≤ ${n+2}, so the greatest value is ${n+2}.`],
        [`Count the solutions from −3 through that upper endpoint.`, n+6, `Include both integer limits.`, `The count is ${n+2} − (−3) + 1 = ${n+6}.`]
      ];
    }],
    [6, "Read an intersection of two linear bounds", "A compound inequality requires both conditions at once. Solve both bounds before counting the integer overlap.", variant => {
      const n = 2 + variant % 4;
      return [
        `Find integer x such that 2 ≤ x + ${n} < 8.`,
        [`Find the smallest allowed x.`, 2-n, `Subtract ${n} from each boundary and keep the left boundary included.`, `The smallest allowed integer is ${2-n}.`],
        [`Find the largest allowed x.`, 7-n, `The upper bound is x < ${8-n}; use the preceding integer.`, `The largest allowed integer is ${7-n}.`]
      ];
    }],
    [6, "Use a sign chart for a product", "A product of two distinct monic linear factors is negative strictly between the roots and zero at each root.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve (x − ${n})(x − ${n+4}) ≤ 0.`,
        [`Find the least real solution.`, n, `At the first root the product is zero, so it is included.`, `The least solution is ${n}.`],
        [`Find the number of integer solutions.`, 5, `Both endpoints are included and are four units apart.`, `The integers from ${n} through ${n+4} total five.`]
      ];
    }],
    [6, "Exclude denominator zeros in a rational inequality", "A rational expression can equal zero at a valid numerator root. A denominator zero is always excluded.", variant => {
      const n = 2 + variant % 4;
      return [
        `For (x − ${n})/(x − ${n+4}) ≤ 0, consider only integer x.`,
        [`Find the first permissible integer solution.`, n, `The numerator is zero at ${n}, where the denominator is nonzero.`, `The first solution is ${n}.`],
        [`Find the largest permissible integer solution.`, n+3, `The signs differ between the two roots. The denominator root at ${n+4} cannot be included.`, `The largest allowed integer is ${n+3}.`]
      ];
    }],
    [10, "Read an absolute value as distance", "The modulus of x − a is the distance from x to a on the number line.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve the equation that the distance from x to ${n} is 4.`,
        [`Find the smaller solution for x.`, n-4, `Move four units left from the fixed point.`, `The smaller solution is ${n} − 4 = ${n-4}.`],
        [`Find the larger solution for x.`, n+4, `Move four units right from the fixed point.`, `The larger solution is ${n} + 4 = ${n+4}.`]
      ];
    }],
    [11, "Translate an absolute-value bound into an interval", "A distance strictly less than r from a point a gives the open interval from a − r to a + r.", variant => {
      const n = 2 + variant % 4;
      return [
        `An integer x has distance strictly less than 3 from ${n}.`,
        [`Find the smallest allowed integer.`, n-2, `The lower threshold ${n-3} is excluded.`, `The smallest allowed integer is ${n-2}.`],
        [`Find how many integers satisfy the bound.`, 5, `The integers run from ${n-2} through ${n+2} inclusive.`, `There are five qualifying integers.`]
      ];
    }],
    [11, "Split two absolute values into regions", "On a number line, the sum of distances to two fixed points equals their separation between them. Outside, the sum grows by twice the extra distance.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two points are at ${n} and ${n+4}. A third point has sum of distances 8 from these two points.`,
        [`Find the smaller possible position of the third point.`, n-2, `Between the points the sum is 4. The extra 4 requires going two units past an endpoint.`, `The smaller position is ${n} − 2 = ${n-2}.`],
        [`Find the larger possible position.`, n+6, `Go the same extra distance beyond the right endpoint.`, `The larger position is ${n+4} + 2 = ${n+6}.`]
      ];
    }],
    [7, "Read a logarithm as an exponent", "log_b y is the exponent z that makes b raised to z equal y, where b is positive and different from 1.", variant => {
      const n = 2 + variant % 4;
      return [
        `Work with base 2 and argument ${2**n}.`,
        [`Find log base 2 of ${2**n}.`, n, `Identify the exponent used to build the given power of 2.`, `2 raised to ${n} is ${2**n}, so the logarithm is ${n}.`],
        [`Find the log base 2 of the reciprocal of ${2**n}.`, -n, `Reciprocating the argument negates the exponent.`, `The new logarithm is −${n}.`]
      ];
    }],
    [7, "Apply the product and quotient log rules", "For positive arguments with the same valid base, the log of a product adds and the log of a quotient subtracts.", variant => {
      const n = 2 + variant % 4;
      return [
        `For one fixed base, log A = ${n+2} and log B = ${n}. Both A and B are positive.`,
        [`Find log(AB).`, 2*n+2, `Add the two logarithms.`, `The result is ${n+2} + ${n} = ${2*n+2}.`],
        [`Find log(A/B).`, 2, `Subtract the denominator’s logarithm from the numerator’s logarithm.`, `The result is ${n+2} − ${n} = 2.`]
      ];
    }],
    [8, "Change logarithm base using powers", "If the new base is a power of the old one, divide the old logarithm by the exponent used to build the new base.", variant => {
      const n = 2 + variant % 4;
      return [
        `The argument is ${2**(2*n+2)}. Compare log base 2 and log base 4.`,
        [`Find its log base 2.`, 2*n+2, `Write the argument as a single power of 2.`, `Its exponent is ${2*n+2}.`],
        [`Find its log base 4.`, n+1, `Because 4 = 2², divide the base-2 exponent by 2.`, `The base-4 logarithm is (${2*n+2})/2 = ${n+1}.`]
      ];
    }],
    [8, "Solve a basic logarithmic equation with its domain", "The argument of a real logarithm must be strictly positive. Convert the equation to exponential form, then test the domain.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve log base 2 of (x − ${n}) = 3.`,
        [`Find the value of the permitted argument x − ${n} at a solution.`, 8, `Exponentiate with base 2.`, `The argument is 2³ = 8, which is positive.`],
        [`Find x.`, n+8, `Add ${n} to both sides after isolating the argument.`, `The solution is ${n+8}.`]
      ];
    }],
    [8, "Reject a logarithmic root outside its domain", "Combining logarithms lets you solve a product equation, but each original argument still needs to be positive.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve log base 2 of (x − ${n}) plus log base 2 of (x − ${n+2}) = 3.`,
        [`Let y = x − ${n}. Find the larger root of y(y − 2) = 8.`, 4, `Rewrite as y² − 2y − 8 = 0 and factor.`, `The two roots are 4 and −2, so the larger is 4.`],
        [`Find the valid x in the original equation.`, n+4, `The original arguments require y > 2, which rules out −2.`, `The only solution is x = ${n} + 4 = ${n+4}.`]
      ];
    }],
    [9, "Flip the comparison for a decreasing logarithm", "Logarithms with bases between 0 and 1 are decreasing. Reversing the logarithm therefore reverses the comparison.", variant => {
      const n = 2 + variant % 4;
      return [
        `For integer x, solve log base 1/2 of (x − ${n}) ≥ −2.`,
        [`Find the greatest allowed value of the argument x − ${n}.`, 4, `Use (1/2) raised to −2 and reverse the comparison.`, `The argument is at most 4 and must be strictly positive.`],
        [`Find the greatest integer x allowed.`, n+4, `Add ${n} to the upper bound for the argument.`, `The greatest solution is ${n+4}.`]
      ];
    }],
    [9, "Check the value of a variable logarithm base", "A logarithm’s base must be positive and different from 1. In an equation, the base restriction can discard an algebraic root.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve log with base x − ${n} and argument 9, equal to 2.`,
        [`Find the allowed value of the base.`, 3, `The base squared is 9, and the base must be positive.`, `The allowed base is 3.`],
        [`Find x.`, n+3, `Use x − ${n} = 3.`, `The solution is ${n+3}.`]
      ];
    }],
    [8, "Solve an exponential equation by matching the base", "Powers of the same positive base other than 1 are equal only when their exponents are equal.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve 4 raised to x = 2 raised to ${2*n+2}.`,
        [`After rewriting the left side with base 2, find its exponent at a solution.`, 2*n+2, `The equation forces the rewritten exponent to equal the right-side exponent.`, `The shared exponent is ${2*n+2}.`],
        [`Find x.`, n+1, `Since 4 = 2², the rewritten left exponent is 2x.`, `Solving 2x = ${2*n+2} gives x = ${n+1}.`]
      ];
    }],
    [9, "Combine a logarithmic domain and a sign chart", "A logarithmic inequality restricts the argument to its domain before a product inequality is used to describe it.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solve log base 2 of ((x − ${n})(x − ${n+4})) ≥ 0 for integers x. Work on the finite range from ${n-2} to ${n+6}, inclusive.`,
        [`What is the minimum permitted value of the logarithm’s argument?`, 1, `A base-2 log is increasing and is zero at argument 1.`, `The argument must be at least 1.`],
        [`How many integers in the stated range satisfy the original inequality?`, 4, `The product is positive to the left of ${n} and to the right of ${n+4}. For these integer x the positive product is at least 1.`, `The qualifying integers are ${n-2}, ${n-1}, ${n+5} and ${n+6}, four in all.`]
      ];
    }]
  ]
};
