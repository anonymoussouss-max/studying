// Original exercises based on the rendered ALLEN Unit and Dimension module.
(window.KgPhysicalCourses ||= {})['p-units-dimensions'] = {
  name: 'Units & Dimensions',
  source: 'ALLEN · Unit & Dimension, Basic Maths and Vector',
  lessons: [
    [1, "Read a measurement", "A physical measurement combines a number with a unit. The number can change when the unit changes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A table is ${n} metres long. Use 100 cm = 1 m.`,
        [`How many centimetres make one metre?`, 100, `The prefix centi means one hundredth of the original unit.`, `One metre contains 100 centimetres.`],
        [`Express the table length in centimetres.`, 100*n, `Replace each metre by 100 centimetres.`, `${n} × 100 = ${100*n} cm.`]
      ];
    }],
    [2, "Use the SI base unit for mass", "Kilogram is the SI base unit of mass. A gram is one thousandth of a kilogram.", variant => {
      const n = 2 + variant % 4;
      return [
        `A parcel has mass ${250*n} g.`,
        [`How many grams make 1 kg?`, 1000, `The prefix kilo means one thousand.`, `1000 g = 1 kg.`],
        [`Express the parcel mass in kilograms.`, n/4, `Divide its gram value by 1000.`, `${250*n} ÷ 1000 = ${n/4} kg.`]
      ];
    }],
    [2, "Convert time before calculating", "The SI base unit of time is the second. Minutes and hours are convenient alternative units.", variant => {
      const n = 2 + variant % 4;
      return [
        `A measurement took ${n} minutes and 30 seconds.`,
        [`Convert the minutes part to seconds.`, 60*n, `Each minute is 60 seconds.`, `${n} min is ${60*n} s.`],
        [`Find the total elapsed time in seconds.`, 60*n+30, `Add the remaining 30 seconds.`, `The total is ${60*n+30} s.`]
      ];
    }],
    [3, "Keep prefix powers straight", "Prefixes scale the unit. A millimetre is 10⁻³ m, and a micrometre is 10⁻⁶ m.", variant => {
      const n = 2 + variant % 4;
      return [
        `A thin plate has width ${n} mm.`,
        [`Express its width as a coefficient multiplying 10⁻³ m.`, n, `Each millimetre is one unit of 10⁻³ m.`, `The coefficient is ${n}.`],
        [`Express the width in micrometres.`, 1000*n, `One millimetre contains a thousand micrometres.`, `${n} × 1000 = ${1000*n} μm.`]
      ];
    }],
    [3, "Convert an area", "The metre-to-centimetre factor applies twice to an area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rectangular tile is ${n} m long and 0.50 m wide.`,
        [`Find the area in square metres.`, n/2, `Multiply length by width.`, `The area is ${n/2} m².`],
        [`Find the same area in cm².`, 5000*n, `One square metre contains 100 × 100 square centimetres.`, `${n/2} × 10,000 = ${5000*n} cm².`]
      ];
    }],
    [3, "Convert a volume", "Volume uses three length factors. Cubing a centimetre-to-metre conversion also cubes the numerical factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `A small object occupies ${n} cm³.`,
        [`In 1 cm = 10ʲ m, find j.`, -2, `One centimetre is one hundredth of a metre.`, `The exponent j is −2.`],
        [`Express the volume as a coefficient multiplying 10⁻⁶ m³.`, n, `Cubing the length factor multiplies its exponent by three.`, `${n} cm³ equals ${n} × 10⁻⁶ m³.`]
      ];
    }],
    [3, "Use litre and cubic units together", "A litre equals a cubic decimetre. One cubic centimetre is one millilitre.", variant => {
      const n = 2 + variant % 4;
      return [
        `A container holds ${n} litres.`,
        [`Find the capacity in mL.`, 1000*n, `Every litre contains 1000 millilitres.`, `The capacity is ${1000*n} mL.`],
        [`Express it as a coefficient multiplying 10⁻³ m³.`, n, `One cubic decimetre is (0.1 m)³.`, `The capacity is ${n} × 10⁻³ m³.`]
      ];
    }],
    [2, "Change speed units", "Convert the numerator and the denominator separately. The same physical speed can have very different numerical values.", variant => {
      const n = 2 + variant % 4;
      return [
        `A runner's speed is ${18*n} km/h.`,
        [`How many metres per second equal 18 km/h?`, 5, `Multiply kilometres by 1000 and divide the hour by 3600 seconds.`, `18 × 1000 ÷ 3600 = 5 m/s.`],
        [`Convert the runner's speed to m/s.`, 5*n, `Use the same conversion for ${n} lots of 18 km/h.`, `The speed is ${5*n} m/s.`]
      ];
    }],
    [23, "Convert density across unit systems", "Density has mass in the numerator and volume in the denominator. Convert both before combining.", variant => {
      const n = 2 + variant % 4;
      return [
        `A material has density ${n/2} g/cm³.`,
        [`How many kg/m³ equal 1 g/cm³?`, 1000, `One gram is 10⁻³ kg and 1 cm³ is 10⁻⁶ m³.`, `10⁻³ ÷ 10⁻⁶ = 1000.`],
        [`Find this density in kg/m³.`, 500*n, `Scale its value by that conversion factor.`, `${n/2} × 1000 = ${500*n} kg/m³.`]
      ];
    }],
    [3, "Relate newtons and dynes", "One newton is 1 kg·m/s². One dyne is 1 g·cm/s².", variant => {
      const n = 2 + variant % 4;
      return [
        `A force has magnitude ${n} N.`,
        [`How many dynes equal one newton?`, 100000, `Convert kg to g and m to cm. Seconds are unchanged.`, `1000 × 100 = 100,000 dynes per newton.`],
        [`Find the force magnitude in dynes.`, 100000*n, `Multiply the newton value by dynes per newton.`, `${n} N equals ${100000*n} dynes.`]
      ];
    }],
    [2, "Relate joules and ergs", "One joule equals one newton-metre and one erg equals one dyne-centimetre.", variant => {
      const n = 2 + variant % 4;
      return [
        `Work transfers ${n} J of energy.`,
        [`Find the exponent j in 1 J = 10ʲ erg.`, 7, `Use 10⁵ dynes per newton and 10² centimetres per metre.`, `The product is 10⁷, so j = 7.`],
        [`Find the work in ergs.`, 10000000*n, `Multiply the work in joules by 10⁷.`, `The work is ${10000000*n} erg.`]
      ];
    }],
    [3, "Read dimensions of area and volume", "Dimension notation ignores the numerical value and tracks powers of the base quantities.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cube has edge ${n} m. Compare its face area and volume.`,
        [`What is the length exponent in the area dimension?`, 2, `A face multiplies one length by another.`, `Area has dimension L².`],
        [`What is the length exponent in the volume dimension?`, 3, `Three perpendicular lengths are multiplied.`, `Volume has dimension L³.`]
      ];
    }],
    [3, "Get velocity and acceleration dimensions", "Velocity is length per time. Acceleration is change in velocity per time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A straight-line velocity grows by ${n} m/s every second.`,
        [`Find the time exponent in the dimension of velocity.`, -1, `Time occurs once in the denominator.`, `Velocity has dimension LT⁻¹.`],
        [`Find the time exponent in acceleration.`, -2, `Divide another time into velocity.`, `Acceleration has dimension LT⁻².`]
      ];
    }],
    [3, "Derive force dimensions", "Newton's second law expresses force as mass times acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A body of mass ${n} kg accelerates at 2 m/s².`,
        [`Find the mass exponent in force's dimension.`, 1, `The formula has one factor of mass.`, `Force is M¹L¹T⁻².`],
        [`Find the time exponent in the dimension of force.`, -2, `Mass adds no time factor.`, `The time exponent is −2.`]
      ];
    }],
    [22, "Derive momentum dimensions", "Momentum is mass times velocity. Its dimensions also match impulse.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle of mass ${n} kg moves at 3 m/s.`,
        [`Find the time exponent of momentum.`, -1, `Time appears through the velocity factor.`, `Momentum has dimension MLT⁻¹.`],
        [`Find the time exponent of impulse from force times time.`, -1, `Force contributes T⁻² and time contributes T¹.`, `Adding the powers gives −2 + 1 = −1.`]
      ];
    }],
    [22, "Derive dimensions of pressure", "Pressure is force normal to a surface divided by area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A force of ${n} N is spread uniformly over a surface. Use the definition of pressure.`,
        [`Find the length exponent of pressure.`, -1, `Force contains L¹ and area is L².`, `Their quotient contains L⁻¹.`],
        [`Find the time exponent of pressure.`, -2, `Area contains no time factor.`, `Pressure has dimension ML⁻¹T⁻².`]
      ];
    }],
    [2, "Derive energy and power dimensions", "Work is force times displacement along the force. Power is energy transferred per time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A constant force moves an object ${n} m along its line of action. Compare dimensions of work and power.`,
        [`Find the length exponent of work.`, 2, `Add the length exponents of force and displacement.`, `Work has dimension ML²T⁻².`],
        [`Find the time exponent of power.`, -3, `Divide work by another time factor.`, `Power has dimension ML²T⁻³.`]
      ];
    }],
    [22, "Distinguish torque and energy", "Torque and energy have the same dimension. That fact does not identify the physical quantity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A force acts with perpendicular lever arm ${n} m. Both torque and work carry the dimensional factor of force times length.`,
        [`Find the length exponent of torque.`, 2, `Multiply the length factor of force by the lever arm.`, `Torque is dimensionally ML²T⁻².`],
        [`Find the difference between the time exponents of torque and energy.`, 0, `Both are force times a length, dimensionally.`, `Each uses T⁻². Their time exponents differ by zero.`]
      ];
    }],
    [39, "Dimensions of Planck's constant", "In E = hν, frequency ν counts cycles per second, and h has units of energy times time.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare photons at frequencies ${n} and ${2*n} in the same frequency units. Determine the dimensions of h.`,
        [`Find the time exponent for frequency.`, -1, `One count per unit time gives inverse time.`, `Frequency has dimension T⁻¹.`],
        [`Find the time exponent in h.`, -1, `Divide the energy dimension by T⁻¹.`, `T⁻² divided by T⁻¹ is T⁻¹, so h is ML²T⁻¹.`]
      ];
    }],
    [4, "Find the dimensions of G", "In F = Gm₁m₂/r², rearrange to G = Fr²/(m₁m₂).", variant => {
      const n = 2 + variant % 4;
      return [
        `Two objects of known mass are separated by ${n} m. Use the force law rather than the numerical masses.`,
        [`Find the mass exponent in G.`, -1, `One mass factor appears in force and two appear in the denominator.`, `1 − 2 = −1.`],
        [`Find the length exponent in G.`, 3, `Force contributes L¹ and the squared separation contributes L².`, `The sum is 3, giving [G] = M⁻¹L³T⁻².`]
      ];
    }],
    [18, "Find spring stiffness units", "From F = kx, stiffness is force per length.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spring extends by ${n} metres. Apply the same dimensional rule to any extension.`,
        [`Find the length exponent in k.`, 0, `Divide L¹ in force by L¹ in displacement.`, `The length cancels.`],
        [`Find the time exponent of k.`, -2, `Displacement contains no time factor.`, `The dimension of k is MT⁻².`]
      ];
    }],
    [4, "Check a product for dimensional consistency", "Terms that are equal must share every base-quantity dimension.", variant => {
      const n = 2 + variant % 4;
      return [
        `Compare s = vt and s = vt² for constant speed v and time t = ${n} s. Focus on time dimensions.`,
        [`Find the time exponent of vt.`, 0, `Velocity has T⁻¹ and time contributes T¹.`, `The time factors cancel as they should for a length.`],
        [`Find the time exponent of vt².`, 1, `Add −1 and 2.`, `The result retains T¹, so it cannot equal a displacement.`]
      ];
    }],
    [23, "Find a coefficient's dimension in a sum", "Terms added in an equation must have matching dimensions. Coefficients can carry units.", variant => {
      const n = 2 + variant % 4;
      return [
        `For a displacement model x = At + Bt², use t = ${n} s as one reading. Compare dimensions of the terms.`,
        [`Find the time exponent in A.`, -1, `At must have time exponent zero.`, `A must carry one inverse time factor.`],
        [`Find the time exponent in B.`, -2, `Bt² must also have time exponent zero.`, `B must supply two inverse time factors.`]
      ];
    }],
    [23, "Make an exponent dimensionless", "The argument of an exponential must be dimensionless. Coefficients can cancel units in the argument.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal decay uses e^(−kt). The time variable has a reading of ${n} s.`,
        [`Find the time exponent in the argument kt.`, 0, `An exponential's input carries no physical dimension.`, `The powers of time must cancel.`],
        [`Find the time exponent in k.`, -1, `Cancel the one power in t.`, `k has dimension T⁻¹.`]
      ];
    }],
    [4, "Find the period scaling of a pendulum", "If period depends only on length ℓ and g, use T = Cℓᵃgᵇ and compare dimensions. The dimensionless constant is a separate question.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pendulum length is ${n} m. Find powers using [g] = LT⁻².`,
        [`Find exponent b on g by matching time.`, -0.5, `The time exponent on the right is −2b and must equal +1.`, `b is −1/2.`],
        [`Find exponent a on ℓ by matching length.`, 0.5, `The overall length power is a + b and must be zero.`, `a = 1/2, so the scaling is √(ℓ/g).`]
      ];
    }],
    [18, "Find the period scaling of a spring", "Use T = Cmᵃkᵇ with [k] = MT⁻² to infer how period depends on mass and stiffness.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spring carries a ${n} kg mass. Only m and k can appear in the scaling model.`,
        [`Find the exponent b on k by matching time.`, -0.5, `Solve −2b = 1.`, `b is −1/2.`],
        [`Find the power a on mass.`, 0.5, `The mass powers must satisfy a + b = 0.`, `a is +1/2, so period scales as √(m/k).`]
      ];
    }],
    [18, "Infer how orbital speed scales", "For a circular gravity model, write v = CGᵃMᵇrᶜ. Assume G, central mass M and radius r are the only inputs.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take a circular orbit of radius ${n} in a chosen length unit. Use [G] = M⁻¹L³T⁻².`,
        [`Find the exponent a on G by matching time.`, 0.5, `The left side has time exponent −1.`, `−2a = −1 gives a = 1/2.`],
        [`Find the exponent c on orbital radius by matching length.`, -0.5, `Use 3a + c = 1.`, `c = −1/2. Mass matching also gives b = 1/2.`]
      ];
    }],
    [30, "Define a new unit of speed", "If the base units change, derive the new unit's size before rewriting the measurement.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a model system one length unit is ${2*n} m and one time unit is 2 s. A speed is 24 m/s.`,
        [`Find the new speed unit's magnitude in m/s.`, n, `Divide one new length by one new time unit.`, `${2*n} m ÷ 2 s = ${n} m/s.`],
        [`Find the numerical speed in the new system.`, 24/n, `Divide the SI speed value by the size of one new speed unit.`, `24 ÷ ${n} gives 24/${n} new speed units.`]
      ];
    }],
    [36, "Rebuild a force unit", "A force unit uses one mass factor, one length factor and two inverse time factors.", variant => {
      const n = 2 + variant % 4;
      return [
        `Let a model system use units ${n} kg, 8 m and 2 s. A force has magnitude 80 N.`,
        [`Find the size of one new force unit in newtons.`, 2*n, `Multiply mass and length scales and divide by the squared time scale.`, `${n} × 8 ÷ 4 = ${2*n} N.`],
        [`Find the numerical force in the new system.`, 40/n, `Divide 80 N by the size of the new unit.`, `80 ÷ ${2*n} = 40/${n} new force units.`]
      ];
    }],
    [23, "Tests of homogeneity have limits", "Matching all dimensions can rule out a wrong equation. It cannot establish its numerical factor.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider candidate distances x₁ = vt and x₂ = ${n}vt for a point moving at constant v over time t.`,
        [`What is the length exponent of vt?`, 1, `Velocity contributes L and time contains no additional length factor.`, `Both products have dimension L.`],
        [`How many of these two candidates pass the dimensional check alone?`, 2, `Multiplying by a pure number does not change dimensions.`, `Both pass the dimensional check. The physical definition of constant velocity selects the coefficient one.`]
      ];
    }],
  ]
};
