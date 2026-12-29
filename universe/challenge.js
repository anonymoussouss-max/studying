// Original synthesis problems. Phase is the practice gate, independent of source.
window.KgChallenge = (() => {
  const bySubject = {};
  function chapter(subj, ch, rows) {
    bySubject[subj] = rows.map(([topic, t, a, sol, opts], i) => ({
      id: 'challenge-' + ch + '-' + i, ch, topic, skill: topic, fam: ch + '-' + topic,
      t, a, sol, opts, type: Array.isArray(a) ? 'multi' : opts ? 'mcq' : 'num',
      lv: 2, tier: 'proof', allenPhase: 2, src: 'challenge', tol: 0.00001
    }));
  }
  chapter('Maths', 'm-basic-mathematics', [
    ['Nested absolute values', 'How many integers k give exactly four distinct real solutions to ||x - 1| - 5| = k/2?', 9,
      'Both radii 5 ± k/2 must be positive and distinct, so 0 < k < 10. The endpoints merge roots.'],
    ['Logarithm constraints', 'For x > 0 and x ≠ 1, log base x of 16 plus log base 2 of x equals 5. Find the sum of the squares of all possible x.', 260,
      'Put t = log₂ x. Then 4/t + t = 5, so t = 1 or 4. The sum is 4 + 256.'],
    ['Rational inequalities', 'How many integers x satisfy (x² - 9)/(x - 1) ≤ 4 and |2x - 3| < 12?', 8,
      'Factor to (x - 5)(x + 1)/(x - 1) ≤ 0. Intersect with (-4.5, 7.5) to get -4 through -1 and 2 through 5.'],
    ['Parameter intervals', 'For which k does |x - 2| + |x + 1| = k have two distinct roots both strictly inside (-4, 6)?', 1,
      'The flat minimum is 3. Outside it the roots are (1 ± k)/2. The left boundary gives k < 9 and the right gives k < 11.', ['3 ≤ k < 9','3 < k < 9','3 < k < 11','3 < k ≤ 9']],
    ['Radical domain', 'For real x satisfying √(x + 4) + √(9 - x) = 5, select every true statement about the solution set.', [0,2,3],
      'The radicals have sum 5 and product 6, so they are 2 and 3 in either order. Thus x = 0 or 5.', ['There are two roots','Both roots are positive','The roots sum to 5','The product is zero']]
  ]);
  chapter('Physics', 'p-kinematics-1d', [
    ['Reversals', 'A particle has velocity v = 3t² - 12t + 9 m/s. From t = 0 to 4 s, by how many metres does distance exceed the magnitude of displacement?', 8,
      'The position relative to the start is t(t - 3)². At 0, 1, 3, 4 s it is 0, 4, 0, 4 m. Distance is 12 m and displacement is 4 m.'],
    ['Delayed pursuit', 'A car passes a stationary bike at 12 m/s. After 3 s the bike accelerates from rest at 4 m/s² until reaching 24 m/s, then cruises. How many seconds after the car first passed does the bike catch it?', 12,
      'At 9 s the bike has covered 72 m and the car 108 m. The gap closes in another 36/12 = 3 s.'],
    ['Two crossings', 'A ball passes a window going up and again 4 s later going down. It hits the ground 1 s after the second crossing. Take g = 10 m/s² and neglect drag. Find its peak height above ground in metres.', 45,
      'The peak occurs midway between crossings. Free fall from the peak to ground takes 3 s, so the height is 5 × 9 m.'],
    ['Braking limit', 'A car at 20 m/s trails another at 12 m/s by 20 m. The leader maintains speed. The follower reacts after 1 s then brakes uniformly. What minimum deceleration magnitude in m/s² prevents the gap becoming negative?', 2,
      'Reaction consumes 8 m. The remaining 12 m must absorb relative speed 8 m/s, so a = 64/24.', ['1.6','2','8/3','10']],
    ['Piecewise velocity', 'Velocity rises linearly from -6 to 6 m/s in 4 s and remains 6 m/s for 2 s. Select all true statements for these 6 s.', [0,1,3],
      'The first two triangular areas are -6 and +6 m, then the rectangle adds 12 m. Total distance is 24 m.', ['Mean velocity is 2 m/s','Average speed is 4 m/s','It returns to the start at 2 s','It reverses once']]
  ]);
  chapter('Chemistry', 'c-mole-concept', [
    ['Carbonate mixtures', 'A 19.0 g mixture of Na₂CO₃ and NaHCO₃ yields 4.48 L CO₂ on complete reaction with excess acid at 22.4 L/mol. Using molar masses 106 and 84, find the mass of Na₂CO₃ in grams.', 10.6,
      'Each mole produces one mole of CO₂. Solve x + y = 0.20 and 106x + 84y = 19 for x = 0.10 mol.'],
    ['Limiting reagent and yield', 'A 40 g impure CaCO₃ sample (80% pure, inert impurities) reacts with 0.50 mol HCl. Only 84% of the theoretical CO₂ is collected. What mass in grams is collected? Use 100 and 44 g/mol.', 9.24,
      '0.32 mol carbonate needs 0.64 mol acid. Acid limits CO₂ to 0.25 mol. Collected mass = 0.25 × 44 × 0.84.'],
    ['Hydrate analysis', 'Heating 24.95 g of CuSO₄·nH₂O removes all water. One fifth of the dry salt produces 4.66 g BaSO₄ with excess BaCl₂. Use molar masses 159.5, 18 and 233. Find n.', 5,
      'The aliquot gives 0.02 mol sulfate, so dry salt is 0.10 mol or 15.95 g. Lost water is 9 g or 0.50 mol.'],
    ['Combustion analysis', 'Complete combustion of 0.10 mol of a hydrocarbon mixture of CH₄ and C₂H₆ produces 0.16 mol CO₂. How many moles of oxygen are consumed?', 2,
      'There are 0.06 mol ethane and 0.04 mol methane. Oxygen required is 3.5 × 0.06 + 2 × 0.04.', ['0.24','0.26','0.29','0.32']],
    ['Gas contraction', 'At the same temperature and pressure, 30 mL H₂ and 20 mL O₂ react completely to the limiting reagent. All water then condenses. Select all true statements. Ignore vapour pressure.', [0,2,3],
      '30 mL hydrogen consumes 15 mL oxygen, leaving 5 mL. Contraction is 45 mL, or 90%.', ['H₂ limits the reaction','10 mL oxygen remains','75% of oxygen reacts','Gas volume falls by 90%']]
  ]);
  function rank(b) {
    if (Number(b.lv) >= 2) return 6;
    if (/^(JA|JEE[- ]*Adv|S-?2|O-?2)/i.test(b.ex || '') || b.src === 'allen-test') return 5;
    if (b.type === 'multi' || b.tier === 'proof') return 4;
    return Number(b.allenPhase) === 2 ? 3 : Number(b.lv) || 0;
  }
  return { bySubject, rank };
})();
