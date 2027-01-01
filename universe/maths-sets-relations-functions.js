// Original guided problems based on ALLEN’s Sets, Relations and Functions modules.
(window.KgPhysicalCourses ||= {})['m-sets-relations-functions'] = {
  name: 'Sets, Relations & Functions',
  source: 'ALLEN · Sets, Relations and Functions',
  lessons: [
    ["1 (Sets)", "List elements from a rule", "A set counts distinct elements. A condition on an integer can be translated into a list of allowed values.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let A contain the integers from ${n} through ${n+8} that differ from ${n} by an even number.`,
        [`Find the second-smallest element of A.`, n+2, `Start at ${n} and increase by two each time.`, `The first two elements are ${n} and ${n+2}.`],
        [`Find the number of elements of A.`, 5, `The allowed offsets are 0, 2, 4, 6 and 8.`, `Those are five distinct elements.`]
      ];
    }],
    ["2 (Sets)", "Distinguish equality from equal size", "Sets are equal when they have the same elements. Repeated entries have no effect on membership. Equal counts alone do not establish equality. If in doubt, look for an element in one set that is missing from the other.", variant => {
      const n = 2 + variant % 4;
      return [
        `A lists ${n}, ${n+1} and ${n+1}. B lists ${n+1} and ${n}.`,
        [`Find the cardinality of A.`, 2, `Count distinct values only.`, `A has two distinct members.`],
        [`Enter 1 if A equals B, or 0 otherwise.`, 1, `Compare each distinct member without using the order of the list.`, `Both contain exactly ${n} and ${n+1}, so enter 1.`]
      ];
    }],
    ["2 (Sets)", "Count subsets under a membership rule", "Every freely chosen element has two possibilities in a subset, present or absent. A required element has only one possibility.", variant => {
      const n = 2 + variant % 4;
      return [
        `A set has ${n+2} distinct elements. It includes two distinguished elements a and b.`,
        [`Find the total number of subsets.`, 2**(n+2), `There are two independent choices for each element.`, `The total is 2 raised to ${n+2}, or ${2**(n+2)}.`],
        [`Find the number of subsets that contain a and exclude b.`, 2**n, `Fix the choices for a and b, then count choices for the remaining elements.`, `The remaining ${n} choices give ${2**n} subsets.`]
      ];
    }],
    ["4 (Sets)", "Count the union without counting an overlap twice", "For two finite sets, union size equals the sum of their sizes minus their intersection size. Split each set into its exclusive part and the shared part to see why one copy of the overlap must be removed.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a club, ${6*n} members choose one activity, ${5*n} choose a second, and ${2*n} choose both.`,
        [`Find how many choose at least one of the activities.`, 9*n, `Adding the activity counts includes each person in both activities twice.`, `The union size is ${6*n} + ${5*n} − ${2*n} = ${9*n}.`],
        [`Find how many choose the first activity only.`, 4*n, `Remove the intersection from the first set.`, `The first-only count is ${6*n} − ${2*n} = ${4*n}.`]
      ];
    }],
    ["5 (Sets)", "Count elements in exactly one of two sets", "Symmetric difference contains A minus B together with B minus A.", variant => {
      const n = 2 + variant % 4;
      return [
        `A has ${7*n} elements and B has ${5*n}. Exactly ${3*n} elements belong to both.`,
        [`Find the number belonging to B only.`, 2*n, `Subtract the overlap from the size of B.`, `The number is ${5*n} − ${3*n} = ${2*n}.`],
        [`Find the total number belonging to exactly one set.`, 6*n, `Add the two exclusive counts, or subtract the overlap twice from the sum of the set sizes.`, `The total is ${7*n} + ${5*n} − 2 × ${3*n} = ${6*n}.`]
      ];
    }],
    ["3 (Sets)", "Count the complement of a union", "By De Morgan’s law, the complement of A union B is the intersection of the two complements.", variant => {
      const n = 2 + variant % 4;
      return [
        `A universal set has ${20*n} elements. A union B has ${13*n} elements and A intersection B has ${4*n}.`,
        [`Find the number of elements outside both A and B.`, 7*n, `Subtract the union size from the universal set size.`, `The count is ${20*n} − ${13*n} = ${7*n}.`],
        [`Find the size of the union of the two complements.`, 16*n, `That union is the complement of A intersection B.`, `Its size is ${20*n} − ${4*n} = ${16*n}.`]
      ];
    }],
    ["5 (Sets)", "Use inclusion and exclusion for three groups", "Add the three group sizes, subtract all pairwise overlaps and add back the triple overlap. A member of all three is added three times and removed three times, so the final correction puts that member back once.", variant => {
      const n = 2 + variant % 4;
      return [
        `Three groups have sizes ${6*n}, ${5*n} and ${4*n}. Each pairwise intersection contains ${2*n}, and the triple intersection contains ${n}. Pairwise counts include members of all three.`,
        [`Find the number belonging to at least one group.`, 10*n, `Add all groups, subtract three pair counts, then restore the triple count once.`, `The union has ${15*n} − ${6*n} + ${n} = ${10*n} members.`],
        [`Find the number belonging to exactly two groups.`, 3*n, `Each pair includes the triple, so subtract it from each of the three pair counts.`, `The count is 3 × (${2*n} − ${n}) = ${3*n}.`]
      ];
    }],
    ["1 (Functions)", "Build pairs in a Cartesian product", "In A × B the first entry comes from A and the second comes from B. Each first entry can pair with every second entry.", variant => {
      const n = 2 + variant % 4;
      return [
        `A contains the first ${n} positive integers and B contains the first ${n+2}.`,
        [`Find the number of ordered pairs in A × B.`, n*(n+2), `Multiply the two independent set sizes.`, `The product has ${n} × ${n+2} = ${n*(n+2)} ordered pairs.`],
        [`Find the number of pairs of the form (a,a).`, n, `A diagonal pair exists exactly when its entry lies in both sets.`, `All ${n} members of A also lie in B, so there are ${n} diagonal pairs.`]
      ];
    }],
    ["8 (Relations)", "Count relations from the Cartesian product", "A relation from A to B is any subset of A × B, including the empty set. Count candidate pairs first when edges are optional. When every input needs exactly one output, count the available outputs per input instead.", variant => {
      const n = 2 + variant % 4;
      return [
        `Set A has ${n} elements and B has 2 elements.`,
        [`Find the number of pairs available in A × B.`, 2*n, `Multiply the two set sizes.`, `There are ${2*n} ordered pairs.`],
        [`Find how many relations can be formed from A to B.`, 2**(2*n), `Every available pair can be included or omitted independently.`, `The total is 2 raised to ${2*n}, or ${2**(2*n)}.`]
      ];
    }],
    ["8 (Relations)", "Read a relation’s domain and range", "Only first entries appearing in the relation belong to its domain. Only second entries that appear belong to its range.", variant => {
      const n = 2 + variant % 4;
      return [
        `Relation R consists exactly of the pairs (${n}, 4), (${n}, 7), (${n+1}, 4) and (${n+2}, 4).`,
        [`Find how many elements its domain contains.`, 3, `Collect the distinct first coordinates.`, `There are three distinct first entries.`],
        [`Find how many elements the domain of the inverse relation contains.`, 2, `Reversing pairs swaps domain and range.`, `The original range has 4 and 7, so the inverse domain has size 2.`]
      ];
    }],
    ["9 (Relations)", "Complete a relation to make it reflexive", "A relation on a set is reflexive exactly when every diagonal pair (a,a) is present.", variant => {
      const n = 2 + variant % 4;
      return [
        `A relation on a set of ${n+3} elements has all off-diagonal pairs, but just two diagonal pairs.`,
        [`Find how many diagonal pairs are missing.`, n+1, `Subtract the already present diagonal count from the size of the base set.`, `The missing count is ${n+3} − 2 = ${n+1}.`],
        [`Find the relation size after adding those missing pairs.`, (n+3)**2, `Every diagonal and off-diagonal entry is present now.`, `The resulting relation is the whole Cartesian square, of size ${(n+3)**2}.`]
      ];
    }],
    ["9 (Relations)", "Find the pair required by symmetry and transitivity", "Symmetry reverses an existing pair. Transitivity joins two pairs when the second entry of one is the first entry of the next.", variant => {
      const n = 2 + variant % 4;
      return [
        `A relation on the integers from 1 through ${n+4} contains (${n},${n+1}) and (${n+1},${n+3}). Assume it is symmetric and transitive.`,
        [`If (${n+1},b) is the symmetric partner of (${n},${n+1}), find b.`, n, `Reverse the first pair.`, `The partner is (${n+1},${n}), so b = ${n}.`],
        [`By transitivity, the given two pairs force (${n},c). Find c.`, n+3, `Join the given pairs through their shared middle element ${n+1}.`, `The resulting pair is (${n},${n+3}), so c = ${n+3}.`]
      ];
    }],
    ["10 (Relations)", "Compare a partial order with mutual divisibility", "Antisymmetry allows both directions only if the two elements are equal. Divisibility on positive integers is a partial order. To disprove antisymmetry, look for a two-way pair with distinct entries. Diagonal pairs are allowed and cannot supply a counterexample.", variant => {
      const n = 2 + variant % 4;
      return [
        `On the set of ${n} distinct positive integers, a relates to b exactly when a divides b.`,
        [`Enter 1 if distinct elements can relate in both directions, or 0 otherwise.`, 0, `If each positive integer divides the other, each is a positive integer multiple of the other.`, `This forces equality, so the answer is 0.`],
        [`Find how many elements can relate to themselves.`, n, `Each positive integer divides itself.`, `All ${n} elements contribute diagonal pairs.`]
      ];
    }],
    ["11 (Relations)", "Count the classes of a remainder relation", "Two integers are equivalent modulo k when their difference is divisible by k. Their classes are determined by the remainder.", variant => {
      const n = 2 + variant % 4;
      return [
        `On the integers from 0 through ${3*n-1}, relate x to y when their difference is divisible by ${n}.`,
        [`Find the number of distinct equivalence classes.`, n, `The remainders run from 0 through one less than the divisor.`, `There are ${n} distinct classes.`],
        [`Find the size of the class containing 0.`, 3, `List the multiples of ${n} that are inside the set.`, `The class contains 0, ${n} and ${2*n}, so its size is 3.`]
      ];
    }],
    ["1 (Functions)", "Give every input exactly one output", "A function defined on A has exactly one output for every element of A. Several inputs may share an output.", variant => {
      const n = 2 + variant % 4;
      return [
        `The intended inputs are ${n}, ${n+1} and ${n+2}. A table lists pairs (${n},2), (${n},3) and (${n+1},3).`,
        [`How many intended inputs currently have no output?`, 1, `Check which of the three inputs never appears first.`, `Only ${n+2} is absent.`],
        [`How many distinct edits are needed if each edit adds or deletes just one pair, to leave one output per input?`, 2, `Resolve the duplicated input and fill the missing input separately.`, `Delete one conflicting pair and add one missing pair, for two edits.`]
      ];
    }],
    ["2 (Functions)", "Distinguish range from codomain", "The codomain is the declared target set. The range is the subset actually hit by inputs. To check whether a target is hit, solve the output equation and verify at least one solution belongs to the domain.", variant => {
      const n = 2 + variant % 4;
      return [
        `The domain is the integers from −${n} through ${n} and f(x) = x². Declare the codomain as the integers from 0 through ${n*n}.`,
        [`Find the largest element of the range.`, n*n, `The square is largest at either extreme of the domain.`, `The maximum output is ${n*n}.`],
        [`Find the number of distinct outputs.`, n+1, `Squares of opposite inputs coincide. Count outputs from 0 through the square of ${n}.`, `There are ${n+1} distinct outputs.`]
      ];
    }],
    ["2 (Functions)", "Intersect square-root restrictions", "A square root in the numerator allows a zero radicand. A square root in the denominator requires its radicand to be strictly positive. Write the two inequalities separately and keep their intersection. Test endpoints in the original formula if an inequality sign is unclear.", variant => {
      const n = 2 + variant % 4;
      return [
        `For f(x) = √(x − ${n})/√(${n+5} − x), find the real domain before counting integers.`,
        [`Find the least real x in the domain.`, n, `The numerator requires x ≥ ${n}. The denominator requires x < ${n+5}.`, `The left endpoint ${n} is included.`],
        [`Find the largest integer x in the domain.`, n+4, `The last endpoint is forbidden because the denominator would be zero.`, `The greatest integer smaller than ${n+5} is ${n+4}.`]
      ];
    }],
    ["10 (Functions)", "Keep a hole after canceling a factor", "Canceling a common expression simplifies a rational formula only where the original expression was defined. If simplifying makes a previously forbidden input look legal, write the exclusion beside the new rule before using it.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = (x² − ${n*n})/(x − ${n}). At inputs different from ${n}, the fraction simplifies.`,
        [`Find the forbidden input.`, n, `The original denominator vanishes at x = ${n}.`, `That input remains excluded.`],
        [`Find f(${n+1}).`, 2*n+1, `Factor the numerator and use x + ${n} after checking the input is permitted.`, `The output is ${n+1} + ${n} = ${2*n+1}.`]
      ];
    }],
    ["4 (Functions)", "Find the minimum of a shifted square", "A square is nonnegative and hits zero at its vertex. Adding a constant shifts every output by that amount.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = (x − ${n})² − 3 on all real x.`,
        [`Find the input where the function takes its minimum.`, n, `Make the squared expression zero.`, `The minimizing input is ${n}.`],
        [`Find the minimum output.`, -3, `At that input the square vanishes.`, `The smallest output is −3.`]
      ];
    }],
    ["8 (Functions)", "Evaluate floors for negative numbers", "The floor of x is the largest integer at most x. The fractional part is x minus its floor.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let x = −${n} − 0.25.`,
        [`Find the floor of x.`, -n-1, `Go to the next smaller integer from −${n}.`, `The floor is −${n+1}.`],
        [`Find the fractional part of x.`, 0.75, `Subtract the floor, including its negative sign.`, `The difference between −${n} − 0.25 and −${n+1} is 0.75.`]
      ];
    }],
    ["1 (Functions)", "Choose the correct branch at a boundary", "A piecewise function specifies which rule owns each point, including its boundary. Plug in only after deciding the branch.", variant => {
      const n = 2 + variant % 4;
      return [
        `Define f(x) = 2x + 1 for x < ${n}, and f(x) = x − 2 for x ≥ ${n}.`,
        [`Find f(${n-1}).`, 2*n-1, `The input is one less than the boundary, so use the first rule.`, `The output is 2 × ${n-1} + 1 = ${2*n-1}.`],
        [`Find f(${n}).`, n-2, `The second branch includes equality at the boundary.`, `The output is ${n} − 2 = ${n-2}.`]
      ];
    }],
    ["10 (Functions)", "Check the domain before dividing functions", "For f/g, both f and g must be defined, and the output of g must be nonzero.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = √(x − ${n}) and g(x) = x − ${n+2}. Consider candidates ${n-1}, ${n}, ${n+2} and ${n+3}.`,
        [`Count the candidates at which both f and g are defined before checking division by zero.`, 3, `The square root requires x ≥ ${n}.`, `Only the first candidate fails that restriction, leaving three.`],
        [`Count the candidates in the domain of f/g.`, 2, `Also remove x = ${n+2}, where g is zero.`, `The remaining candidates are ${n} and ${n+3}.`]
      ];
    }],
    ["11 (Functions)", "Detect a repeated output to test injectivity", "An injective function assigns different outputs to any two different inputs. Equal outputs at two distinct inputs disprove injectivity.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider f(x) = x² on all real x. Compare x = −${n} with x = ${n}.`,
        [`Find f(−${n}).`, n*n, `The square removes the negative sign.`, `The output is ${n*n}.`],
        [`Enter 1 if these two inputs disprove injectivity or 0 otherwise.`, 1, `Their input values differ, while the squared results coincide.`, `They disprove injectivity, so enter 1.`]
      ];
    }],
    ["12 (Functions)", "Choose a codomain to test surjectivity", "A function is onto when every element of its declared codomain occurs as an output.", variant => {
      const n = 2 + variant % 4;
      return [
        `For integer inputs from 0 through ${n}, define f(x) = x + 2. First declare the codomain as the integers from 0 through ${n+2}.`,
        [`Find how many codomain values are missed.`, 2, `The smallest image is 2, and every integer from 2 through ${n+2} occurs.`, `The missed targets are 0 and 1, so two are missed.`],
        [`If the codomain is changed to the integers from 2 through ${n+2}, enter 1 for onto or 0 otherwise.`, 1, `Every target in that new set is now an output.`, `With this codomain the function is onto, code 1.`]
      ];
    }],
    ["12 (Functions)", "Count injective functions on a finite domain", "For an injective function, each new input must take an output distinct from every already used output.", variant => {
      const n = 2 + variant % 4;
      return [
        `A domain contains three distinct elements. The codomain contains ${n+3} distinct elements.`,
        [`How many choices are available for the second output once the first output is fixed?`, n+2, `Remove the one already used codomain value.`, `There are ${n+3} − 1 = ${n+2} choices.`],
        [`How many injective functions are possible in total?`, (n+3)*(n+2)*(n+1), `Multiply the available choices for the first, second and third outputs.`, `The count is ${n+3} × ${n+2} × ${n+1} = ${(n+3)*(n+2)*(n+1)}.`]
      ];
    }],
    ["14 (Functions)", "Move a point through graph transformations", "For g(x) = f(x − a) + b, graph points shift right by a and up by b.", variant => {
      const n = 2 + variant % 4;
      return [
        `The point (2,${n}) lies on the graph of f. Define g(x) = f(x − ${n}) + 3.`,
        [`Find the new x-coordinate of that point on the graph of g.`, n+2, `The input to f stays equal to 2 at the new point, so solve x − ${n} = 2.`, `The new x-coordinate is ${n+2}.`],
        [`Find the corresponding new y-coordinate.`, n+3, `Add the vertical shift to the original output.`, `The new y-coordinate is ${n+3}.`]
      ];
    }],
    ["17 (Functions)", "Read composition from the inside out", "In f(g(x)), apply g first and then apply f to the result. Reversing the order can change the value. Keep the output of the first operation in parentheses so the second operation acts on all of it.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = x + ${n} and g(x) = 2x. Compare the two compositions at x = 3.`,
        [`Find f(g(3)).`, n+6, `Double 3, then add ${n}.`, `The result is 6 + ${n} = ${n+6}.`],
        [`Find g(f(3)).`, 2*n+6, `Add ${n} to 3 before doubling.`, `The result is 2 × (${n} + 3) = ${2*n+6}.`]
      ];
    }],
    ["17 (Functions)", "Check the domain of a composition", "An input must be legal for the inner function, and that output must be legal for the outer function. Translate any outer restriction back into a condition on x by substituting the inner rule into that restriction.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let g(x) = √(x − ${n}) and f(t) = 1/(t−2). Consider f(g(x)).`,
        [`Find the lower endpoint of the domain before checking outer-function exclusions.`, n, `The inner square root needs a nonnegative radicand.`, `It requires x ≥ ${n}.`],
        [`Find the additional input to exclude because g(x) makes the outer denominator zero.`, n+4, `Set √(x − ${n}) = 2, then square.`, `This gives x − ${n} = 4, so exclude ${n+4}.`]
      ];
    }],
    ["19 (Functions)", "Find the inverse of a bijective linear rule", "An inverse recovers the input from the output. For a nonconstant linear function on the reals, undo the addition before the multiplication.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = 3x + ${n}, from the reals to the reals. An output is ${n+12}.`,
        [`After undoing the addition, find 3x.`, 12, `Subtract ${n} from the recorded output.`, `3x = ${n+12} − ${n} = 12.`],
        [`Find the inverse image of the output.`, 4, `Divide by 3 to recover the input.`, `The inverse image is 4.`]
      ];
    }],
    ["20 (Functions)", "Choose a restricted inverse branch", "A square maps two opposite inputs to the same positive value. Restricting the domain to one side makes the corresponding inverse single valued. Check the recovered x against that original restriction before trusting a square root.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = (x − ${n})² with domain x ≥ ${n} and codomain the nonnegative reals.`,
        [`Find the smallest input in the inverse function’s domain.`, 0, `The inverse domain is the original range, which starts at the vertex’s output.`, `The inverse domain begins at 0.`],
        [`Find the inverse output at value 16.`, n+4, `The original domain requires x − ${n} nonnegative, so choose the positive square root.`, `The inverse gives x = ${n} + 4 = ${n+4}.`]
      ];
    }],
    ["22 (Functions)", "Test whether opposite inputs give opposite outputs", "An odd function on a symmetric domain satisfies f(−x) = −f(x). Even functions have equal outputs at opposite inputs. First check that the domain contains −x whenever it contains x, then use the formula to check the relationship for all inputs.", variant => {
      const n = 2 + variant % 4;
      return [
        `Define f(x) = ${n}x³ + x on the reals.`,
        [`Find f(−2).`, -8*n-2, `Use (−2)³ = −8 and add the linear term.`, `The output is −${8*n} − 2 = −${8*n+2}.`],
        [`Find f(−2) + f(2).`, 0, `Both terms of the expression contain odd powers, so opposite inputs give opposite outputs.`, `Their sum is zero.`]
      ];
    }],
    ["23 (Functions)", "Check the period of a fractional part", "The fractional part is x minus its floor. Translating x by a whole number preserves the fractional part.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) be the fractional part of ${n}x. Use x = 1/(${4*n}) first.`,
        [`Find f(1/(${4*n})).`, 0.25, `The scaled input is 1/4, so its floor is zero.`, `The fractional part equals 1/4.`],
        [`Find the fundamental positive period of f.`, 1/n, `Increasing x by a period must shift ${n}x by an integer for every x. Find the smallest positive shift that does so.`, `The smallest shift makes ${n}T = 1, so T = 1/${n}.`]
      ];
    }],
    ["2 (Sets)", "Separate membership from containment", "The symbol ∈ tests whether an object is an element. The symbol ⊆ asks whether every element of a set belongs to a second set. Braces change the object being tested.", variant => {
      const n = 2 + variant % 4;
      return [
        `A = {∅, ${n}, ${n+1}}. Here ∅ is the empty set.`,
        [`Which condition decides whether {${n}} is a subset of A?`, 1, `Look inside the braces before testing membership.`, `The only element of {${n}} is ${n}, and it belongs to A.`, ["The singleton itself must be listed as an element.", "Its only element must belong to A.", "Both sets must have the same size."]],
        [`Find the number of subsets of A that include ∅ as an element.`, 4, `Fix one member as included and choose freely for the other two.`, `There are 2² = 4 choices. The empty subset itself is excluded because it contains no element.`],
        [`If ${n} must also be excluded, how many of those subsets remain?`, 2, `Keep ∅, omit the required number, and inspect the one free member.`, `Only ${n+1} can vary, so two subsets remain.`]
      ];
    }],
    ["5 (Sets)", "Recover missing Venn regions from totals", "Translate words into disjoint regions before doing arithmetic. A pairwise intersection includes the triple unless it is explicitly labelled exactly two.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a class of ${30*n}, ${6*n} are in none of A, B or C. The sum of the three individual counts is ${34*n}. The sum of the three pairwise intersections is ${12*n}.`,
        [`Which count is the union size?`, 1, `The outside region and the union partition the full class.`, `Subtract the count in none from the total class size.`, ["The sum of the individual counts.", "Class size minus the count in none.", "Class size minus the sum of the pairwise intersections."]],
        [`Find the union size.`, 24*n, `Remove the outside region.`, `The union has ${30*n} − ${6*n} = ${24*n} students.`],
        [`Find how many belong to all three.`, 2*n, `Union = sum of individual counts − sum of pairwise counts + triple count.`, `The first two sums give ${22*n}, leaving ${2*n} to restore.`],
        [`Find how many belong to exactly two groups.`, 6*n, `Each triple member appears in all three pairwise intersections.`, `Remove three copies of the triple region, leaving ${12*n} − 3 × ${2*n} = ${6*n}.`],
        [`Find how many belong to exactly one group.`, 16*n, `The union partitions into exactly one, exactly two, and all three.`, `Subtract ${6*n} and ${2*n} from ${24*n} to get ${16*n}.`]
      ];
    }],
    ["9 (Relations)", "Disprove transitivity with one broken chain", "A transitivity check looks for two allowed pairs with a common middle entry. One missing shortcut disproves the property, even if many other shortcuts work.", variant => {
      const n = 2 + variant % 4;
      return [
        `On the integers from 0 through ${3*n}, let xRy mean |x − y| ≤ ${n}. Use the points 0, ${n} and ${2*n}.`,
        [`Which property follows because swapping the entries leaves the absolute difference unchanged?`, 0, `Swapping the two entries reverses a pair.`, `The same distance permits both directions, giving symmetry.`, ["Symmetry", "Transitivity", "Antisymmetry"]],
        [`What is the distance from 0 to ${2*n}?`, 2*n, `The two short jumps go in the same direction.`, `The shortcut distance is ${2*n}, which exceeds ${n}.`],
        [`What is the smallest integer distance limit that allows this shortcut too?`, 2*n, `Equality is allowed by the rule.`, `The shortcut enters at a limit of ${2*n}. This repairs the displayed chain only.`]
      ];
    }],
    ["11 (Relations)", "Count ordered pairs inside equivalence classes", "An equivalence relation pairs elements exactly within the same class. A class with k elements contributes k² ordered pairs, including every diagonal pair.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use the integers 0 through ${3*n+1}. Let xRy mean that x and y have the same remainder modulo ${n}.`,
        [`Which test puts two integers in the same class?`, 2, `Equal remainders mean the difference is a whole multiple of the modulus.`, `The difference must be divisible by ${n}.`, ["Both integers must be divisible by the modulus.", "Their sum must be divisible by the modulus.", "Their difference must be divisible by the modulus."]],
        [`Find the size of the class with remainder 1.`, 4, `The first ${3*n} integers form three full cycles, then two extra integers occur.`, `The extra pair ${3*n}, ${3*n+1} contributes to classes 0 and 1, so class 1 has four members.`],
        [`Find how many classes have size 3.`, n-2, `Only remainder 0 and remainder 1 have an extra member.`, `The other ${n-2} classes each contain three members.`],
        [`How many ordered pairs come from the class with remainder 1?`, 16, `Each first entry can be paired with any of the four second entries in the class.`, `This class contributes 4² = 16 ordered pairs.`],
        [`Find the total number of pairs in R.`, 9*n+14, `Sum the squared class sizes. Cross-class pairs do not belong to R.`, `The total is 2 × 16 + ${n-2} × 9 = ${9*n+14}.`]
      ];
    }],
    ["17 (Functions)", "Track inner range through a composition", "Follow the attainable outputs through each function. Turning points and excluded endpoints matter because the next function receives that restricted set.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let g(x) = (x − ${n})² for ${n-1} ≤ x ≤ ${n+2}. Let f(t) = ${n+5} − t.`,
        [`Which facts locate the extremes of g on this interval?`, 0, `The minimum may occur inside because the interval crosses the vertex.`, `Check the vertex for the minimum and the farther endpoint for the maximum.`, ["The vertex and both interval endpoints.", "The two interval endpoints alone.", "The codomain of f alone."]],
        [`Find the greatest output of g.`, 4, `Compare distances 1 and 2 from the vertex.`, `The larger squared distance is 2² = 4.`],
        [`Find the smallest output of f(g(x)).`, n+1, `The decreasing outer function sends the greatest attainable inner output to the minimum.`, `The value is ${n+5} − 4 = ${n+1}.`],
        [`If the right endpoint is extended to ${n+3}, find the new minimum of f(g(x)).`, n-4, `The farther endpoint changes, so recompute the largest square first.`, `The new greatest inner output is 9 and the minimum is ${n+5} − 9 = ${n-4}.`]
      ];
    }],
    ["19 (Functions)", "Find a rational inverse and verify both excluded values", "Solving for an input gives an inverse candidate. The original domain excludes denominator zeros. The original range excludes outputs whose equations have no solution.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let f(x) = (2x + ${n})/(x − ${n}) on its natural real domain. Use its range as the codomain.`,
        [`Find the excluded original input.`, n, `Set the original denominator to zero.`, `The excluded input is ${n}.`],
        [`Which output is impossible?`, 2, `In y(x − ${n}) = 2x + ${n}, find the y that cancels the x terms and leaves a contradiction.`, `At y = 2 the equation would imply −${2*n} = ${n}. The codomain excludes 2.`],
        [`Find the inverse output at y = 3.`, 4*n, `Collect the x terms to obtain (y − 2)x = ${n}(y + 1).`, `The recovered input at 3 is ${n}(3 + 1)/(3 − 2) = ${4*n}.`],
        [`Find the inverse output at y = 5.`, 2*n, `Redo the division using y = 5, then check the recovered value is legal.`, `The inverse gives ${n}(5 + 1)/(5 − 2) = ${2*n}. Substitution returns 5.`]
      ];
    }],
    ["20 (Functions)", "Build an inverse after composing with a restricted square", "Read composition forward and inversion backward. Mark where the square is one-to-one and carry the outer function’s range into the inverse domain before solving.", variant => {
      const n = 2 + variant % 4;
      return [
        `Set g(x) = (x − ${n})² with x ≤ ${n}, and define h(x) = f(g(x)) where f(t) = 2t + 3. Give h its actual range as codomain.`,
        [`Which order reverses the composition?`, 1, `The outer operation ran last, so undo it first.`, `Undo the doubling and addition, then undo the square on the allowed branch.`, ["Undo the square, then the outer linear rule.", "Undo the outer linear rule, then the restricted square.", "Use the reciprocal of the original output."]],
        [`Find the least input of the inverse.`, 3, `The least output of g is 0 at the vertex. The outer rule is increasing.`, `The range of h starts at f(0) = 3, so the inverse begins at 3 too.`],
        [`For inverse input 21, find the recovered inner output t.`, 9, `Solve 2t + 3 = 21.`, `Subtract 3 and divide by 2 to obtain 9.`],
        [`Find the original x that gives h(x) = 21.`, n-3, `The original branch requires x − ${n} ≤ 0. Choose the root with that sign.`, `Use x − ${n} = −3, giving x = ${n-3}. The other root would leave the domain.`],
        [`Find the inverse output at input 35.`, n-4, `Recover t from 35, take the allowed square-root branch, and check by composing forward.`, `The inner output is 16, so x = ${n} − 4 = ${n-4}. The forward rule returns 2 × 16 + 3 = 35.`]
      ];
    }]
  ]
};
