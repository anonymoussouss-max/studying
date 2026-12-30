// Original guided practice based on the ALLEN Chemical Equilibrium theory module.
(window.KgPhysicalCourses ||= {})['c-chemical-equilibrium'] = {
  name: 'Chemical Equilibrium',
  source: 'ALLEN · Chemical Equilibrium',
  lessons: [
    [5, "Forward and reverse rates", "At equilibrium both reactions continue at equal rates.", variant => {
      const a = 2 + variant % 5;
      return [
        `An equilibrium has a forward rate of ${a} mmol/L/s.`,
        ["Find the reverse rate in the same units.", a, "What balances the forward reaction?", "The reverse rate equals the forward rate."],
        ["Find the net rate of the forward process.", 0, "Subtract the two rates.", "Equal rates cancel."]
      ];
    }],
    [8, "Partial pressure", "A gas contributes its mole fraction times total pressure.", variant => {
      const a = 2 + variant % 5;
      return [
        `A mixture contains ${a} mol A and ${a} mol B at ${2*a} atm.`,
        ["Find the mole fraction of A.", 0.5, "Divide its amount by the total.", "Half the gas molecules belong to A."],
        ["Find the partial pressure of A in atm.", a, "Multiply by the total pressure.", "Half the pressure comes from A."]
      ];
    }],
    [8, "Find the missing pressure", "The total is the sum of partial pressures.", variant => {
      const a = 2 + variant % 5;
      return [
        `Total pressure is ${3*a} atm. Gas A accounts for ${a} atm.`,
        ["Find B’s partial pressure in atm.", 2*a, "Subtract A’s contribution.", "B contributes the remaining pressure."],
        ["Find B’s mole fraction.", 2/3, "Divide B’s share by the total.", "Two of three equal pressure shares belong to B."]
      ];
    }],
    [7, "Write Kc for a one-to-one reaction", "At equilibrium divide product concentration by reactant concentration for A ⇌ B.", variant => {
      const a = 2 + variant % 5;
      return [
        `At equilibrium [A] = ${a} M and [B] = ${2*a} M.`,
        ["What is the product term?", 2*a, "B is the product.", "The numerator is [B]."],
        ["Find Kc.", 2, "Divide the product term by [A].", "The product concentration is twice the reactant concentration."]
      ];
    }],
    [7, "Use the coefficient as an exponent", "Each species is raised to its balanced coefficient.", variant => {
      const a = 2 + variant % 5;
      return [
        `For 2A ⇌ B, [A] = ${a} M and [B] = ${2*a*a} M at equilibrium.`,
        ["Find the denominator of Kc.", a*a, "Square [A].", "The coefficient 2 becomes an exponent."],
        ["Find Kc.", 2, "Divide [B] by [A]².", "The numerator is twice [A]²."]
      ];
    }],
    [7, "Multiply the product terms", "For A ⇌ B + C, the product term is [B][C].", variant => {
      const a = 2 + variant % 5;
      return [
        `At equilibrium [A] = ${a} M, [B] = 2 M and [C] = ${3*a} M.`,
        ["Find the product term.", 6*a, "Multiply both product concentrations.", "Both molecules appear in the numerator."],
        ["Find Kc.", 6, "Divide that product by [A].", "The factor from [A] cancels."]
      ];
    }],
    [7, "Ammonia equilibrium", "Divide [NH₃]² by [N₂][H₂]³ for N₂ + 3H₂ ⇌ 2NH₃.", variant => {
      const a = 2 + variant % 5;
      return [
        `At equilibrium [NH₃] = ${2*a} M, [N₂] = ${a*a} M and [H₂] = 2 M.`,
        ["Find the denominator.", 8*a*a, "Cube 2 first.", "[N₂] is multiplied by 2³."],
        ["Find Kc.", 0.5, "Square ammonia concentration before dividing.", "The numerator is four times a² and the denominator eight times a²."]
      ];
    }],
    [12, "Work backward from Kc", "The definition of Kc can give an unknown equilibrium concentration.", variant => {
      const a = 2 + variant % 5;
      return [
        `For A ⇌ B, Kc = ${a} and [A] = 0.5 M.`,
        ["What is [B]/[A] at equilibrium?", a, "The quotient already equals Kc.", "Use the given Kc."],
        ["Find [B] in M.", a/2, "Multiply both sides by [A].", "The product concentration is Kc times 0.5 M."]
      ];
    }],
    [17, "Pure solids and gases", "A pure solid’s activity is one. Its amount stays outside the expression while the phase is present.", variant => {
      const a = 2 + variant % 5;
      return [
        `CaCO₃(s) ⇌ CaO(s) + CO₂(g). Both solids remain and PCO₂ = ${a} bar. Use 1 bar as standard pressure.`,
        ["How many species appear explicitly in Kp?", 1, "Exclude both pure solids.", "Only CO₂ remains."],
        ["Find Kp.", a, "Divide PCO₂ by standard pressure.", "The CO₂ pressure divided by 1 bar supplies Kp."]
      ];
    }],
    [17, "Two gases over a solid", "The expression for NH₄HS(s) ⇌ NH₃(g) + H₂S(g) contains both gas pressures.", variant => {
      const a = 2 + variant % 5;
      return [
        `The only gases result from solid decomposition, and total pressure is ${2*a} bar. Use 1 bar as standard pressure.`,
        ["Find either partial pressure in bar.", a, "The two gases form in a one-to-one ratio.", "Each contributes half the pressure."],
        ["Find Kp.", a*a, "Multiply the two reduced pressures.", "The product is the square of one reduced pressure."]
      ];
    }],
    [15, "Reverse a reaction", "Reversing swaps the numerator and denominator.", variant => {
      const a = 2 + variant % 5;
      return [
        `A ⇌ B has K = ${a}.`,
        ["What is the forward ratio [B]/[A]?", a, "Use the equilibrium constant as given.", "The forward ratio is K."],
        ["Find the reverse K.", 1/a, "Take the reciprocal.", "Reversing makes the equilibrium constant 1/K."]
      ];
    }],
    [15, "Double the balanced equation", "Multiplying all coefficients by two doubles every exponent.", variant => {
      const a = 2 + variant % 5;
      return [
        `A ⇌ B has K = ${a}. Write 2A ⇌ 2B.`,
        ["By what factor did the exponent of [B] change?", 2, "Compare its two coefficients.", "The product exponent doubles."],
        ["Find K for the doubled reaction.", a*a, "Square the old constant.", "Both sides of the old ratio are squared."]
      ];
    }],
    [20, "Add reaction steps", "Adding reactions multiplies their equilibrium constants.", variant => {
      const a = 2 + variant % 5;
      return [
        `A ⇌ B has K₁ = ${a}. B ⇌ C has K₂ = 3.`,
        ["Which intermediate cancels? Enter its coefficient before cancellation.", 1, "B occurs once on each side.", "One B cancels from each side."],
        ["Find K for A ⇌ C.", 3*a, "Multiply the two constants.", "Their intermediate concentration divides out."]
      ];
    }],
    [9, "Count gaseous mole changes", "Δn is gas product coefficients minus gas reactant coefficients.", variant => {
      const a = 2 + variant % 5;
      return [
        `For the formal gas reaction A + ${a} B ⇌ ${a} C, count only the stoichiometric coefficients.`,
        ["Total gaseous reactant coefficients?", a+1, "Include A’s implied one.", "Add the two reactant coefficients."],
        ["Find Δn.", -1, "Subtract the reactant total from the product total.", "The gas product count is smaller by one."]
      ];
    }],
    [9, "Convert Kc to Kp", "In the module’s concentration and pressure convention, Kp = Kc(RT)^Δn.", variant => {
      const a = 2 + variant % 5;
      return [
        `For ideal-gas A ⇌ 2B, Kc = ${a} and numerical RT = 20 in matching units.`,
        ["Find Δn.", 1, "Products have two gas molecules per reaction event.", "Subtract one gas reactant coefficient from two."],
        ["Find the numerical Kp.", 20*a, "Multiply by RT once.", "Kp is twenty times Kc."]
      ];
    }],
    [9, "Convert with negative Δn", "A negative exponent means divide by the corresponding power of RT.", variant => {
      const a = 2 + variant % 5;
      return [
        `For ideal-gas 2A ⇌ B, numerical Kc = ${20*a} and RT = 20 in matching units.`,
        ["Find Δn.", -1, "One gas product minus two gas reactants.", "The exponent is negative one."],
        ["Find the numerical Kp.", a, "Apply RT⁻¹.", "Divide Kc by 20."]
      ];
    }],
    [23, "Compare Q and K", "Calculate Q using current concentrations. Q below K indicates net forward progress.", variant => {
      const a = 2 + variant % 5;
      return [
        `For A ⇌ B, K = 4. Right now [A] = ${a} M and [B] = ${2*a} M.`,
        ["Find Q.", 2, "Use the current [B]/[A].", "The current product-to-reactant ratio is 2."],
        ["Find K/Q.", 2, "Compare the two numbers by division.", "K/Q exceeds one. More B forms."]
      ];
    }],
    [23, "Too much product", "When Q exceeds K the net reaction goes in reverse.", variant => {
      const a = 2 + variant % 5;
      return [
        `For A ⇌ B, K = 1. Right now [A] = 1 M and [B] = ${a} M.`,
        ["Find Q.", a, "Divide B’s concentration by A’s.", "Q equals [B] here."],
        ["Find Q − K.", a-1, "Subtract one from Q.", "The positive difference signals a shift toward A."]
      ];
    }],
    [18, "Remove product", "Removing product reduces the numerator of Q at first. The reaction then makes more product to restore equilibrium.", variant => {
      const a = 2 + variant % 5;
      return [
        `A ⇌ B is at equilibrium with K = ${a}. Quickly remove half of B at fixed volume and temperature.`,
        ["What fraction of the old product term remains?", 0.5, "The coefficient of B is one.", "Half the numerator survives."],
        ["Find Q immediately after removal.", a/2, "Multiply old Q by one half.", "Q falls below K and B begins to recover."]
      ];
    }],
    [19, "Compress a gas reaction", "Compression increases each gas concentration. Compare how many such factors occur above and below the fraction bar.", variant => {
      const a = 2 + variant % 5;
      return [
        `For ideal-gas 2A ⇌ B at equilibrium Kc = ${a}, halve vessel volume at constant temperature.`,
        ["By what factor does [A]² change instantly?", 4, "[A] doubles, then is squared.", "The denominator becomes four times its original value."],
        ["Find Qc just after compression.", a/2, "B doubles while its denominator quadruples.", "The quotient halves, driving net formation of B."]
      ];
    }],
    [20, "Add an inert gas at constant volume", "At fixed T and V, a nonreacting gas does not change any reacting gas partial pressure.", variant => {
      const a = 2 + variant % 5;
      return [
        `A ⇌ B is at equilibrium with Kp = ${a}. Add an inert gas without changing T or V.`,
        ["What is the ratio of reacting gas partial pressure after to before addition?", 1, "Use Pᵢ = nᵢRT/V.", "All quantities in the reacting gas’s expression stay fixed."],
        ["Find Qp immediately afterward.", a, "Neither entry in the quotient changes.", "Qp still equals Kp."]
      ];
    }],
    [20, "Add inert gas at constant pressure", "At fixed total pressure, inert gas causes expansion. A reacting gas partial pressure falls when its mole fraction falls.", variant => {
      const a = 2 + variant % 5;
      return [
        `For ideal-gas A ⇌ 2B with Kp = ${2*a}, add enough inert gas to double volume at fixed T and total pressure.`,
        ["By what factor does the product term change immediately?", 0.25, "Each partial pressure halves.", "The single product pressure is squared."],
        ["Find Qp immediately after expansion.", a, "Divide the quartered numerator by the halved denominator.", "Qp halves. The shift favours more gas molecules."]
      ];
    }],
    [16, "Heat an endothermic reaction", "Raising temperature increases K for a forward endothermic reaction. Right after heating, the concentrations in a rigid vessel are still the old values.", variant => {
      const a = 2 + variant % 5;
      return [
        `A ⇌ B has Kc = ${a} before heating. After heating, Kc is ${2*a}. The vessel is rigid.`,
        ["Find Qc immediately after heating.", a, "Use the old concentrations.", "The concentration quotient cannot jump through reaction instantaneously."],
        ["Find the new Kc/Qc.", 2, "Use the new Kc over old Qc.", "The ratio is two and B begins to form."]
      ];
    }],
    [21, "Free energy and Q", "ΔG = RT ln(Q/K) for the reaction. The sign tells you the net direction at that composition.", variant => {
      const a = 2 + variant % 5;
      return [
        `Take RT = ${a} kJ/mol and Q/K = e⁻².`,
        ["Find ln(Q/K).", -2, "Natural log undoes e to a power.", "The exponent is −2."],
        ["Find ΔG in kJ/mol.", -2*a, "Multiply by positive RT and keep the sign.", "Negative ΔG favours net forward reaction."]
      ];
    }],
    [21, "Free energy at equilibrium", "Standard ΔG° = −RT ln K. At equilibrium actual ΔG is zero.", variant => {
      const a = 2 + variant % 5;
      return [
        `Let RT = ${a} kJ/mol and K = e³.`,
        ["Find ΔG° in kJ/mol.", -3*a, "Multiply the log by −RT.", "The standard change is negative."],
        ["Find ΔG in kJ/mol at equilibrium.", 0, "Here Q equals K.", "The RT ln Q correction cancels ΔG°."]
      ];
    }],
    [12, "Build a change table", "Initial, change, equilibrium. Use the balanced coefficients to fill in the change row.", variant => {
      const a = 2 + variant % 5;
      return [
        `Begin with ${a} mol PCl₅ in a closed flask and no products. At equilibrium ${a/2} mol PCl₅ has decomposed to PCl₃ + Cl₂.`,
        ["Find the amount of Cl₂ produced in mol.", a/2, "Use a one-to-one ratio.", "Each decomposed PCl₅ produces one Cl₂."],
        ["Find the total gas amount at equilibrium in mol.", 1.5*a, "Add remaining reactant and both products.", "Each decomposed molecule adds one to the total molecule count."]
      ];
    }],
    [23, "Find fraction dissociated", "The dissociation fraction is the amount of original molecules that reacted divided by their starting amount.", variant => {
      const a = 2 + variant % 5;
      return [
        `Start with ${4*a} mol A and no B. Reaction A ⇌ 2B produces ${2*a} mol B.`,
        ["How many moles of A dissociated?", a, "Two B form per A.", "Halve the product amount."],
        ["What percentage of the starting A dissociated?", 25, "Compare original and decomposed A.", "One quarter of the original A is 25%."]
      ];
    }],
    [24, "Mole fraction after dissociation", "Start with one mole and use α as the dissociation fraction. For A ⇌ 2B the total becomes 1 + α.", variant => {
      const a = 2 + variant % 5;
      return [
        `Start with ${2*a} mol A. Exactly half dissociates into 2B per A.`,
        ["Find total gas amount in mol.", 3*a, "Add the remaining A to twice the dissociated amount.", "Half the starting A remains and the entire original amount is now present as B."],
        ["Find the mole fraction of B.", 2/3, "Divide B by total gas moles.", "B makes up two of the three equal mole shares."]
      ];
    }],
    [25, "Use apparent molar mass", "Mass is conserved when molecules dissociate. More gas molecules decrease the measured mean molar mass.", variant => {
      const a = 2 + variant % 5;
      return [
        `Pure A has molar mass ${30*a} g/mol. After A ⇌ 2B the mean is ${20*a} g/mol. Start with 1 mol A.`,
        ["Find the final total moles.", 1.5, "Divide conserved mass by mean molar mass.", "The same mass is spread across 1.5 mol."],
        ["Find the percentage of A dissociated.", 50, "Every mole dissociated adds one mole to the total.", "The increase of 0.5 mol came from half the original A."]
      ];
    }],
    [12, "Solve a one-to-one equilibrium", "If A turns into B one-for-one, their total concentration stays fixed.", variant => {
      const a = 2 + variant % 5;
      return [
        `Start with ${4*a} M A and no B at fixed volume. For A ⇌ B, Kc = 3.`,
        ["What fraction of the total concentration belongs to A at equilibrium?", 0.25, "Use one share of A for three shares of B.", "A is one share out of four."],
        ["Find the equilibrium concentration of B in M.", 3*a, "Allocate three of the four shares to B.", "The equilibrium concentration of B is three quarters of the original A."]
      ];
    }],
    [12, "Recover Kc from a measured yield", "Use the change in product to infer the change in each reactant before writing Kc.", variant => {
      const a = 2 + variant % 5;
      return [
        `Start with ${2*a} M A and ${3*a} M B, with no C. For A + B ⇌ C, the measured equilibrium [C] is ${a} M.`,
        ["Find the equilibrium concentration of B in M.", 2*a, "One B disappears for each C formed.", "Subtract the product amount from the starting B concentration."],
        ["Find the numerical Kc.", 1/(2*a), "Divide [C] by the product of both remaining reactant concentrations.", "The remaining A concentration equals [C], so only the reciprocal of remaining B survives."]
      ];
    }],
  ]
};
