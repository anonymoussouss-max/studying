// Original guided problems based on checked pages in the ALLEN Practical Physics module.
(window.KgPhysicalCourses ||= {})['p-errors-measurement'] = {
  name: 'Errors & Measurement',
  source: 'ALLEN · Practical Physics',
  lessons: [
    [1, "Ignore leading zeros", "Leading zeros indicate place value. Digits beginning at the first nonzero digit carry the stated precision.", variant => {
      const n = 2 + variant % 4;
      return [
        `An instrument report is 0.00${n}7 m.`,
        [`How many significant figures are reported?`, 2, `Start counting at the first nonzero digit.`, `The two significant digits are ${n} and 7.`],
        [`Express the coefficient in scientific notation with exponent −3.`, n+0.7, `Move the decimal until the coefficient is between 1 and 10.`, `0.00${n}7 = ${(n+0.7).toFixed(1)} × 10⁻³.`]
      ];
    }],
    [1, "Keep meaningful trailing zeros", "Trailing zeros after the decimal in a measured decimal number indicate reported precision.", variant => {
      const n = 2 + variant % 4;
      return [
        `A length appears as ${n}.040 m.`,
        [`How many significant figures does the notation give?`, 4, `Count the zero between nonzero digits and the final decimal zero.`, `The four digits starting at ${n} are significant.`],
        [`Find the place value of the last reported digit in metres.`, 0.001, `Count the decimal places, including the final zero.`, `The measurement is reported through thousandths of a metre.`]
      ];
    }],
    [1, "Use scientific notation to state precision", "The coefficient in scientific notation makes the precision unambiguous. An exponent changes scale without adding digits to the coefficient.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mass is written ${n}.20 × 10³ g.`,
        [`How many significant figures are shown?`, 3, `Read the coefficient including its trailing zero.`, `The coefficient shows three figures.`],
        [`Write the full value in grams.`, 1000*n+200, `Multiply the numerical value by 1000.`, `The mass equals ${1000*n+200} g, with the precision indicated by the original notation.`]
      ];
    }],
    [2, "Round after the calculation", "Keep extra digits until the final step. The next digit tells you whether to increase the last retained digit.", variant => {
      const n = 2 + variant % 4;
      return [
        `A computed length is ${n}.267 m. Use ordinary rounding, with no exact halfway case in these numbers.`,
        [`Round to three significant figures.`, n+0.27, `Keep the ones, tenths and hundredths. Inspect the 7 after them.`, `${n}.267 m rounds to ${n}.27 m.`],
        [`Round the original length to two significant figures.`, n+0.3, `Keep only through the tenths and inspect the 6.`, `${n}.267 m rounds to ${n}.3 m at two significant figures.`]
      ];
    }],
    [2, "Add using decimal places", "For addition of recorded measurements, report the final sum to the coarsest decimal place in the inputs.", variant => {
      const n = 2 + variant % 4;
      return [
        `Add ${n}.3 m, 0.46 m, and 0.07 m. Apply rounding only to the final sum.`,
        [`Find the unrounded arithmetic sum in m.`, n+0.83, `0.46 + 0.07 equals 0.53.`, `The raw sum is ${n}.83 m.`],
        [`Report the final sum in m using the limiting decimal place.`, n+0.8, `The first value was recorded to tenths.`, `The sum rounds to ${n}.8 m.`]
      ];
    }],
    [2, "Multiply using significant figures", "For a product of measurements, the least precise factor by significant-figure count limits the reported result.", variant => {
      const n = 2 + variant % 4;
      return [
        `Multiply ${n}.4 m by 1.03 m to estimate a rectangular area.`,
        [`Find the unrounded product in m².`, (n+0.4)*1.03, `Multiply both values before rounding.`, `The product is ${((n+0.4)*1.03).toFixed(3)} m².`],
        [`Report the area in m² to the appropriate significant figures.`, Number(((n+0.4)*1.03).toPrecision(2)), `The first factor has two significant figures.`, `Round to two significant figures, giving ${((n+0.4)*1.03).toPrecision(2)} m².`]
      ];
    }],
    [2, "Counted quantities are exact", "A count does not limit significant figures when it is exact. Instrument measurements still carry their precision.", variant => {
      const n = 2 + variant % 4;
      return [
        `Exactly 4 equal intervals together measure ${n}.40 cm.`,
        [`How many significant figures does the measured total have?`, 3, `The trailing zero is part of the stated precision.`, `The value is given to three significant figures.`],
        [`Find the interval length in cm, retaining the total's precision.`, (n+0.4)/4, `Divide measured length by the exact count.`, `The interval is ${((n+0.4)/4).toPrecision(3)} cm.`]
      ];
    }],
    [3, "Distinguish bias from scatter", "A systematic offset can shift every reading in the same direction. Repetition alone does not remove that offset.", variant => {
      const n = 2 + variant % 4;
      return [
        `With a known reference length of 20 mm, a device repeatedly reads ${20+n} mm with negligible scatter.`,
        [`Find the signed reading minus reference difference in mm.`, n, `Subtract the known reference from the reading.`, `The readings sit ${n} mm above the reference.`],
        [`Find the correction in mm to add to each reading.`, -n, `The correction cancels the positive offset.`, `Add −${n} mm to remove this bias.`]
      ];
    }],
    [3, "Average repeated readings", "The mean can reduce the influence of random scatter if the measurements have no systematic bias.", variant => {
      const n = 2 + variant % 4;
      return [
        `Four readings are ${n-0.2}, ${n}, ${n+0.1}, and ${n+0.1} cm.`,
        [`Find their arithmetic sum in cm.`, 4*n, `The offsets from ${n} cancel.`, `Their sum is ${4*n} cm.`],
        [`Find their mean in cm.`, n, `Divide the sum by four.`, `The estimate is ${n} cm.`]
      ];
    }],
    [3, "Find mean absolute deviation", "Find each magnitude of deviation from the mean, then average the magnitudes.", variant => {
      const n = 2 + variant % 4;
      return [
        `Four readings are ${n-0.2}, ${n-0.1}, ${n+0.1}, and ${n+0.2} cm. The mean is ${n} cm.`,
        [`Find the sum of absolute deviations in cm.`, 0.6, `Use 0.2, 0.1, 0.1, and 0.2.`, `The magnitude sum is 0.60 cm.`],
        [`Find their mean absolute deviation in cm.`, 0.15, `Divide by 4.`, `0.60 ÷ 4 = 0.15 cm.`]
      ];
    }],
    [4, "Convert absolute error to percent", "Absolute uncertainty has the same unit as the measurement. Fractional and percentage uncertainty are dimensionless.", variant => {
      const n = 2 + variant % 4;
      return [
        `Report a measurement as ${10*n} cm with estimated uncertainty ±${n/2} cm.`,
        [`Find the fractional uncertainty.`, 0.05, `Divide the uncertainty by the nominal value.`, `(${n/2})/(${10*n}) = 0.05.`],
        [`Find percentage uncertainty.`, 5, `Multiply the fraction by 100.`, `The relative uncertainty is 5%.`]
      ];
    }],
    [4, "Recover absolute uncertainty", "A percentage specification can be turned back into an absolute uncertainty at a stated reading.", variant => {
      const n = 2 + variant % 4;
      return [
        `A reading of ${20*n} V has 2.5% uncertainty in this example.`,
        [`Express 2.5% as a fraction.`, 0.025, `Divide by 100.`, `2.5% = 0.025.`],
        [`Find the absolute uncertainty in V.`, n/2, `Multiply the reading by 0.025.`, `The uncertainty is ±${n/2} V.`]
      ];
    }],
    [4, "Build an uncertainty interval", "A symmetric uncertainty interval runs from the nominal value minus the bound to the value plus it.", variant => {
      const n = 2 + variant % 4;
      return [
        `A length is reported as ${2*n} cm ± 0.4 cm.`,
        [`Find its lower bound in cm.`, 2*n-0.4, `Subtract the uncertainty.`, `The lower bound is ${2*n-0.4} cm.`],
        [`Find the entire interval width in cm.`, 0.8, `The interval extends by 0.4 cm on both sides.`, `The full width is 2 × 0.4 = 0.8 cm.`]
      ];
    }],
    [4, "Add lengths with bounded errors", "For a worst-case bound on a sum, the maximum absolute uncertainties add.", variant => {
      const n = 2 + variant % 4;
      return [
        `A tape reading is ${n} m ±0.10 m and a second section is 3.0 m ±0.04 m.`,
        [`Find the nominal combined length in m.`, n+3, `Add the two central values.`, `The central estimate is ${n+3} m.`],
        [`Find the worst-case absolute uncertainty in m.`, 0.14, `Both errors can increase the sum together.`, `The worst-case uncertainty is ±(0.10 + 0.04) = ±0.14 m.`]
      ];
    }],
    [4, "Subtract readings with bounded errors", "For a difference, the largest error can arise when one input is high and the other low. Absolute bounds still add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Graduations give positions ${n+4} cm ±0.2 cm and ${n} cm ±0.1 cm.`,
        [`Find nominal separation in cm.`, 4, `Subtract the two central values.`, `The separation is 4 cm.`],
        [`Find the maximum absolute uncertainty in cm.`, 0.3, `End and start readings could shift in opposite directions.`, `The bound is ±(0.2 + 0.1) = ±0.3 cm.`]
      ];
    }],
    [5, "Find uncertainty in a temperature change", "Use the difference of the two central readings, then add their absolute error bounds.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample warms from ${20+n} °C ±0.2 °C to ${38+n} °C ±0.3 °C.`,
        [`Find the nominal rise in °C.`, 18, `Subtract the initial temperature from the final.`, `The rise is 18 °C.`],
        [`Find its worst-case absolute uncertainty in °C.`, 0.5, `Add the two thermometer bounds.`, `The change has a bound of ±0.5 °C.`]
      ];
    }],
    [4, "Propagate uncertainty in a product", "For a product of two measured values, their fractional uncertainties add to first order for a worst-case estimate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rectangle is ${n} m long with 2% uncertainty and 3 m wide with 1% uncertainty.`,
        [`Find its nominal area in m².`, 3*n, `Multiply the two dimensions.`, `The nominal area is ${3*n} m².`],
        [`Find the first-order worst-case area uncertainty in percent.`, 3, `Add the two relative percentages.`, `2% + 1% = 3%.`]
      ];
    }],
    [5, "Propagate uncertainty through division", "For a quotient, input fractional error bounds add to first order, just as for a product.", variant => {
      const n = 2 + variant % 4;
      return [
        `Distance is ${8*n} m with 1% uncertainty. Time is 4 s with 2% uncertainty.`,
        [`Find the nominal speed in m/s.`, 2*n, `Divide distance by elapsed time.`, `The nominal speed is ${2*n} m/s.`],
        [`Find its first-order worst-case absolute uncertainty in m/s.`, 0.06*n, `Add the percentages and apply 3% to the nominal speed.`, `0.03 × ${2*n} = ${Number((0.06*n).toPrecision(2))} m/s approximately.`]
      ];
    }],
    [6, "Square a measured edge", "If A = L², its fractional uncertainty is approximately twice the fractional uncertainty of L.", variant => {
      const n = 2 + variant % 4;
      return [
        `A measured edge is ${n} cm with 1.5% uncertainty. An area estimate is obtained by squaring it.`,
        [`Find the nominal area in cm².`, n*n, `Square the nominal length.`, `A = ${n*n} cm².`],
        [`Find first-order percentage uncertainty in A.`, 3, `The exponent two multiplies the percentage.`, `2 × 1.5% = 3%.`]
      ];
    }],
    [6, "Handle a cube and compare bounds", "The first-order uncertainty in L³ multiplies the length percentage by three. The exact upper bound can differ slightly.", variant => {
      const n = 2 + variant % 4;
      return [
        `An edge has central value ${n} cm and a ±2% bound.`,
        [`Find first-order worst-case percentage uncertainty in the volume.`, 6, `Multiply 2% by the exponent three.`, `The linearised estimate is 6%.`],
        [`Find the exact percentage increase in volume at the high edge bound, to three decimal places.`, 6.1208, `Compare (1.02L)³ with L³.`, `100[(1.02)³ − 1] = 6.1208%, or 6.121%.`]
      ];
    }],
    [4, "Handle several powers in one formula", "For A proportional to xᵃyᵇ with small bounded errors, add the magnitudes of the exponents times the input percentages.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model Q = x²/y³ uses x = ${n} in its units with 1% uncertainty and y = 2 in its units with 2% uncertainty.`,
        [`Find the percentage contribution from x alone.`, 2, `Multiply x's percentage by the magnitude of its exponent.`, `2 × 1% = 2%.`],
        [`Find first-order worst-case percentage uncertainty in Q.`, 8, `Use +3 times y's uncertainty even though y is in the denominator.`, `2% + 3 × 2% = 8%.`]
      ];
    }],
    [6, "Find Vernier least count", "For a direct Vernier, if N Vernier divisions span N−1 main divisions, the least count is one main division divided by N.", variant => {
      const n = 2 + variant % 4;
      return [
        `A main scale division is 1 mm and ${5*n} Vernier divisions span ${5*n-1} main divisions.`,
        [`Find the length spanned by the whole Vernier in mm.`, 5*n-1, `Each main-scale division is 1 mm.`, `The Vernier span is ${5*n-1} mm.`],
        [`Find the least count in mm.`, 1/(5*n), `Take 1 mm divided by the number of Vernier divisions.`, `The least count is 1/${5*n} mm.`]
      ];
    }],
    [7, "Read a direct Vernier", "Add the aligned Vernier division number times least count to the main-scale reading just before Vernier zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `The main reading is ${10*n} mm. Vernier mark 4 aligns and the least count is 0.05 mm. Assume no zero error.`,
        [`Find the Vernier contribution in mm.`, 0.2, `Multiply 4 by 0.05 mm.`, `The Vernier contributes 0.20 mm.`],
        [`Find the final reading in mm.`, 10*n+0.2, `Add to the main reading.`, `The final reading is ${(10*n+0.2).toFixed(2)} mm.`]
      ];
    }],
    [7, "Correct a positive zero error", "Corrected reading equals observed reading minus signed zero error.", variant => {
      const n = 2 + variant % 4;
      return [
        `A caliper reads +0.10 mm when fully closed. With a sample it reads ${(5*n+0.4).toFixed(2)} mm.`,
        [`Find the signed zero correction in mm.`, -0.1, `The correction is the opposite of the error.`, `A positive bias requires a negative correction.`],
        [`Find the corrected sample size in mm.`, 5*n+0.3, `Subtract 0.10 mm from the observed value.`, `The corrected result is ${(5*n+0.3).toFixed(2)} mm.`]
      ];
    }],
    [7, "Correct a negative zero error", "A negative zero error shifts all observed readings down. Subtracting the signed error adds its magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A closed caliper has signed zero error −0.08 mm. The object reading is ${(5*n+0.12).toFixed(2)} mm.`,
        [`Find the signed zero correction in mm.`, 0.08, `Negate the signed error.`, `Zero correction is +0.08 mm.`],
        [`Find the corrected object size in mm.`, 5*n+0.2, `Add the correction.`, `The corrected reading is ${(5*n+0.2).toFixed(2)} mm.`]
      ];
    }],
    [8, "Read a screw gauge", "Pitch is axial travel per complete turn. Least count is pitch divided by circular divisions.", variant => {
      const n = 2 + variant % 4;
      return [
        `A micrometer moves 0.50 mm per revolution and its circle has 50 divisions. The sleeve reads ${n} mm and circle shows 18. There is no zero error.`,
        [`Find its least count in mm.`, 0.01, `Divide pitch by 50.`, `0.50 ÷ 50 = 0.01 mm.`],
        [`Find the observed reading in mm.`, n+0.18, `Add 18 times the least count to the sleeve reading.`, `The reading is ${n}.18 mm.`]
      ];
    }],
    [8, "Use measured pitch and correct the screw gauge", "Measure pitch across several revolutions, then account for the signed closed-jaw offset in the reading.", variant => {
      const n = 2 + variant % 4;
      return [
        `The screw advances ${n} mm over ${2*n} turns. The circular scale has 50 divisions. The sleeve reads 4.00 mm and circle reads 13. Closed jaws show +0.03 mm.`,
        [`Find pitch in mm per revolution.`, 0.5, `Divide travel by revolutions.`, `Pitch is 0.50 mm per turn.`],
        [`Find corrected diameter in mm.`, 4.1, `Compute least count, obtain observed reading, then subtract the zero error.`, `4.00 + 13 × 0.01 − 0.03 = 4.10 mm.`]
      ];
    }],
    [9, "Time many oscillations", "Dividing a measured total by an exact count reduces the contribution of a bounded endpoint timing error per period.", variant => {
      const n = 2 + variant % 4;
      return [
        `A timer shows ${10*n} s for ${5*n} oscillations, with ±0.20 s uncertainty for the whole total.`,
        [`Find the period in s.`, 2, `Divide total time by the exact count.`, `${10*n}/${5*n} = 2 s.`],
        [`Find absolute uncertainty per period in s.`, 0.04/n, `Divide the timing bound by the number of oscillations.`, `0.20/${5*n} = 0.04/${n} s.`]
      ];
    }],
    [9, "Estimate pendulum g uncertainty", "In the small-angle model g = 4π²L/T². The fractional bound is approximately the length fraction plus twice the time fraction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pendulum length is ${n} m with 1% uncertainty, and its measured period has 0.5% uncertainty.`,
        [`Find the percentage contribution from period uncertainty.`, 1, `The period exponent has magnitude two.`, `2 × 0.5% = 1%.`],
        [`Find the first-order worst-case uncertainty of g in percent.`, 2, `Add the length and period contributions.`, `1% + 1% = 2%.`]
      ];
    }],
    [11, "Report resistance with a propagated error", "For resistance R = V/I, add the relative uncertainties to first order to estimate a worst-case bound.", variant => {
      const n = 2 + variant % 4;
      return [
        `A voltmeter reads ${2*n} V ±${n/10} V, and current is 0.20 A ±0.01 A.`,
        [`Find nominal resistance in ohms.`, 10*n, `Divide voltage by 0.20 A.`, `R = ${2*n} ÷ 0.20 = ${10*n} Ω.`],
        [`Find first-order worst-case absolute uncertainty in ohms.`, n, `Each input contributes 5% to the relative bound.`, `10% of ${10*n} Ω is ${n} Ω.`]
      ];
    }],
  ]
};
