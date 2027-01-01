// Original guided problems based on ALLEN’s Practical Physics module.
(window.KgPhysicalCourses ||= {})['p-experimental-physics'] = {
  name: 'Experimental Physics',
  source: 'ALLEN · Practical Physics',
  lessons: [
    [1, "Count significant figures in a measurement", "Leading zeros locate the decimal point. A zero between recorded digits and a recorded trailing zero after the decimal both carry precision.", variant => {
      const n = 2 + variant % 4;
      return [
        `A lab sheet reports a displacement of 0.00${n}070 m. The final zero was deliberately recorded.`,
        [`Find the number of significant figures.`, 4, `Start counting at the first nonzero digit and include the recorded trailing zero.`, `The significant digits are ${n}, 0, 7 and 0, for a total of 4.`],
        [`Find how many significant figures that same measurement has after converting to millimetres without rounding.`, 4, `An exact unit conversion changes decimal position while keeping measurement precision.`, `The converted measurement still has 4 significant figures.`]
      ];
    }],
    [2, "Choose decimal places for an added measurement", "Round a sum to the least precise decimal place among its measured terms. Carry extra digits until the calculation is complete.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two lengths are ${n}.2 cm and 1.37 cm and are added.`,
        [`Find the unrounded sum in cm.`, (100*n+157)/100, `Add the two readings using all recorded digits.`, `The unrounded sum is ${(100*n+157)/100} cm.`],
        [`Find the rounded sum to report in cm.`, (10*n+16)/10, `The first length is only given to tenths, so round the sum to that place.`, `The reported sum is ${(10*n+16)/10} cm.`]
      ];
    }],
    [3, "Average repeated observations", "For equally reliable readings, the arithmetic mean is a central estimate. Mean absolute deviation averages their distances from that mean.", variant => {
      const n = 2 + variant % 4;
      return [
        `Three repeated readings are ${10*n-3}, ${10*n} and ${10*n+3} mm.`,
        [`Find their mean in mm.`, 10*n, `The high and low readings are symmetric about the middle one.`, `The mean is ${10*n} mm.`],
        [`Find the mean absolute deviation in mm.`, 2, `The distances from the mean are 3 mm, zero and 3 mm.`, `Their average is (3 + 0 + 3)/3 = 2 mm.`]
      ];
    }],
    [4, "Convert absolute error to a percentage", "Relative uncertainty is absolute uncertainty divided by the measured value. Multiply by 100 for a percentage.", variant => {
      const n = 2 + variant % 4;
      return [
        `A recorded cable length is ${20*n} cm with absolute uncertainty ${n} cm.`,
        [`Find its relative uncertainty as a decimal.`, 0.05, `Divide ${n} by ${20*n} in the same units.`, `The relative uncertainty is 1/20 = 0.05.`],
        [`Find the percentage uncertainty if the absolute uncertainty doubles while the estimate stays fixed.`, 10, `The relative uncertainty doubles to 0.10.`, `The percentage uncertainty is 10%.`]
      ];
    }],
    [3, "Correct a persistent calibration offset", "A reproducible offset can bias the mean. Subtract a known positive offset from each reading or from their mean.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sensor reads ${10*n+1}, ${10*n+2} and ${10*n+3} mm over three trials. Calibration shows it reads 2 mm too high.`,
        [`Find the raw mean in mm.`, 10*n+2, `Add the readings and divide by three, or use their symmetry.`, `The raw mean is ${10*n+2} mm.`],
        [`Find the corrected mean in mm.`, 10*n, `Subtract the positive calibration offset from the mean.`, `The corrected mean is ${10*n} mm.`]
      ];
    }],
    [4, "Carry uncertainty through a difference", "For a conservative bound on a difference, add the absolute uncertainty bounds of both measurements.", variant => {
      const n = 2 + variant % 4;
      return [
        `A final temperature is ${20+4*n} °C with bound ±0.3 °C. The initial temperature is 20 °C with bound ±0.2 °C.`,
        [`Find the nominal temperature rise in °C.`, 4*n, `Subtract the two central values.`, `The rise is ${4*n} °C.`],
        [`Find its maximum absolute uncertainty in °C under the bound rule.`, 0.5, `The effects can reinforce even though the central values are subtracted.`, `The conservative bound is 0.3 + 0.2 = 0.5 °C.`]
      ];
    }],
    [4, "Propagate uncertainty through powers", "For small worst-case percentage uncertainties in a product of powers, add each input percentage weighted by the magnitude of its exponent.", variant => {
      const n = 2 + variant % 4;
      return [
        `A derived quantity is proportional to x²/y. The worst-case percentage uncertainties in x and y are ${n}% and 1%.`,
        [`Find the first-order contribution from x in percentage points.`, 2*n, `The exponent of x is 2.`, `The contribution is 2 × ${n} = ${2*n} percentage points.`],
        [`Find the first-order worst-case percentage uncertainty in the result.`, 2*n+1, `The denominator also contributes positively to the uncertainty bound.`, `The bound is ${2*n} + 1 = ${2*n+1}%.`]
      ];
    }],
    [20, "Find which dimension dominates cylinder density error", "Cylinder density is 4m/(πd²L). Under a small-error bound, diameter error is weighted by two.", variant => {
      const n = 2 + variant % 4;
      return [
        `Mass, diameter and length have percentage uncertainty bounds of 1%, ${n}% and 2%, respectively.`,
        [`Find the diameter contribution in percentage points.`, 2*n, `The measured diameter appears squared in the denominator.`, `The diameter contributes ${2*n} percentage points.`],
        [`Find the first-order total percentage uncertainty bound.`, 2*n+3, `Add the mass term, doubled diameter term and length term.`, `The bound is 1 + ${2*n} + 2 = ${2*n+3}%.`]
      ];
    }],
    [6, "Derive a direct vernier least count", "For a direct vernier where N vernier divisions span N − 1 main divisions, least count equals one main-scale division divided by N.", variant => {
      const n = 2 + variant % 4;
      return [
        `One main-scale division is 1 mm and ${5*n} vernier divisions span ${5*n-1} main-scale divisions.`,
        [`Find the least count in mm.`, 1/(5*n), `Subtract one vernier division from one main division, or use 1/N mm.`, `The least count is 1/${5*n} mm.`],
        [`If the fifth vernier mark coincides, find the vernier contribution in mm.`, 1/n, `Multiply least count by the coinciding mark number.`, `The contribution is 5/${5*n} = 1/${n} mm.`]
      ];
    }],
    [7, "Combine main-scale and vernier readings", "The observed value is the main-scale reading just before vernier zero plus coincidence number times least count.", variant => {
      const n = 2 + variant % 4;
      return [
        `A caliper has least count 0.05 mm. The vernier zero lies just beyond the ${10*n+2} mm main mark, and its fourth mark coincides.`,
        [`Find the vernier contribution in mm.`, 0.2, `Multiply the fourth mark by 0.05 mm.`, `The contribution is 0.20 mm.`],
        [`Find the observed length in mm.`, (100*n+22)/10, `Add the main-scale reading and vernier contribution.`, `The observation is ${(100*n+22)/10} mm.`]
      ];
    }],
    [7, "Correct a positive vernier zero error", "Observed readings inherit the reading shown when the jaws are closed. The corrected reading is observed reading minus signed zero error.", variant => {
      const n = 2 + variant % 4;
      return [
        `A caliper reads +0.20 mm with closed jaws. On an object it shows ${n+10}.60 mm.`,
        [`Give its zero correction in mm.`, -0.2, `Zero correction is the negative of the closed-jaw reading.`, `The correction is −0.20 mm.`],
        [`Find the corrected object reading in mm.`, (10*n+104)/10, `Subtract 0.20 mm from the observed length.`, `The corrected reading is ${(10*n+104)/10} mm.`]
      ];
    }],
    [7, "Correct a negative direct-vernier zero error", "If ten vernier divisions span nine main divisions and the vernier zero lies left of the main zero, coincidence mark k gives signed zero error −(10 − k) least counts.", variant => {
      const n = 2 + variant % 4;
      return [
        `A direct vernier has least count 0.1 mm. With the jaws shut its zero lies to the left and mark ${10-n} coincides. The raw object reading is 21.4 mm.`,
        [`Find the signed zero error in mm.`, -n/10, `Count from the coinciding mark to division ten, then apply the negative sign.`, `The error is −${n/10} mm.`],
        [`Find the corrected object reading in mm.`, (214+n)/10, `Subtract the signed negative error from the raw reading.`, `The correction raises the reading to ${(214+n)/10} mm.`]
      ];
    }],
    [8, "Find screw pitch and least count", "Pitch is the distance advanced by one turn. Least count is pitch divided by the number of circular divisions.", variant => {
      const n = 2 + variant % 4;
      return [
        `A screw advances ${n} mm after four revolutions. Its circular scale has 50 divisions.`,
        [`Find the pitch in mm.`, n/4, `Divide the travel by the revolutions.`, `The pitch is ${n}/4 mm.`],
        [`Find the least count in mm.`, n/200, `Divide the pitch by fifty.`, `The least count is ${n}/200 mm.`]
      ];
    }],
    [8, "Read and correct a micrometer", "A screw gauge observation adds the sleeve reading and the thimble contribution. Subtract its signed zero error afterward.", variant => {
      const n = 2 + variant % 4;
      return [
        `The sleeve reads ${n+2}.50 mm, the least count is 0.01 mm, and thimble mark 32 aligns. With closed faces the gauge reads +0.03 mm.`,
        [`Find the raw observation in mm.`, (100*n+282)/100, `Add 32 × 0.01 mm to the sleeve reading.`, `The raw reading is ${(100*n+282)/100} mm.`],
        [`Find the corrected reading in mm.`, (100*n+279)/100, `Subtract the positive 0.03 mm zero error.`, `The corrected value is ${(100*n+279)/100} mm.`]
      ];
    }],
    [8, "Recognize a screw gauge’s backlash", "Backlash is dead travel on reversals before the screw moves. Approach measurement contact from one direction to avoid including this slack in displacement.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gauge with least count 0.01 mm turns ${10*n} divisions after a reversal. The first ${n} divisions take up slack without moving the tip.`,
        [`Find the number of divisions that moved the tip.`, 9*n, `Subtract the dead travel divisions.`, `The tip moves over ${10*n} − ${n} = ${9*n} divisions.`],
        [`Find the corresponding movement in mm.`, 9*n/100, `Multiply moving divisions by the movement per division.`, `The tip moves ${9*n/100} mm.`]
      ];
    }],
    [8, "Find a surface radius with a spherometer", "With equilateral feet separated by a and central rise h, the spherical radius is R = a²/(6h) + h/2.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spherometer has foot separation ${6*n} mm. Its corrected central rise on a sample is ${n} mm.`,
        [`Find a²/(6h) in mm.`, 6*n, `Square the foot separation and divide by six times the rise.`, `The first term is ${6*n} mm.`],
        [`Find the radius in mm including the h/2 term.`, 13*n/2, `Add half the rise to the first term.`, `R = ${6*n} + ${n/2} = ${13*n/2} mm.`]
      ];
    }],
    [9, "Measure a pendulum period across multiple swings", "Divide the elapsed time by the number of complete oscillations before using g = 4π²L/T² for a small-angle pendulum.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n/4} m pendulum takes 20√${n} s for 20 complete oscillations in an idealized data set. Use π² ≈ 10.`,
        [`Find the square of its period in s².`, n, `Divide the elapsed time by 20 to get √${n} s, then square it.`, `The squared period is ${n} s².`],
        [`Find the inferred g in m/s².`, 10, `Use the measured length and the squared period directly.`, `g ≈ 40 × ${n/4}/${n} = 10 m/s².`]
      ];
    }],
    [10, "Infer gravity from a pendulum graph", "A graph of T² against measured pivot-to-centre length L is linear in the small-angle model with slope 4π²/g.", variant => {
      const n = 2 + variant % 4;
      return [
        `On a straight T²-versus-L graph, increasing L by ${n/10} m raises T² by ${4*n/10} s². Use π² ≈ 10.`,
        [`Find the slope in s²/m.`, 4, `Divide the change in T² by the change in L.`, `The slope is 4 s²/m.`],
        [`Find g in m/s².`, 10, `Divide 4π² by the slope.`, `g ≈ 40/4 = 10 m/s².`]
      ];
    }],
    [9, "Compare timing uncertainty after more cycles", "With the same start-to-stop absolute timing bound, dividing by a larger number of complete oscillations reduces the period’s absolute uncertainty.", variant => {
      const n = 2 + variant % 4;
      return [
        `A lab timer gives total elapsed-time uncertainty of 0.30 s. One trial covers ${5*n} complete swings.`,
        [`Find the period uncertainty in seconds.`, 0.06/n, `Divide the total uncertainty by the swing count.`, `The bound is 0.30/${5*n} = 0.06/${n} s.`],
        [`Find the corresponding uncertainty in seconds if the count triples.`, 0.02/n, `The same timing bound is now divided among three times as many swings.`, `The new period bound is 0.02/${n} s.`]
      ];
    }],
    [10, "Read resistance from an Ohm’s law graph", "With voltage on the vertical axis and current on the horizontal axis, the straight-line slope gives resistance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A resistor’s measured voltage rises by ${4*n} V when its current rises by ${2*n} mA. Temperature stays fixed.`,
        [`Find its resistance in kΩ.`, 2, `The slope in volts per milliamp is in kΩ.`, `Its resistance is ${4*n}/${2*n} = 2 kΩ.`],
        [`Find the predicted voltage in V at current ${3*n} mA for this ohmic resistor.`, 6*n, `Multiply current in mA by the resistance in kΩ.`, `The predicted voltage is 2 × ${3*n} = ${6*n} V.`]
      ];
    }],
    [15, "Find the uncertainty in a measured resistance", "For R = V/I and bounded small errors, the first-order worst-case fractional error is the sum of the two fractional errors.", variant => {
      const n = 2 + variant % 4;
      return [
        `A circuit reads ${2*n} V and ${4*n} mA. The maximum percentage errors are ${n}% in voltage and 2% in current.`,
        [`Find nominal resistance in Ω.`, 500, `Convert the measured current to amperes before dividing.`, `R = ${2*n}/(${4*n} × 10⁻³) = 500 Ω.`],
        [`Find the first-order maximum absolute resistance uncertainty in Ω.`, 5*(n+2), `Add the input percentage errors and apply the result to 500 Ω.`, `The absolute uncertainty is 500 × ${n+2}/100 = ${5*(n+2)} Ω.`]
      ];
    }],
    [11, "Infer Young’s modulus by wire extension", "Using force F, original length L, area A and extension x, Young’s modulus is FL/(Ax). A reference wire in Searle’s setup helps cancel common thermal changes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire has L = 2 m and cross-sectional area 2 × 10⁻⁶ m². A load of ${n} N gives an elastic extension of 0.10 mm.`,
        [`Find the tensile stress in units of 10⁶ Pa.`, n/2, `Divide load by area and express the result in MPa.`, `Stress is ${n/2} × 10⁶ Pa.`],
        [`Find Young’s modulus in units of 10¹⁰ Pa.`, n, `The strain is (0.10 × 10⁻³)/2. Divide the stress by this strain.`, `Y = ${n} × 10¹⁰ Pa.`]
      ];
    }],
    [11, "Propagate diameter uncertainty in a wire test", "For a circular wire, area varies with diameter squared. In the first-order worst-case error for Young’s modulus, the diameter contribution is twice its fractional error.", variant => {
      const n = 2 + variant % 4;
      return [
        `A Young’s modulus experiment has uncertainty bounds of 1% in load, 1% in original length, ${n}% in diameter and 2% in extension.`,
        [`Find the diameter contribution in percentage points.`, 2*n, `Its percentage uncertainty gets weight two because A is proportional to d².`, `It contributes ${2*n} percentage points.`],
        [`Find the first-order worst-case percentage uncertainty in Young’s modulus.`, 2*n+4, `Add every weighted percentage bound.`, `The bound is 1 + 1 + ${2*n} + 2 = ${2*n+4}%.`]
      ];
    }],
    [12, "Subtract the calorimeter’s heat uptake", "Electric heating supplies VIt. Ignoring losses, this equals heat gained by the liquid plus heat gained by the calorimeter.", variant => {
      const n = 2 + variant % 4;
      return [
        `A heater deposits ${900*n} J. A 0.10 kg liquid and its calorimeter both warm by ${2*n} K. The calorimeter’s heat capacity is 50 J/K.`,
        [`Find energy gained by the calorimeter in J.`, 100*n, `Multiply heat capacity by the rise in temperature.`, `The calorimeter absorbs 50 × ${2*n} = ${100*n} J.`],
        [`Find the liquid’s inferred specific heat in J/(kg K).`, 4000, `Subtract calorimeter energy before dividing by liquid mass times temperature rise.`, `The liquid gets ${800*n} J, so c = ${800*n}/(0.10 × ${2*n}) = 4000 J/(kg K).`]
      ];
    }],
    [13, "Infer focal length from an optical bench reading", "For a thin converging lens forming a real image, positive object and screen distance magnitudes u and v give f = uv/(u + v).", variant => {
      const n = 2 + variant % 4;
      return [
        `From their bench readings, the object is ${3*n} cm left of the lens and the sharply focused screen is ${6*n} cm right of it.`,
        [`Find the object-to-screen separation in cm.`, 9*n, `The locations are on opposite sides, so add their distances from the lens.`, `The separation is ${3*n} + ${6*n} = ${9*n} cm.`],
        [`Find the focal length in cm.`, 2*n, `Multiply the distances and divide by their sum.`, `f = (${3*n} × ${6*n})/${9*n} = ${2*n} cm.`]
      ];
    }],
    [14, "Infer a concave mirror focal length from two distances", "Use signed Cartesian distances. For a concave mirror forming a real image with incident light toward positive x, u and v are both negative and 1/f = 1/u + 1/v.", variant => {
      const n = 2 + variant % 4;
      return [
        `A concave mirror at the origin forms a real image ${6*n} cm to its left for an object ${3*n} cm to its left. Light approaches from the left.`,
        [`Find signed v in cm.`, -6*n, `Left of the mirror is the negative x direction.`, `v = −${6*n} cm.`],
        [`Find signed f in cm.`, -2*n, `Add the signed reciprocal distances, then invert.`, `1/f = −1/${3*n} − 1/${6*n} = −1/${2*n}, so f = −${2*n} cm.`]
      ];
    }],
    [15, "Use two acoustic resonances to cancel end correction", "Successive resonances of a tube closed at one end differ in length by λ/2. A shared open-end correction cancels in the difference.", variant => {
      const n = 2 + variant % 4;
      return [
        `A closed-tube setup has first length ${4*n} cm and second length ${14*n} cm for a tuning fork of frequency 1700/${n} Hz.`,
        [`Find the wavelength inferred from the two resonant lengths in cm.`, 20*n, `Double the difference of successive lengths.`, `λ = 2 × (${14*n} − ${4*n}) = ${20*n} cm.`],
        [`Find the inferred sound speed in m/s.`, 340, `Multiply wavelength in metres by frequency in Hz.`, `v = (${20*n}/100) × (1700/${n}) = 340 m/s.`]
      ];
    }],
    [16, "Read the unknown arm of a metre bridge", "When a uniformly wound one-metre bridge balances, the gap-resistance ratio equals the ratio of the corresponding wire lengths.", variant => {
      const n = 2 + variant % 4;
      return [
        `Unknown X is in the left gap and known resistance ${6*n} Ω in the right gap. The bridge balances 40 cm from the left.`,
        [`Find the right wire-arm length in cm.`, 60, `Subtract the left segment from 100 cm.`, `The right segment is 60 cm.`],
        [`Find X in Ω.`, 4*n, `Use X/known = 40/60.`, `X = ${6*n} × 40/60 = ${4*n} Ω.`]
      ];
    }],
    [16, "Combine a wire’s measured resistance and geometry", "For a uniform wire, resistivity is RA/L. Use the area in m² and length in m before substituting.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire measured by bridge has resistance ${n} Ω, length 0.50 m and cross-sectional area 0.20 mm².`,
        [`Find its area in units of 10⁻⁷ m².`, 2, `One mm² is 10⁻⁶ m².`, `The area is 2 × 10⁻⁷ m².`],
        [`Find resistivity in units of 10⁻⁷ Ω m.`, 4*n, `Multiply resistance by area and divide by length.`, `The result is ${n} × 2/0.50 = ${4*n} in the requested units.`]
      ];
    }],
    [17, "Infer resistance at a post-office-box null", "In one standard arrangement of the ratio bridge, the ratio arms P/Q equal R/X when the known arm R is paired with P and the unknown arm X with Q.", variant => {
      const n = 2 + variant % 4;
      return [
        `A box is wired to balance according to P/Q = R/X. Its arms are P = 1000 Ω and Q = 100 Ω, with adjusted known resistance R = ${70*n} Ω.`,
        [`Find the ratio P/Q.`, 10, `Divide the two stated ratio-arm settings.`, `The ratio arm setting is 10.`],
        [`Find the unknown X in Ω.`, 7*n, `Rearrange to X = R/(P/Q).`, `X = ${70*n}/10 = ${7*n} Ω.`]
      ];
    }]
  ]
};
