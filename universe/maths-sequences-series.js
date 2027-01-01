// Original guided problems based on ALLEN’s Sequence & Series module.
(window.KgPhysicalCourses ||= {})['m-sequences-series'] = {
  name: 'Sequences & Series',
  source: 'ALLEN · Sequence & Series',
  lessons: [
    [1, "Distinguish a term from a sum", "A term is one entry in a sequence. A partial sum adds all terms from the first up to the named index.", variant => {
      const n = 2 + variant % 4;
      return [
        `The first four entries are ${n}, ${n+2}, ${n+4} and ${n+6}.`,
        [`Find the third term.`, n+4, `Read only the entry in position three.`, `The third entry is ${n+4}.`],
        [`Find the sum of the first three terms.`, 3*n+6, `Add positions one, two and three.`, `Their sum is ${3*n+6}.`],
        [`Find the difference between the fourth and third partial sums.`, n+6, `The first three terms cancel on subtraction.`, `Only the fourth term ${n+6} remains.`]
      ];
    }],
    [1, "Generate a sequence from a recurrence", "A recurrence gives a rule from one term to its successor. Start with the specified term before applying the rule.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start at t₁ = ${n}. Each next term equals the previous term plus 4.`,
        [`Find t₂.`, n+4, `Apply the rule once to t₁.`, `The second term is ${n+4}.`],
        [`Find t₄.`, n+12, `From t₁ to t₄ there are three moves.`, `Three additions give ${n+12}.`],
        [`Find how many additions take t₁ to t₈.`, 7, `Count the gaps, not the entries.`, `There are seven gaps.`]
      ];
    }],
    [1, "Choose between a common difference and ratio", "Subtract neighbours to check an AP. Divide nonzero neighbours to check a GP. A rule that fits one gap alone is insufficient.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare the first three terms ${n}, ${2*n}, ${4*n}.`,
        [`Find the first difference.`, n, `Subtract the first entry from the second.`, `The difference is ${n}.`],
        [`Find the second difference.`, 2*n, `Subtract the second entry from the third.`, `The difference is ${2*n}, so the differences are unequal.`],
        [`Find the common ratio.`, 2, `Divide each later term by its previous term.`, `Both ratios equal 2.`]
      ];
    }],
    [1, "Find a distant arithmetic term", "An arithmetic term tⱼ = a + (j − 1)d uses one fewer jump than its index because the first term is already given.", variant => {
      const n = 2 + variant % 4;
      return [
        `An AP starts at ${n+4} and increases by 3 each term.`,
        [`How many jumps reach term six?`, 5, `Count from index 1 to index 6.`, `There are five jumps.`],
        [`Find the sixth term.`, n+19, `Add five jumps of three to the first term.`, `The result is ${n+4} + 15 = ${n+19}.`],
        [`Find the ninth term.`, n+28, `Use eight jumps of three from the first term.`, `The result is ${n+28}.`]
      ];
    }],
    [1, "Recover an arithmetic rule from two terms", "Divide the change in term values by the change in indices to get d. Then work backward to get the first term.", variant => {
      const n = 2 + variant % 4;
      return [
        `An AP has t₃ = ${n+8} and t₇ = ${n+24}.`,
        [`How many jumps separate these terms?`, 4, `Subtract the earlier index from the later index.`, `There are four jumps.`],
        [`Find d.`, 4, `The terms differ by 16 over four jumps.`, `Each jump is 4.`],
        [`Find t₁.`, n, `Move backward two jumps from t₃.`, `The first term is ${n+8} − 8 = ${n}.`]
      ];
    }],
    [1, "Find an index in a decreasing AP", "The common difference can be negative. Solve for the number of jumps, then add one to obtain the index.", variant => {
      const n = 2 + variant % 4;
      return [
        `An AP begins at ${n+18} and has common difference −3. Look for the term equal to ${n}.`,
        [`Find target minus initial term.`, -18, `Subtract the initial value from the target.`, `The change is −18.`],
        [`Find the number of jumps.`, 6, `Divide the signed change by the signed common difference.`, `There are six jumps.`],
        [`Find the term index.`, 7, `The first term was already at index one.`, `Six jumps reach t₇.`]
      ];
    }],
    [1, "Pair the ends to sum an AP", "In an AP each first–last pair has the same sum. This makes the average term (first + last)/2, even with an odd number of terms.", variant => {
      const n = 2 + variant % 4;
      return [
        `Sum the first nine terms of an AP starting at ${n} with difference 2.`,
        [`Find the last term.`, n+16, `The ninth term is eight jumps from the first.`, `The last term is ${n+16}.`],
        [`Find the average term.`, n+8, `Average the endpoints. The middle term is a quick check.`, `The average is ${n+8}.`],
        [`Find the sum.`, 9*(n+8), `Multiply the average by the term count.`, `The sum is 9 × ${n+8} = ${9*(n+8)}.`]
      ];
    }],
    [2, "Sum a block in the middle of an AP", "For inclusive indices p through q, count q − p + 1 terms. Pair the endpoints of that block.", variant => {
      const n = 2 + variant % 4;
      return [
        `Suppose tⱼ = ${n} + 4(j − 1). Sum terms 4 through 8.`,
        [`Find the number of terms in the block.`, 5, `Both named endpoints are included.`, `There are five terms.`],
        [`Find the average value in the block.`, n+20, `For five equally spaced terms the average is the middle one, t₆.`, `The average is ${n+20}.`],
        [`Find the block sum.`, 5*(n+20), `Multiply that average by five.`, `The block totals ${5*(n+20)}.`]
      ];
    }],
    [8, "Insert arithmetic means using gaps", "When you insert k numbers between two endpoints, there are k + 1 equal gaps.", variant => {
      const n = 2 + variant % 4;
      return [
        `Insert three arithmetic means between ${n} and ${n+20}.`,
        [`How many equal gaps are there?`, 4, `List both endpoints and the three inserted terms.`, `Five entries make four gaps.`],
        [`Find the common difference.`, 5, `Divide the total increase of 20 by the four gaps.`, `Each gap is 5.`],
        [`Find the second inserted mean.`, n+10, `It lies two jumps above the first endpoint.`, `Its value is ${n+10}.`]
      ];
    }],
    [1, "Recover a term from consecutive partial sums", "Sⱼ contains every prior term. Subtract Sⱼ₋₁ to isolate the new term.", variant => {
      const n = 2 + variant % 4;
      return [
        `The first j terms sum to Sⱼ = j² + ${n}j. Take S₀ = 0.`,
        [`Find t₁.`, n+1, `S₁ contains just t₁.`, `The first term is ${n+1}.`],
        [`Find t₄.`, n+7, `Subtract S₃ from S₄. The square terms differ by 16 − 9.`, `The fourth term is ${n+7}.`],
        [`Find the common difference of the resulting AP.`, 2, `Consecutive square differences increase by two. The linear part contributes the same ${n} each time.`, `The term rule is 2j − 1 + ${n}, so d = 2.`]
      ];
    }],
    [4, "Use the common ratio to find a GP term", "In a geometric progression each step multiplies by r. The j-th term has exponent j − 1 on r.", variant => {
      const n = 2 + variant % 4;
      return [
        `A GP starts at ${n} with common ratio 3.`,
        [`Find the third term.`, 9*n, `Use two factors of 3.`, `The third term is ${9*n}.`],
        [`Find the fifth term.`, 81*n, `Four multiplications give a factor of 81.`, `The fifth term is ${81*n}.`],
        [`Find the fifth term divided by the third.`, 9, `Only the two multiplication steps between those indices are needed.`, `The ratio is 3² = 9.`]
      ];
    }],
    [4, "Keep signs in a GP with negative ratio", "A negative ratio flips the sign at every step. The sign of r raised to a power depends on whether the exponent is odd or even.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start a GP at ${n} with ratio −2.`,
        [`Find t₂.`, -2*n, `Multiply the positive start by −2 once.`, `The second term is −${2*n}.`],
        [`Find t₃.`, 4*n, `A second multiplication by −2 makes it positive again.`, `The third term is ${4*n}.`],
        [`Find t₆.`, -32*n, `The exponent is five, an odd number.`, `The term is −${32*n}.`]
      ];
    }],
    [4, "Recover a geometric ratio from spaced terms", "A gap of k indices gives tⱼ₊ₖ/tⱼ = rᵏ. A positive ratio restriction removes a negative candidate when k is even.", variant => {
      const n = 2 + variant % 4;
      return [
        `A GP has positive ratio, t₂ = ${2*n} and t₄ = ${8*n}.`,
        [`Find t₄/t₂.`, 4, `Divide the two given terms.`, `The ratio over two steps is 4.`],
        [`Find the common ratio.`, 2, `Solve r² = 4 subject to the positive condition.`, `The allowed r is 2.`],
        [`Find the first term.`, n, `Divide t₂ by one factor of r.`, `The first term is ${n}.`]
      ];
    }],
    [4, "Derive a finite geometric sum by shifting", "Multiplying the sum by r aligns the middle terms. Subtracting leaves the initial term and one term just beyond the sum.", variant => {
      const n = 2 + variant % 4;
      return [
        `Find S for ${n} + ${2*n} + ${4*n} + ${8*n} + ${16*n}.`,
        [`What is the common ratio?`, 2, `Divide the second term by the first.`, `Each term doubles.`],
        [`What is the last term of 2S?`, 32*n, `Multiplying all terms by two shifts the series forward by one term.`, `The last term of 2S is ${32*n}.`],
        [`Find S by subtracting S from 2S.`, 31*n, `The overlapping terms cancel. Remove the original first term from the new last term.`, `S = ${32*n} − ${n} = ${31*n}.`]
      ];
    }],
    [4, "Handle the special ratio of one", "For r = 1 the terms are constant. Add repeated copies directly because the standard finite GP fraction would divide by zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A GP starts at ${n} and has ratio 1.`,
        [`Find its seventh term.`, n, `Multiplying by one leaves every term the same.`, `The seventh term is ${n}.`],
        [`Find the first-seven-term sum.`, 7*n, `There are seven copies of ${n}.`, `The sum is ${7*n}.`],
        [`If the sequence continues indefinitely, how many terms must be added before the partial sum first equals ${10*n}?`, 10, `Each term adds ${n} to the sum.`, `It takes ten terms.`]
      ];
    }],
    [4, "Decide whether an infinite geometric sum converges", "A nonzero geometric series converges exactly when the magnitude of the ratio is less than one. A negative ratio can converge if its magnitude is small.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare infinite geometric series starting at ${n} with ratios 1/2, −1/2 and −2.`,
        [`How many converge?`, 2, `Compare each ratio’s magnitude with one.`, `The two ratios of magnitude 1/2 converge.`],
        [`Find the sum with ratio 1/2.`, 2*n, `Divide the first term by 1 − 1/2.`, `The sum is ${2*n}.`],
        [`Find the sum with ratio −1/2.`, 2*n/3, `Subtracting −1/2 produces the denominator 3/2.`, `The sum is ${2*n}/3.`]
      ];
    }],
    [4, "Measure what a finite geometric sum leaves out", "For a convergent GP, the tail after k terms starts at term k + 1 and continues with the original ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `An infinite GP starts at ${16*n} with ratio 1/2.`,
        [`Find its full sum.`, 32*n, `Divide the initial term by 1/2.`, `The full sum is ${32*n}.`],
        [`Find the first omitted term after keeping four terms.`, n, `The fifth term is four halvings after the first.`, `The first omitted term is ${n}.`],
        [`Find what remains after subtracting the four-term partial sum from the full sum.`, 2*n, `The omitted tail is its own GP with ratio 1/2.`, `Its total is ${2*n}.`]
      ];
    }],
    [6, "Convert a repeating decimal using a geometric sum", "Each repeated block is shifted the same number of places. The block length determines the geometric ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let the repeating decimal be 0.${n}2${n}2${n}2… with two-digit block ${10*n+2}.`,
        [`Give the first block’s contribution as a fraction.`, (10*n+2)/100, `The first block occupies hundredths.`, `It contributes ${10*n+2}/100.`],
        [`Find the ratio between successive block contributions.`, 0.01, `Moving two places right divides the contribution by 100.`, `The ratio is 1/100.`],
        [`Find the value of the repeating decimal as a fraction.`, (10*n+2)/99, `Divide the initial contribution by 1 − 1/100.`, `The result is ${10*n+2}/99.`]
      ];
    }],
    [8, "Insert geometric means by counting steps", "Between positive endpoints, inserting two positive geometric means makes three ratio steps. Take the cube root of the total factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `Insert two positive geometric means between ${n} and ${27*n}.`,
        [`Find the total endpoint ratio.`, 27, `Divide the last endpoint by the first.`, `The total factor is 27.`],
        [`Find the one-step common ratio.`, 3, `There are three ratio steps, so solve r³ = 27.`, `The positive ratio is 3.`],
        [`Find the second inserted mean.`, 9*n, `Apply two factors of 3 to the first endpoint.`, `The second mean is ${9*n}.`]
      ];
    }],
    [6, "Turn an HP into an AP of reciprocals", "In a harmonic progression the reciprocals have a common difference. Work with them until the final step and then invert.", variant => {
      const n = 2 + variant % 4;
      return [
        `The first three terms are 1/${n}, 1/${n+2} and 1/${n+4}.`,
        [`Find the common difference of the reciprocals.`, 2, `The reciprocal terms are ${n}, ${n+2} and ${n+4}.`, `Their difference is 2.`],
        [`Find the fourth reciprocal term.`, n+6, `Add 2 once more.`, `The reciprocal of t₄ is ${n+6}.`],
        [`Find the actual fourth term.`, 1/(n+6), `Invert the result, since the question asks for the HP term.`, `The fourth term is 1/${n+6}.`]
      ];
    }],
    [9, "Compare arithmetic, geometric and harmonic means", "For positive a and b, the arithmetic mean averages values, the geometric mean uses the square root of their product, and the harmonic mean inverts the average reciprocal.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take positive numbers ${n} and ${4*n}.`,
        [`Find their arithmetic mean.`, 5*n/2, `Add the two numbers and divide by two.`, `A = ${5*n}/2.`],
        [`Find their geometric mean.`, 2*n, `Take the square root of ${n} × ${4*n}.`, `G = ${2*n}.`],
        [`Find their harmonic mean.`, 8*n/5, `Use 2ab/(a+b) for two positive numbers.`, `H = ${8*n}/5.`]
      ];
    }],
    [9, "Use AM–GM with a fixed sum", "For two nonnegative numbers with a fixed sum, AM–GM bounds the product above. Equality happens when the two numbers are equal.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let x and y be nonnegative with x + y = ${2*n+8}.`,
        [`Find their arithmetic mean.`, n+4, `The given sum divided by two is fixed.`, `The mean is ${n+4}.`],
        [`Find the maximum possible product.`, (n+4)**2, `The geometric mean is no larger than the arithmetic mean. Square that bound.`, `The maximum product is ${(n+4)**2}.`],
        [`Give x at equality.`, n+4, `Equality requires x and y to be equal.`, `Each number is ${n+4}.`]
      ];
    }],
    [11, "Use linearity of sigma notation", "Sum the variable terms with their coefficient, then add one copy of any constant for each index.", variant => {
      const n = 2 + variant % 4;
      return [
        `Sum 3j + ${n} for j = 1 through 8.`,
        [`Find the sum of the indices 1 through 8.`, 36, `Pair first and last or use 8 × 9/2.`, `The indices total 36.`],
        [`Find the contribution from the constant ${n}.`, 8*n, `Count one copy for each of the eight indices.`, `The constant contributes ${8*n}.`],
        [`Find the full sum.`, 108+8*n, `Multiply the index sum by three before adding the constant contribution.`, `The result is 108 + ${8*n} = ${108+8*n}.`]
      ];
    }],
    [12, "Sum squares in a finite block", "Use the sum-of-squares formula for a prefix. Subtract the prefix immediately before the desired starting index.", variant => {
      const n = 2 + variant % 4;
      return [
        `Sum the squares of integers from 3 through ${n+4}.`,
        [`Find the sum of the omitted squares 1² and 2².`, 5, `Those are the only positive indices before 3.`, `The omitted prefix totals 5.`],
        [`Find the sum of squares from 1 through ${n+4}.`, (n+4)*(n+5)*(2*n+9)/6, `Use N(N+1)(2N+1)/6 for N = ${n+4}.`, `The full prefix totals ${(n+4)*(n+5)*(2*n+9)/6}.`],
        [`Find the requested block sum.`, (n+4)*(n+5)*(2*n+9)/6-5, `Subtract just the two omitted squares.`, `The block totals ${(n+4)*(n+5)*(2*n+9)/6-5}.`]
      ];
    }],
    [12, "Read a rule from second differences", "Constant first differences signal an AP. If the second differences are constant, the term rule is quadratic and its squared coefficient is half the second difference.", variant => {
      const n = 2 + variant % 4;
      return [
        `The first four terms are ${n+1}, ${n+4}, ${n+9} and ${n+16}. Assume the second difference remains constant.`,
        [`Find the first difference between the first two terms.`, 3, `Subtract the initial term from the second.`, `The first difference is 3.`],
        [`Find the second difference.`, 2, `The next first difference is 5. Compare it with 3.`, `The second difference is 2.`],
        [`Find the fifth term.`, n+25, `The first differences are 3, 5, 7 and then 9.`, `The next term is ${n+16} + 9 = ${n+25}.`]
      ];
    }],
    [13, "Recognize a telescoping series", "If each term is a difference of neighbours, the middle contributions cancel. Keep the first positive piece and the last negative one.", variant => {
      const n = 2 + variant % 4;
      return [
        `Sum 1/((j+${n})(j+${n+1})) for j from 1 through 4.`,
        [`In the split 1/(j+${n}) − 1/(j+${n+1}), what is the first positive denominator?`, n+1, `Use j = 1 in the first part.`, `The first denominator is ${n+1}.`],
        [`Find the final negative denominator.`, n+5, `Use j = 4 in the second part.`, `The last denominator is ${n+5}.`],
        [`Find the whole sum.`, 4/((n+1)*(n+5)), `Subtract the two surviving fractions.`, `The result is 1/${n+1} − 1/${n+5} = 4/${(n+1)*(n+5)}.`]
      ];
    }],
    [10, "Shift an arithmetico-geometric series", "When each term is an arithmetic factor times a geometric one, multiply the sum by the geometric ratio and subtract. The aligned arithmetic factors differ by a constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let S = ${n} + (${n}+1)/2 + (${n}+2)/4 + (${n}+3)/8.`,
        [`What multiplier shifts the terms to line up by their power of two?`, 0.5, `Each denominator doubles, so the geometric factor halves.`, `Use S/2.`],
        [`In S − S/2, what is the numerator above denominator 2?`, 1, `The coefficients aligned there are ${n+1} and ${n}. Subtract them.`, `The difference is 1.`],
        [`Find the final nonzero contribution at denominator 16.`, -(n+3)/16, `At denominator 16 only the shifted copy has a term.`, `It contributes −${n+3}/16.`],
        [`Find S.`, (15*n+11)/8, `Add ${n}, 1/2, 1/4 and 1/8, then subtract the leftover last term. This is S/2.`, `Doubling the difference gives ${15*n+11}/8.`]
      ];
    }],
    [2, "Choose between computing a term and computing a total", "For a target term in an AP use the term rule. For a cumulative total, use the average and count. The index may be the unknown before either computation.", variant => {
      const n = 2 + variant % 4;
      return [
        `An AP starts at ${n} and adds 2 each time. A selected final term has value ${n+18}.`,
        [`Which quantity must you find before using count times average?`, 1, `The endpoints give the average already. What else does the sum formula need?`, `Find the number of terms before taking the sum.`, ["The product of the first and last terms.","The index of the selected final term.","The ratio of the last term to the first."]],
        [`Find the number of jumps to the selected term.`, 9, `Divide the change of 18 by the step of 2.`, `There are nine jumps.`],
        [`Find the number of terms.`, 10, `Include the initial term as well as the nine moves.`, `The block has ten terms.`],
        [`Find the sum up to and including that selected term.`, 10*(n+9), `Multiply the endpoint average by ten.`, `The total is ${10*(n+9)}.`],
        [`Now stop at the earlier term ${n+12}. Find the sum to this new endpoint.`, 7*(n+6), `Recompute both the count and the average. The old sum inputs belonged to a longer block.`, `This time there are seven terms and the average is ${n+6}. Their product is ${7*(n+6)}.`]
      ];
    }],
    [4, "Choose a geometric model and track the omitted tail", "A fixed percentage of the previous amount means multiplication by a fixed factor. The next omitted term is the starting value for the tail.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model signal emits ${8*n} units on pulse 1. Each later pulse emits half the previous amount. Add pulses from the first onward.`,
        [`Which model gives the pulse amounts?`, 2, `Halving is a constant ratio, while the difference between pulses changes.`, `The emitted amounts form a GP of ratio 1/2.`, ["An arithmetic progression with constant subtraction.","A harmonic progression of reciprocals.","A geometric progression with constant ratio."]],
        [`Find the total from infinitely many pulses.`, 16*n, `Use the geometric sum only after checking the ratio is below one in magnitude.`, `The full total is ${8*n}/(1/2) = ${16*n}.`],
        [`What is the first omitted pulse amount after keeping the first three?`, n, `Pulse four is three halvings after pulse one.`, `Its amount is ${n}.`],
        [`Find the total amount in all omitted pulses after the first three.`, 2*n, `Use the omitted pulse as the first term of a new infinite GP.`, `The omitted tail totals ${2*n}.`],
        [`Find the amount from the first five pulses without adding five terms separately.`, 31*n/2, `Subtract the tail beginning at pulse six from the infinite total.`, `Pulse six is ${n}/4, so its tail totals ${n}/2. The first five total ${31*n}/2.`]
      ];
    }],
    [13, "Choose partial fractions to sum a shifted telescoping block", "Before applying a familiar sum formula, inspect how adjacent terms might cancel. A product of two consecutive shifted factors supports a difference of reciprocals.", variant => {
      const n = 2 + variant % 4;
      return [
        `Sum 2/((j+${n})(j+${n+1})) for the integers j from 2 through 6.`,
        [`Which representation exposes the cancellation?`, 1, `Subtract two nearby reciprocals and inspect their common numerator.`, `The difference of nearby reciprocals has numerator 1 on the desired denominator.`, ["Separate the denominator product into a product of two independent sums.","Write each summand as twice a difference of adjacent reciprocals.","Treat the summands as an AP."]],
        [`Find the denominator of the first surviving positive reciprocal.`, n+2, `The lower index is two, rather than one.`, `The first denominator is ${n+2}.`],
        [`Find the denominator of the last surviving negative reciprocal.`, n+7, `Use the upper index six in the second, shifted denominator.`, `The last denominator is ${n+7}.`],
        [`Find the block sum.`, 10/((n+2)*(n+7)), `Keep the coefficient 2 on both surviving reciprocals.`, `The sum is 2(1/${n+2} − 1/${n+7}) = 10/${(n+2)*(n+7)}.`],
        [`If the upper index extends to 8, find the new block sum.`, 14/((n+2)*(n+9)), `The first survivor stays fixed and only the last survivor moves.`, `The sum becomes 2(1/${n+2} − 1/${n+9}) = 14/${(n+2)*(n+9)}.`]
      ];
    }]
  ]
};
