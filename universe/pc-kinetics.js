// Original practice based on the visually checked Chemical Kinetics theory module.
(window.KgPhysicalCourses ||= {})['c-chemical-kinetics'] = {
  name: 'Chemical Kinetics',
  source: 'ALLEN · Chemical Kinetics',
  lessons: [
    [1, "Average disappearance rate", "The loss in concentration per second is positive when A is disappearing.", variant => {
      const n = 2 + variant % 4;
      return [
        `A falls from ${4*n} to ${n} mmol/L in 3 seconds.`,
        ["Concentration lost in mmol/L?", 3*n, "Subtract final from initial.", "The difference gives the total loss."],
        ["Average disappearance rate in mmol/L/s?", n, "Divide the loss by 3 seconds.", "Divide the concentration loss by elapsed time."]
      ];
    }],
    [2, "Read a tangent", "Instantaneous rate uses the slope of a tangent to the concentration curve.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a chosen instant the tangent to [A] drops ${2*n} mmol/L over 2 s.`,
        ["Tangent slope in mmol/L/s?", -n, "A downward slope is negative.", "Change in concentration is negative."],
        ["Positive disappearance rate at that instant?", n, "Reverse the slope's sign.", "Disappearance is the negative of the slope."]
      ];
    }],
    [4, "Normalise the reactant rate", "Divide each species rate by its coefficient to compare reaction progress.", variant => {
      const n = 2 + variant % 4;
      return [
        `For 2A → B, A disappears at ${2*n} mmol/L/s.`,
        ["Coefficient of A?", 2, "Read the number in the balanced equation.", "Two A disappear per reaction event."],
        ["Reaction rate in mmol/L/s?", n, "Divide by the coefficient.", "Two units of A consumed correspond to one unit of reaction progress."]
      ];
    }],
    [4, "Predict product formation", "The formation rate equals reaction rate times the product coefficient.", variant => {
      const n = 2 + variant % 4;
      return [
        `For 2A → 3B, A disappears at ${2*n} mmol/L/s.`,
        ["Reaction rate in mmol/L/s?", n, "Divide the loss by 2.", "Normalise A's disappearance rate."],
        ["B formation rate in mmol/L/s?", 3*n, "Three B form per event.", "Multiply by the coefficient of B."]
      ];
    }],
    [5, "Apply a first-power law", "A first-power dependence means the rate scales directly with that concentration at fixed k.", variant => {
      const n = 2 + variant % 4;
      return [
        `For r = k[A], k = 0.5 s⁻¹ and [A] = ${2*n} mmol/L.`,
        ["If [A] doubles, what is the rate multiplier?", 2, "The exponent of A is one.", "Doubling A doubles r."],
        ["Find the original rate in mmol/L/s.", n, "Multiply concentration by k.", "Multiplying by 0.5 gives half the numerical concentration."]
      ];
    }],
    [5, "Apply a squared law", "With r = k[A]², square the concentration before multiplying.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take [A] = ${n} mmol/L and k = 2 L/(mmol·s).`,
        ["Find [A]² in (mmol/L)².", n*n, "Multiply [A] by itself.", "The concentration factor is its square."],
        ["Find r in mmol/L/s.", 2*n*n, "Multiply the square by 2.", "One inverse concentration cancels in the units."]
      ];
    }],
    [6, "Add reaction orders", "Overall order is the sum of the measured concentration powers.", variant => {
      const n = 2 + variant % 4;
      return [
        `The measured law is r = k[A]^${n}[B]².`,
        ["What is the partial order in B?", 2, "Read B's exponent.", "Only B's exponent matters for partial order in B."],
        ["What is the overall order?", n+2, "Add both powers.", "The overall order counts the total concentration power."]
      ];
    }],
    [6, "Units of the rate constant", "Divide concentration per time by concentration to the overall order.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rate law has overall order ${n}. Concentration is in M and time is in seconds.`,
        ["What power of seconds appears in k's units?", -1, "Concentrations bring no time units.", "Rate contains s⁻¹."],
        ["What power of M appears in k's units?", 1-n, "Subtract the order from the power of M in the rate.", "k has units M to the power 1 minus the order, per second."]
      ];
    }],
    [8, "Infer order from initial rates", "Hold everything else fixed and observe how rate responds to concentration.", variant => {
      const n = 2 + variant % 4;
      return [
        `Doubling A makes the measured rate change from ${n} to ${4*n} mmol/L/s.`,
        ["Rate multiplier?", 4, "Divide final rate by initial rate.", "The rate is quadrupled."],
        ["What order in A gives this result?", 2, "Find the power of 2 that gives 4.", "A squared dependence explains the measured multiplier."]
      ];
    }],
    [7, "Fractional order", "One-half order takes the square root of a concentration ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `A is multiplied by ${n*n} and the law is r = k[A]^(1/2). Initially r = 3 mmol/L/s.`,
        ["Find the rate multiplier.", n, "Take the square root.", "The square root gives the rate multiplier."],
        ["Find the new rate in mmol/L/s.", 3*n, "Multiply 3 by that factor.", "Scale the original rate accordingly."]
      ];
    }],
    [8, "Isolate one reactant", "When A and B both affect rate, one experiment changing only A reveals A's exponent.", variant => {
      const n = 2 + variant % 4;
      return [
        `Changing only A from 1 to 3 mmol/L changes rate from ${n} to ${9*n} mmol/L/s.`,
        ["Find the rate multiplier.", 9, "Divide by the original rate.", "The rate rises ninefold."],
        ["Find the partial order in A.", 2, "Three squared is nine.", "The measured dependence is quadratic in A."]
      ];
    }],
    [7, "Molecularity of a step", "Molecularity counts reactant particles in one elementary event.", variant => {
      const n = 2 + variant % 4;
      return [
        `A proposed elementary step is 2A + B → C. In a particular interval ${n} events occur.`,
        ["What is the molecularity of the step?", 3, "Count both A particles and B.", "One event involves three reactant particles."],
        ["How many A particles are used in those events?", 2*n, "Two A participate per event.", "Multiply the event count by two."]
      ];
    }],
    [9, "Zero-order loss", "Zero order uses a constant amount per volume per second until reactant is exhausted.", variant => {
      const n = 2 + variant % 4;
      return [
        `A starts at ${5*n} mmol/L and is used at a constant ${n} mmol/L/s for 3 s.`,
        ["How much A disappears in mmol/L?", 3*n, "Multiply the fixed rate by time.", "Loss grows linearly with time."],
        ["How much A remains in mmol/L?", 2*n, "Subtract the loss from the start.", "The amount falls by three of the original five equal shares."]
      ];
    }],
    [9, "Zero-order half-life", "Half-life is the time to use up half the starting concentration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A zero-order reactant starts at ${6*n} mmol/L and disappears at ${n} mmol/L/s.`,
        ["How much A must disappear to reach half in mmol/L?", 3*n, "Halve the starting concentration.", "The amount lost equals the amount left at half-life."],
        ["What is the half-life in seconds?", 3, "Divide half the starting concentration by the rate.", "Three seconds removes three equal rate shares."]
      ];
    }],
    [10, "First-order exponential decay", "First order removes a constant fraction per unit time. The integrated form is [A] = [A]₀e⁻ᵏᵗ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A starts at ${n} mmol/L, with k = 0.2 s⁻¹. Look after 5 s.`,
        ["Find kt.", 1, "Multiply 0.2 by 5.", "The exponent magnitude is one."],
        ["Find [A] in mmol/L. Round to three significant figures.", n/Math.E, "Divide the starting amount by e.", "After kt = 1 the remaining fraction is 1/e."]
      ];
    }],
    [11, "Recover a first-order k", "The integrated law gives k = ln([A]₀/[A])/t.", variant => {
      const n = 2 + variant % 4;
      return [
        `The concentration falls from ${2*n} to ${n} mmol/L in 5 s. Use ln 2 ≈ 0.693.`,
        ["Find the starting-to-final ratio.", 2, "Use initial over final.", "The initial concentration is double the final concentration."],
        ["Find k in s⁻¹.", 0.1386, "Divide 0.693 by 5.", "The log is dimensionless so k has inverse time units."]
      ];
    }],
    [11, "First-order half-life", "A first-order half-life is ln 2 divided by k.", variant => {
      const n = 2 + variant % 4;
      return [
        `A first-order reactant has k = ${0.693/n} s⁻¹. Use ln 2 ≈ 0.693.`,
        ["Find its half-life in seconds.", n, "Divide 0.693 by k.", "This time reduces the starting amount by half."],
        ["How many seconds are needed to reach one quarter?", 2*n, "Halve twice.", "One quarter remains after two half-lives."]
      ];
    }],
    [12, "Repeated half-lives", "Halve the remaining amount at each step.", variant => {
      const n = 2 + variant % 4;
      return [
        `First-order A starts at ${8*n} mmol/L and goes through three half-lives.`,
        ["What fraction remains after two half-lives?", 0.25, "Halve one half.", "Two halvings leave a quarter."],
        ["How much remains after all three, in mmol/L?", n, "Halve the quarter and multiply by the start.", "One eighth of the starting concentration remains."]
      ];
    }],
    [11, "Read a log plot", "For first order, ln[A] versus time is a straight line of slope −k.", variant => {
      const n = 2 + variant % 4;
      return [
        `The line falls ${n} log units over 10 seconds.`,
        ["Find the signed slope per second.", -n/10, "A drop means the change is negative.", "Divide the negative drop by the time."],
        ["Find k in s⁻¹.", n/10, "Opposite sign to the plotted slope.", "k is the positive magnitude of the slope."]
      ];
    }],
    [13, "Time to 90 percent completion", "When 90 percent has reacted, 10 percent remains. Put the remaining concentration in the denominator.", variant => {
      const n = 2 + variant % 4;
      return [
        `First-order A starts at ${10*n} mmol/L. Use k = 0.1 s⁻¹ and ln 10 ≈ 2.303.`,
        ["Find the concentration remaining at 90% completion in mmol/L.", n, "Keep one tenth of the initial concentration.", "Ten percent remains."],
        ["Find the required time in seconds.", 23.03, "Use ln(10)/k.", "The time is 2.303 divided by 0.1."]
      ];
    }],
    [15, "Second-order reciprocal plot", "For disappearance described by −d[A]/dt = k[A]², 1/[A] = 1/[A]₀ + kt.", variant => {
      const n = 2 + variant % 4;
      return [
        `Starting reciprocal concentration is ${n} L/mmol and k = 2 L/(mmol·s). Wait 3 s.`,
        ["By how much does 1/[A] rise in L/mmol?", 6, "Use the slope multiplied by time.", "The reciprocal increases by 2 times 3."],
        ["Find the final concentration in mmol/L.", 1/(n+6), "Add the reciprocal change, then invert.", "The final concentration is the reciprocal of the sum."]
      ];
    }],
    [16, "Second-order half-life", "For −d[A]/dt = k[A]², half-life is 1/(k[A]₀).", variant => {
      const n = 2 + variant % 4;
      return [
        `Take k = 2 L/(mmol·s) and [A]₀ = ${n} mmol/L.`,
        ["Find k[A]₀ in s⁻¹.", 2*n, "Multiply the two givens.", "Concentration units cancel."],
        ["Find the half-life in seconds.", 1/(2*n), "Take the reciprocal.", "This half-life shrinks as starting concentration increases."]
      ];
    }],
    [15, "Pseudo-first-order approximation", "When B is in large excess, k[B] is nearly constant in r = k[A][B].", variant => {
      const n = 2 + variant % 4;
      return [
        `Take k = 2 L/(mmol·s), [B] ≈ ${100*n} mmol/L throughout, and [A] = 0.5 mmol/L.`,
        ["Find the observed first-order constant in s⁻¹.", 200*n, "Absorb the nearly fixed B into k.", "The observed constant is 2 times B's concentration."],
        ["Find the instantaneous rate in mmol/L/s.", 100*n, "Multiply by A's present concentration.", "Half the observed constant gives the numerical rate."]
      ];
    }],
    [19, "Diagnose order by half-life", "For a single-reactant second-order law, doubling the start halves the half-life.", variant => {
      const n = 2 + variant % 4;
      return [
        `At starting concentration ${n} mmol/L the half-life is 12 s. Assume second-order disappearance.`,
        ["Find the product of starting concentration and half-life in (mmol/L)·s.", 12*n, "Multiply the starting values.", "Their product is 1/k."],
        ["Find the half-life in seconds if the starting concentration triples.", 4, "The product must stay constant.", "The half-life becomes one third of its earlier value."]
      ];
    }],
    [17, "Read an energy diagram", "Activation energy is the climb from the reactant or product energy to the transition state.", variant => {
      const n = 2 + variant % 4;
      return [
        `A diagram has reactants at ${10*n} kJ/mol, products at ${10*n+10} kJ/mol and peak at ${10*n+30} kJ/mol.`,
        ["Find the forward activation energy in kJ/mol.", 30, "Subtract the reactant level from the peak.", "The forward climb is 30 kJ/mol."],
        ["Find the reverse activation energy in kJ/mol.", 20, "Start from the products this time.", "The reverse climb is smaller by the reaction energy change."]
      ];
    }],
    [17, "Compare a catalysed path", "Changing the pathway changes the barrier. Reactant and product energies stay fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A catalyst lowers an activation barrier from ${10*n+20} to ${10*n} kJ/mol. Products are 8 kJ/mol below reactants.`,
        ["By how much does the barrier fall in kJ/mol?", 20, "Subtract the new barrier from the old barrier.", "The climb becomes 20 kJ/mol smaller."],
        ["What is the signed reaction energy change after catalysis in kJ/mol?", -8, "Final level minus initial level.", "The product level stays 8 kJ/mol lower."]
      ];
    }],
    [20, "Use the Arrhenius factor", "The equation ln(k/A) = −Ea/(RT) tells you how far the rate constant lies below the prefactor.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take Ea = ${5*n} kJ/mol and RT = 5 kJ/mol.`,
        ["Find Ea/(RT).", n, "Use matching energy units.", "Divide the activation energy by RT."],
        ["Find ln(k/A).", -n, "Put in the minus sign.", "The Arrhenius factor e to this power is less than one."]
      ];
    }],
    [19, "Read an Arrhenius plot", "A plot of ln k against 1/T has slope −Ea/R.", variant => {
      const n = 2 + variant % 4;
      return [
        `A straight line has slope −${1000*n} K. Take R = 8.314 J/(mol·K).`,
        ["Find Ea in joules per mole.", 8314*n, "Multiply the magnitude of the slope by R.", "Kelvin cancels, leaving joules per mole."],
        ["Convert Ea to kJ/mol.", 8.314*n, "Divide by 1000.", "The same energy has a smaller number in kJ/mol."]
      ];
    }],
    [25, "Parallel reaction channels", "For two competing first-order exits, add their rate constants and use their ratio to share products.", variant => {
      const n = 2 + variant % 4;
      return [
        `A forms B with k₁ = ${n} s⁻¹ and C with k₂ = ${3*n} s⁻¹.`,
        ["Find the total disappearance constant of A in s⁻¹.", 4*n, "Both channels consume A.", "Add the two rate constants."],
        ["What percentage of products formed comes from the B channel?", 25, "Divide its constant by the sum, then multiply by 100.", "B accounts for one of four equal shares."]
      ];
    }],
    [28, "Steady-state intermediate", "If an intermediate is nearly constant, its production and removal rates approximately balance.", variant => {
      const n = 2 + variant % 4;
      return [
        `An intermediate I forms at ${4*n} mmol/L/s and is consumed at rate k[I] with k = 4 s⁻¹.`,
        ["What removal rate in mmol/L/s balances production?", 4*n, "A nearly flat concentration means near zero net change.", "Match the input with an equal output."],
        ["Find the steady-state [I] in mmol/L.", n, "Divide removal rate by k.", "The predicted concentration supplies the required removal rate."]
      ];
    }],
  ]
};
