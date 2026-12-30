// Original exercises based on the rendered ALLEN Ionic Equilibrium module.
(window.KgPhysicalCourses ||= {})['c-ionic-equilibrium'] = {
  name: 'Ionic Equilibrium',
  source: 'ALLEN · Ionic Equilibrium',
  lessons: [
    [2, "Count the dissociated fraction", "Degree of dissociation compares the amount that ionises with the amount initially dissolved.", variant => {
      const n = 2 + variant % 4;
      return [
        `Initially ${10*n} mmol HA dissolve. At equilibrium ${n} mmol have ionised.`,
        [`Find the remaining HA in mmol.`, 9*n, `Subtract the amount ionised.`, `${10*n} − ${n} = ${9*n} mmol.`],
        [`Find the degree of dissociation as a percentage.`, 10, `Divide ionised amount by starting amount and multiply by 100.`, `One tenth dissociates, so α is 10%.`]
      ];
    }],
    [5, "Track a transferred proton", "A Brønsted acid donates a proton. HA becomes its conjugate base A⁻ after one donation.", variant => {
      const n = 2 + variant % 4;
      return [
        `In HA + H₂O ⇌ A⁻ + H₃O⁺, ${n} mmol of HA react forward.`,
        [`How many mmol of protons are transferred?`, n, `Each reacting HA gives up one proton.`, `The transfer is ${n} mmol.`],
        [`How many mmol of conjugate base form?`, n, `One A⁻ is left per donor.`, `${n} mmol of A⁻ form.`]
      ];
    }],
    [6, "Water as a proton donor", "Water can donate a proton to a base, leaving hydroxide.", variant => {
      const n = 2 + variant % 4;
      return [
        `In B + H₂O ⇌ BH⁺ + OH⁻, the forward reaction makes ${n} μmol BH⁺.`,
        [`Find μmol of water that donated a proton.`, n, `One BH⁺ forms from each proton donated.`, `The net forward transfer consumes ${n} μmol of water.`],
        [`Find μmol of hydroxide produced by that transfer.`, n, `Hydroxide is water's conjugate base.`, `The step forms ${n} μmol of OH⁻.`]
      ];
    }],
    [12, "Read a pH from a power of ten", "For this dilute-solution model, pH is the negative base-10 logarithm of [H₃O⁺] expressed numerically in mol/L.", variant => {
      const n = 2 + variant % 4;
      return [
        `A dilute solution has [H₃O⁺] = 10^−${n} mol/L.`,
        [`Find log₁₀ of the given concentration number.`, -n, `A logarithm asks for the exponent.`, `The exponent is −${n}.`],
        [`Find pH.`, n, `Change the sign of the logarithm.`, `pH is ${n}.`]
      ];
    }],
    [12, "Find the concentration ratio from pH", "One pH unit corresponds to a factor of ten in hydronium concentration in the dilute model.", variant => {
      const n = 2 + variant % 4;
      return [
        `Solution A has pH ${n} and B has pH ${n+2}. Use the concentration approximation.`,
        [`Find pH(B) − pH(A).`, 2, `Subtract the two pH readings.`, `The difference is two units.`],
        [`Find [H₃O⁺] in A divided by [H₃O⁺] in B.`, 100, `The lower pH has the larger concentration.`, `A has 10² times as much hydronium per litre.`]
      ];
    }],
    [12, "Use the water equilibrium", "At 25 °C in dilute solution, [H₃O⁺][OH⁻] ≈ 10⁻¹⁴ with concentrations expressed in mol/L.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solution at 25 °C has [H₃O⁺] = 10^−${n} mol/L.`,
        [`Find its pH.`, n, `Take the negative base-10 log.`, `pH = ${n}.`],
        [`Find its pOH.`, 14-n, `Add pH and pOH to get 14 at 25 °C.`, `pOH = ${14-n}.`]
      ];
    }],
    [13, "Strong base pH", "In a sufficiently dilute NaOH solution with concentration well above 10⁻⁷ M, hydroxide is approximately the analytical concentration.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 25 °C, NaOH concentration is 10^−${n} mol/L.`,
        [`Find pOH.`, n, `NaOH contributes one hydroxide per unit.`, `[OH⁻] is approximately 10^−${n}, so pOH = ${n}.`],
        [`Find pH.`, 14-n, `Subtract pOH from 14.`, `The solution is basic and pH = ${14-n}.`]
      ];
    }],
    [13, "Count hydroxides per formula unit", "For a fully dissolved strong base giving two hydroxides per formula unit, double the base's analytical concentration.", variant => {
      const n = 2 + variant % 4;
      return [
        `Use ${n/1000} mol/L dissolved Ba(OH)₂ at 25 °C. Neglect activity corrections and water's contribution.`,
        [`Find hydroxide concentration in mmol/L.`, 2*n, `Two hydroxides form per dissolved formula unit.`, `The concentration is ${2*n} mmol/L.`],
        [`Find pH. Round to three decimal places.`, 14+Math.log10(2*n/1000), `Use mol/L for the logarithm and use pH = 14 − pOH.`, `14 + log₁₀(${2*n/1000}) ≈ ${Number((14+Math.log10(2*n/1000)).toFixed(3))}.`]
      ];
    }],
    [12, "Dilute a strong acid", "Dilution preserves the acid amount and changes its molar concentration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A strong monoprotic acid at 0.010 M is diluted to ${n} times its initial volume at 25 °C. Neglect water and activity corrections.`,
        [`Find final acid concentration in mmol/L.`, 10/n, `Divide the original 10 mmol/L by the volume factor.`, `The new concentration is 10/${n} mmol/L.`],
        [`Find pH to three decimal places.`, 2+Math.log10(n), `Use final concentration in mol/L.`, `The pH is 2 + log₁₀(${n}) ≈ ${Number((2+Math.log10(n)).toFixed(3))}.`]
      ];
    }],
    [14, "Mix strong acids before taking a log", "Add the acid amounts, then divide by the final volume before taking a log.", variant => {
      const n = 2 + variant % 4;
      return [
        `Mix ${n} L of 0.0020 M HCl with an equal volume of 0.0180 M HCl. Assume volumes add and use ideal concentrations.`,
        [`Find total acid amount in mmol.`, 20*n, `Multiply each molarity by volume and convert to mmol.`, `The contributions add to ${20*n} mmol.`],
        [`Find pH.`, 2, `Divide by the combined volume to get 10 mmol/L.`, `[H₃O⁺] ≈ 0.010 M, so pH is 2.`]
      ];
    }],
    [15, "Neutralise before finding pH", "Strong acid and strong base react one-for-one. Find the excess moles before computing pH.", variant => {
      const n = 2 + variant % 4;
      return [
        `Mix ${n} L of 0.030 M HCl and ${n} L of 0.010 M NaOH at 25 °C. Assume volumes add.`,
        [`Find excess acid in mmol after mixing.`, 20*n, `Subtract the hydroxide amount from the acid amount.`, `${30*n} − ${10*n} = ${20*n} mmol.`],
        [`Find the final pH using ideal concentrations.`, 2, `Divide excess acid by the combined volume.`, `The acid excess is 0.010 M, so pH is 2.`]
      ];
    }],
    [12, "Very dilute strong acid", "When the added acid is comparable with water's own ionisation, include charge balance h = c + [OH⁻] and h[OH⁻] = Kw, where Kw here denotes water's ion product.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 25 °C the strong acid concentration is ${n} × 10⁻⁸ M. Take the water ion product as 10⁻¹⁴ and use ideal concentrations.`,
        [`Find h² − ch in units of 10⁻¹⁴ (mol/L)².`, 1, `Substitute [OH⁻] = Kw/h into charge balance.`, `Multiplying charge balance by h gives h² − ch = Kw.`],
        [`Find h in units of 10⁻⁷ M. Round to three decimal places.`, (n/10+Math.sqrt((n/10)**2+4))/2, `Solve u² − (${n}/10)u − 1 = 0 and take the positive root.`, `The positive root is approximately ${Number(((n/10+Math.sqrt((n/10)**2+4))/2).toFixed(3))}.`]
      ];
    }],
    [3, "Recover Ka from a dissociation measurement", "For HA alone and negligible water contribution, [H₃O⁺] = [A⁻] = x and [HA] = C − x.", variant => {
      const n = 2 + variant % 4;
      return [
        `A weak acid starts at ${10*n} mmol/L. It dissociates by ${n} mmol/L.`,
        [`Find undissociated HA in mmol/L.`, 9*n, `Subtract the measured amount ionised.`, `${10*n} − ${n} = ${9*n} mmol/L.`],
        [`Find concentration-based Ka divided by 10⁻³.`, n/9, `Use x²/(C − x), with C and x in mol/L.`, `Ka = (${n}²/${9*n}) × 10⁻³, so the requested coefficient is ${n}/9.`]
      ];
    }],
    [16, "Check the weak acid approximation", "For a dilute monoprotic acid, x ≈ √(KaC) only if x is small compared with C and water ionisation is negligible.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take Ka = 10⁻⁶ and initial C = ${n*n/100} M. Use ideal concentrations.`,
        [`Find the estimated x in units of 10⁻⁴ M.`, n, `Take the square root of KaC.`, `The estimate is ${n} × 10⁻⁴ M.`],
        [`Find the estimated percentage ionised.`, 1/n, `Compute 100x/C and check this is small.`, `100 × x/C = 1/${n}%.`]
      ];
    }],
    [17, "Pair an acid with its conjugate base", "For a conjugate acid and base, KaKb = Kw at the specified temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 25 °C, HA has Ka = 10^−${n} and Kw = 10⁻¹⁴.`,
        [`Find pKa.`, n, `Take negative log₁₀ of Ka.`, `pKa = ${n}.`],
        [`Find pKb for A⁻.`, 14-n, `Convert KaKb = Kw into a sum of negative logs.`, `pKb = 14 − ${n} = ${14-n}.`]
      ];
    }],
    [19, "Suppress ionisation with a common ion", "A substantial initial concentration of conjugate base suppresses weak acid ionisation. When shifts are small, h ≈ Ka[HA]/[A⁻].", variant => {
      const n = 2 + variant % 4;
      return [
        `Take Ka = 10⁻⁵, with ${n/100} M HA and ${2*n/100} M A⁻ after mixing. Neglect further concentration changes.`,
        [`Find the ratio [HA]/[A⁻].`, 0.5, `Use acid in the numerator for h.`, `The acid concentration is half the base concentration.`],
        [`Find h in units of 10⁻⁶ M.`, 5, `Multiply Ka by one half.`, `h ≈ 0.5 × 10⁻⁵ M = 5 × 10⁻⁶ M.`]
      ];
    }],
    [22, "Work through two dissociations", "For a diprotic acid, multiply each step's equilibrium concentration ratio to link the fully protonated and fully deprotonated forms.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal solution has pH ${n}. Its diprotic acid has pKa₁ = ${n-1} and pKa₂ = ${n+2}.`,
        [`Find [HA⁻]/[H₂A].`, 10, `Use Ka₁/[H₃O⁺].`, `pH is one unit above pKa₁, so the ratio is ten.`],
        [`Find [A²⁻]/[H₂A].`, 0.1, `Multiply the first ratio by Ka₂/[H₃O⁺].`, `The second ratio is 10⁻², giving 10 × 10⁻² = 0.10.`]
      ];
    }],
    [26, "Acidic salt hydrolysis", "BH⁺ from a weak base can donate a proton to water. Its Ka equals Kw divided by the Kb of B.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 25 °C the free base has Kb = 10^−${n}. The salt contains BH⁺ and a spectator anion.`,
        [`Find the pKb of B.`, n, `Take the negative base-10 logarithm.`, `pKb = ${n}.`],
        [`Find pKa for BH⁺.`, 14-n, `The conjugate pair satisfies pKa + pKb = 14.`, `pKa of BH⁺ is ${14-n}.`]
      ];
    }],
    [29, "Basic salt hydrolysis", "A⁻ from a weak acid can accept a proton from water. Its Kb is Kw/Ka.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 25 °C, HA has Ka = 10⁻⁶. Its salt gives ${n*n/100} M A⁻. Use √(KbC), neglect water autoionisation and assume ideal behaviour.`,
        [`Find the exponent of ten in Kb = 10^exponent.`, -8, `Divide 10⁻¹⁴ by 10⁻⁶.`, `Kb = 10⁻⁸.`],
        [`Find the estimated hydroxide concentration in units of 10⁻⁵ M.`, n, `Take the square root of Kb times C.`, `√(10⁻⁸ × ${n*n/100}) = ${n} × 10⁻⁵ M.`]
      ];
    }],
    [38, "Make an acidic buffer ratio", "For dilute buffers, pH ≈ pKa + log₁₀([A⁻]/[HA]). A ratio of one makes the log zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A weak acid has pKa ${n}. The final buffer contains equal concentrations of HA and A⁻.`,
        [`Find log₁₀([A⁻]/[HA]).`, 0, `Logarithm of one is zero.`, `Equal concentrations make the log term zero.`],
        [`Find the estimated pH.`, n, `Add the log term to pKa.`, `The buffer pH is approximately ${n}.`]
      ];
    }],
    [39, "Account for strong acid added to a buffer", "First react strong acid with the conjugate base. Then use the revised ratio in the buffer equation.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start with ${4*n} mmol HA and ${6*n} mmol A⁻. Add ${n} mmol strong acid. Take pKa = 5 and assume the buffer approximation applies.`,
        [`Find the remaining A⁻ in mmol.`, 5*n, `Added H⁺ consumes A⁻ and makes additional HA.`, `A⁻ falls from ${6*n} to ${5*n} mmol.`],
        [`Find pH after neutralisation.`, 5, `HA rises to ${5*n} mmol, sharing the same final volume.`, `The ratio is one, so pH equals pKa.`]
      ];
    }],
    [39, "Account for strong base added to a buffer", "Hydroxide converts HA to A⁻. Check that HA remains before using the buffer formula.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start with ${10*n} mmol HA and ${n} mmol A⁻. Add ${n} mmol OH⁻. Take pKa = 5.`,
        [`Find the final acid-to-base amount ratio.`, 4.5, `Acid loses ${n} mmol and base gains ${n} mmol.`, `Acid/base = ${9*n}/${2*n} = 4.5.`],
        [`Find the estimated pH to three decimal places.`, 5-Math.log10(4.5), `Use the reciprocal of that ratio in the Henderson equation.`, `pH ≈ 5 − log₁₀(4.5) ≈ 4.347.`]
      ];
    }],
    [40, "Work with a basic buffer", "For B and BH⁺, pOH ≈ pKb + log₁₀([BH⁺]/[B]). Convert to pH at the end.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 25 °C let pKb = ${n} and [BH⁺]/[B] = 10 in a dilute basic buffer.`,
        [`Find pOH.`, n+1, `Log₁₀(10) is one.`, `pOH = ${n} + 1 = ${n+1}.`],
        [`Find pH.`, 13-n, `Use pH + pOH = 14.`, `pH = 14 − ${n+1} = ${13-n}.`]
      ];
    }],
    [42, "Use the half-equivalence point", "At half-equivalence in a weak monoprotic acid titration, the remaining acid and product base amounts are equal in the stoichiometric model.", variant => {
      const n = 2 + variant % 4;
      return [
        `Start with ${2*n} mmol HA. At the measurement, ${n} mmol strong base was added and reacted. The acid has pKa 4.8.`,
        [`Find millimoles of HA remaining.`, n, `Subtract the amount neutralised.`, `${2*n} − ${n} = ${n} mmol.`],
        [`Find pH from the buffer approximation.`, 4.8, `The acid and conjugate base amounts match.`, `The ratio is one and pH ≈ 4.8.`]
      ];
    }],
    [43, "Write Ksp for a one-to-one salt", "For AB(s) ⇌ A⁺ + B⁻ in pure water, both ion concentrations equal the molar solubility s if other equilibria are negligible.", variant => {
      const n = 2 + variant % 4;
      return [
        `Ksp = ${n*n} × 10⁻¹⁰ for an ideal AB solution.`,
        [`Find s in units of 10⁻⁵ M.`, n, `Take the positive square root of Ksp.`, `√(${n*n} × 10⁻¹⁰) = ${n} × 10⁻⁵ M.`],
        [`Find the combined concentration of the two dissolved ions in units of 10⁻⁵ M.`, 2*n, `Both ion concentrations equal s.`, `The sum is 2s = ${2*n} × 10⁻⁵ M.`]
      ];
    }],
    [43, "Use a squared term in Ksp", "For AB₂, dissolution produces one A²⁺ and two B⁻ ions per formula unit. Ksp = s(2s)².", variant => {
      const n = 2 + variant % 4;
      return [
        `In pure water, ideal solubility of AB₂ is ${n} × 10⁻⁴ M. Neglect side equilibria.`,
        [`Find [B⁻] in units of 10⁻⁴ M.`, 2*n, `Two B⁻ form per salt unit.`, `[B⁻] = ${2*n} × 10⁻⁴ M.`],
        [`Find concentration-based Ksp in units of 10⁻¹².`, 4*n*n*n, `Multiply s by the square of 2s.`, `The coefficient is 4 × ${n}³ = ${4*n*n*n}.`]
      ];
    }],
    [44, "Common-ion suppression of solubility", "For AB(s), Ksp = [A⁺][B⁻]. When background B⁻ greatly exceeds s, use [B⁻] ≈ background.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take Ksp = ${n} × 10⁻¹⁰ and background B⁻ = 0.010 M. Assume that approximation is valid.`,
        [`Find the numerical factor for dividing by the background concentration.`, 100, `The reciprocal of 0.010 is 100.`, `Divide Ksp by 0.010 to estimate s.`],
        [`Find s in units of 10⁻⁸ M.`, n, `The division increases the power of ten by two.`, `s ≈ ${n} × 10⁻⁸ M.`]
      ];
    }],
    [46, "Test precipitation after mixing", "Compute the initial post-mixing ion product Qsp. Precipitation is favoured when Qsp exceeds Ksp.", variant => {
      const n = 2 + variant % 4;
      return [
        `Mix equal volumes of 0.0020 M A⁺ and ${2*n/1000} M B⁻. Assume volumes add. Ksp of AB is 10⁻⁶.`,
        [`Find the post-mixing [A⁺] in mmol/L before any precipitation.`, 1, `It is diluted to twice its original volume.`, `2 mmol/L becomes 1 mmol/L.`],
        [`Find Qsp/Ksp before precipitation.`, n, `B⁻ also halves. Multiply the two molar concentrations.`, `Qsp = ${n} × 10⁻⁶. The ratio exceeds one.`]
      ];
    }],
    [47, "Find which salt starts precipitating", "Each 1:1 precipitate begins when the common ion concentration reaches Ksp divided by its partner concentration.", variant => {
      const n = 2 + variant % 4;
      return [
        `Both A⁺ and C⁺ start at 0.010 M. For AB, Ksp = ${n} × 10⁻¹⁰. For CB, Ksp = ${10*n} × 10⁻¹⁰. Add B⁻ with negligible dilution.`,
        [`Find B⁻ threshold for AB in units of 10⁻⁸ M.`, n, `Divide Ksp of AB by 0.010.`, `AB reaches saturation at ${n} × 10⁻⁸ M B⁻.`],
        [`Find the CB threshold in units of 10⁻⁸ M, based on its unchanged partner concentration.`, 10*n, `Repeat with Ksp of CB. Which threshold is smaller?`, `CB needs ${10*n} × 10⁻⁸ M, so AB precipitates first.`]
      ];
    }],
    [51, "Connect an indicator to the steep part of a titration", "An indicator works well when its colour transition lies on the steep pH rise around equivalence.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a model titration the steep rise spans pH ${n} to ${n+6}. The indicator changes over pH ${n+2} to ${n+4}.`,
        [`Find the width of the indicator range in pH units.`, 2, `Subtract the lower endpoint from the upper endpoint.`, `The difference is two pH units.`],
        [`Find the midpoint of the indicator range.`, n+3, `Average the two endpoints.`, `Its midpoint is ${n+3} and the range lies inside the steep rise.`]
      ];
    }],
  ]
};
