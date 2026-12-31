// Original guided problems based on the transverse-wave sections of ALLEN’s Wave Theory module.
(window.KgPhysicalCourses ||= {})['p-waves-on-a-string'] = {
  name: 'Waves on a String',
  source: 'ALLEN · Wave Theory',
  lessons: [
    [3, "Start with wavelength and frequency", "A travelling periodic pattern advances one wavelength per period, so v = fλ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wave on a string has wavelength ${n} m and frequency 4 Hz.`,
        [`Find its period in s.`, 0.25, `Take the reciprocal of the frequency.`, `T = 1/4 = 0.25 s.`],
        [`Find the speed of the wave pattern in m/s.`, 4*n, `Multiply wavelength by frequency.`, `v = ${n} × 4 = ${4*n} m/s.`]
      ];
    }],
    [2, "Distinguish motion of a mark from motion of a pulse", "A small transverse wave moves along the string while a marked point moves across it.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pulse travels right at ${2*n} m/s. Over 3 s it passes a marked point, which starts and ends at its equilibrium position. Use the ideal transverse model.`,
        [`Find how far the pulse travels in m.`, 6*n, `Multiply the pattern speed by the time.`, `The pulse travels ${2*n} × 3 = ${6*n} m.`],
        [`Find the marked point’s net displacement magnitude in m.`, 0, `Compare the mark’s final and starting positions.`, `The displacement is 0 m.`]
      ];
    }],
    [4, "Read angular frequency and wavenumber", "In a sinusoidal wave, ω = 2πf and k = 2π/λ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sinusoidal wave has frequency ${2*n} Hz and wavelength 0.5 m.`,
        [`Give its angular frequency as a multiple of π rad/s.`, 4*n, `Multiply the ordinary frequency by 2π.`, `ω = ${4*n}π rad/s.`],
        [`Give the wavenumber as a multiple of π rad/m.`, 4, `Divide 2π by 0.5 m.`, `k = 4π rad/m.`]
      ];
    }],
    [6, "Read the direction from a travelling-wave equation", "A point of fixed phase for kx − ωt moves toward increasing x. For kx + ωt it moves toward decreasing x.", variant => {
      const n = 2 + variant % 4;
      return [
        `A transverse wave is written y = 0.01 sin(2πx + ${4*n}πt) m, with x in m and t in s.`,
        [`Find its wavelength in m.`, 1, `Compare the x coefficient with k = 2π/λ.`, `λ = 2π/(2π) = 1 m.`],
        [`Find signed phase velocity along x in m/s.`, -2*n, `The phase stays fixed when x decreases at ω/k.`, `The phase velocity is −${4*n}π/(2π) = −${2*n} m/s.`]
      ];
    }],
    [5, "Track a pulse without assuming a sine shape", "A right-moving profile is f(x − vt). Any fixed feature keeps x − vt constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `At t = 0, the peak of a pulse is at x = ${n} m. It then moves right without changing shape at 3 m/s.`,
        [`Find the peak position at t = 2 s in m.`, n+6, `Add speed times time to the initial peak position.`, `xpeak = ${n} + 6 = ${n+6} m.`],
        [`Find the argument x − vt at the peak at that time in m.`, n, `Subtract the shift vt from the new position.`, `The argument remains ${n} m.`]
      ];
    }],
    [5, "Find spatial phase separation", "At the same time, two points separated by Δx along a travelling wave differ in phase magnitude by 2πΔx/λ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sinusoidal wave has wavelength ${4*n} cm. Two points on the string are ${n} cm apart.`,
        [`Find their separation as a fraction of the wavelength.`, 0.25, `Divide distance by wavelength.`, `The separation is one quarter wavelength.`],
        [`Give the phase-difference magnitude as a multiple of π rad.`, 0.5, `Multiply the wavelength fraction by 2π.`, `The phase difference has magnitude π/2 rad.`]
      ];
    }],
    [5, "Connect time delay with phase", "For a wave moving right, the same phase arrives at a larger x after the travel time Δx/v.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wave with period 8 s moves right at ${n} m/s. Points A and B are ${2*n} m apart, with B to the right.`,
        [`Find the travel time from A to B in s.`, 2, `Divide point separation by pattern speed.`, `The delay is ${2*n}/${n} = 2 s.`],
        [`Give the phase lag of B as a multiple of π rad.`, 0.5, `The delay is a quarter of the period.`, `The phase lag is π/2 rad.`]
      ];
    }],
    [4, "Differentiate to find transverse particle velocity", "For y = A sin(kx − ωt), the local particle velocity is −Aω cos(kx − ωt).", variant => {
      const n = 2 + variant % 4;
      return [
        `At a marked point a wave with amplitude ${n} cm and ω = 3 rad/s has instantaneous phase zero.`,
        [`Find the mark’s displacement in cm.`, 0, `Evaluate the sine of zero.`, `y = 0 cm at that instant.`],
        [`Find signed transverse velocity in cm/s.`, -3*n, `The cosine is one and the time derivative introduces −ω.`, `vy = −${3*n} cm/s.`]
      ];
    }],
    [5, "Find acceleration at a crest", "At any fixed string coordinate, a sinusoidal travelling wave gives transverse acceleration −ω²y.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wave with amplitude ${n} mm and ω = 4 rad/s has a crest passing a marked point.`,
        [`Find the point’s transverse speed in mm/s at that instant.`, 0, `The displacement is at its local positive extreme.`, `The transverse speed is zero.`],
        [`Find signed transverse acceleration in mm/s².`, -16*n, `Use y = +A at the crest and apply −ω²y.`, `ay = −16 × ${n} = −${16*n} mm/s².`]
      ];
    }],
    [4, "Link local slope with transverse velocity", "For a shape moving to the right at speed v, ∂y/∂t = −v∂y/∂x.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wave travels in the +x direction at ${5*n} m/s. At a point its instantaneous slope ∂y/∂x is +0.2.`,
        [`Find the magnitude of the transverse particle velocity in m/s.`, n, `Multiply pattern speed by slope magnitude.`, `The magnitude is ${5*n} × 0.2 = ${n} m/s.`],
        [`Find the signed transverse velocity in m/s.`, -n, `A positive slope moving right makes displacement fall at the fixed point.`, `vy = −${n} m/s.`]
      ];
    }],
    [9, "Use tension and linear density", "For a uniform taut string in the small-slope limit, v = √(F/μ).", variant => {
      const n = 2 + variant % 4;
      return [
        `A string has tension ${9*n} N and linear mass density ${n/100} kg/m.`,
        [`Find F/μ in m²/s².`, 900, `Divide tension by mass per unit length.`, `F/μ = ${9*n}/(${n}/100) = 900 m²/s².`],
        [`Find wave speed in m/s.`, 30, `Take the positive square root.`, `v = √900 = 30 m/s.`]
      ];
    }],
    [9, "Compare how tension and density change speed", "Wave speed scales as the square root of the tension ratio divided by the linear-density ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `A string originally carries waves at ${10*n} m/s. Compare a new string at four times the original tension and nine times the original linear density.`,
        [`Find the new speed divided by the old speed.`, 2/3, `Take √(4/9).`, `The speed ratio is 2/3.`],
        [`If the driving frequency stays the same, give the new wavelength divided by the old wavelength.`, 2/3, `At fixed f, wavelength is proportional to speed.`, `The wavelength ratio is 2/3.`]
      ];
    }],
    [9, "Find linear density from a wire’s cross-section", "For a uniform wire, linear density is material density times area. At fixed tension and density, wave speed is inversely proportional to diameter.", variant => {
      const n = 2 + variant % 4;
      return [
        `A metal wire of diameter ${n} mm is replaced by a wire of the same material with double that diameter. The old wave speed was 40 m/s.`,
        [`Find the linear-density ratio, new to old.`, 4, `Doubling diameter multiplies cross-sectional area by four.`, `The mass per length becomes four times greater.`],
        [`Find the new wave speed in m/s at the same tension.`, 20, `Four times linear density halves wave speed.`, `The new speed is 20 m/s.`]
      ];
    }],
    [9, "Track reflection from a fixed end", "A displacement pulse reflects inverted at a fixed end so total displacement vanishes there.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pulse crest of height ${n} mm is ${2*n} m from a fixed end and approaches at 2 m/s.`,
        [`Find the time in s until its crest reaches the end.`, n, `Divide the distance by wave speed.`, `It reaches the end in ${2*n}/2 = ${n} s.`],
        [`Find the signed peak displacement of the separated reflected pulse in mm.`, -n, `A fixed end inverts the pulse.`, `The reflected crest becomes a trough of displacement −${n} mm.`]
      ];
    }],
    [9, "Track reflection from a free end", "An ideal free end reflects a displacement pulse without inversion so the slope at the endpoint remains zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A crest of height ${n} mm is initially ${3*n} m from a free end and travels toward it at 3 m/s.`,
        [`Find the round-trip time back to the initial location in s.`, 2*n, `The pulse covers the distance to the end and back.`, `Round-trip time is 2 × ${3*n}/3 = ${2*n} s.`],
        [`Find the signed peak displacement of the returning pulse in mm.`, n, `The free-end reflection preserves displacement sign.`, `It returns with +${n} mm peak displacement.`]
      ];
    }],
    [11, "Cross a junction without changing frequency", "At a stationary junction, transmitted and incident waves have the same frequency. Different phase speeds give different wavelengths.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two strings share a tension. The second has four times the first’s linear density. A ${5*n} Hz wave has wavelength 4 m on the first string.`,
        [`Find phase speed on the first string in m/s.`, 20*n, `Multiply the driving frequency by incident wavelength.`, `v₁ = ${5*n} × 4 = ${20*n} m/s.`],
        [`Find transmitted wavelength in m.`, 2, `The second string has half the speed, with the same frequency.`, `λ₂ = λ₁/2 = 2 m.`]
      ];
    }],
    [7, "Superpose instantaneous displacements", "In the linear limit, overlapping waves add their signed transverse displacements point by point.", variant => {
      const n = 2 + variant % 4;
      return [
        `At one point, two pulses contribute +${4*n} mm and −${n} mm at the same instant. At another point both pulses contribute −${n} mm.`,
        [`Find total displacement in mm at the first point.`, 3*n, `Add positive and negative displacements with their signs.`, `y = ${4*n} − ${n} = ${3*n} mm.`],
        [`Find total displacement in mm at the second point.`, -2*n, `Add the two equal negative contributions.`, `y = −${n} − ${n} = −${2*n} mm.`]
      ];
    }],
    [8, "Compare in-phase and out-of-phase amplitudes", "For equal frequency, in-phase amplitudes add while opposite-phase amplitudes subtract in magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two sinusoidal waves have amplitudes ${3*n} mm and ${n} mm at the same point.`,
        [`Find the combined amplitude in mm when they are in phase.`, 4*n, `Add both amplitudes.`, `A = ${3*n} + ${n} = ${4*n} mm.`],
        [`Find the combined amplitude in mm when they differ by π in phase.`, 2*n, `Subtract the smaller amplitude from the larger.`, `A = ${3*n} − ${n} = ${2*n} mm.`]
      ];
    }],
    [8, "Combine waves that are a quarter-cycle apart", "When two same-frequency components differ in phase by π/2, the resultant amplitude is the square root of the sum of squared amplitudes.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two waves on a string contribute ${3*n} mm and ${4*n} mm amplitudes at a point. The phase difference there is π/2.`,
        [`Find their resultant amplitude in mm.`, 5*n, `The phase vectors form a right triangle.`, `The 3–4–5 triangle gives amplitude ${5*n} mm.`],
        [`Find resultant amplitude squared divided by the larger component’s amplitude squared.`, 25/16, `Square the two amplitudes before forming their ratio.`, `The ratio is 25/16.`]
      ];
    }],
    [7, "Scale wave power with amplitude and frequency", "For a sinusoidal travelling wave on the same ideal string at fixed tension, average power scales as A²f².", variant => {
      const n = 2 + variant % 4;
      return [
        `A sinusoidal wave carries average power ${4*n} W. Consider changes to the driving amplitude and frequency separately.`,
        [`Find the average power in W if just the amplitude doubles.`, 16*n, `The amplitude ratio enters squared.`, `The new power is 4 × ${4*n} = ${16*n} W.`],
        [`Find average power in W if instead just the frequency halves.`, n, `The frequency ratio enters squared independently.`, `The power is ${4*n}/4 = ${n} W.`]
      ];
    }],
    [10, "Find nodes and antinodes of a standing wave", "In y = B sin(kx) cos(ωt), position amplitude vanishes where sin(kx) = 0 and peaks where its magnitude is one.", variant => {
      const n = 2 + variant % 4;
      return [
        `A standing wave has spatial factor sin(πx/${n}), with x in m. The string extends far enough for the first two nodes.`,
        [`Find the distance in m from x = 0 to the next node.`, n, `The next zero of the sine occurs when its argument equals π.`, `The next node is at ${n} m.`],
        [`Find the first antinode position in m for x > 0.`, n/2, `The first antinode is halfway between adjacent nodes.`, `It is at x = ${n}/2 m.`]
      ];
    }],
    [10, "Build a standing wave from two travellers", "Two equal opposite travelling waves can create a standing wave with twice each travelling amplitude at an antinode.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two identical opposite-moving sinusoidal waves of amplitude ${n} mm each interfere. The resulting node spacing is 0.4 m.`,
        [`Find the maximum standing-wave amplitude in mm.`, 2*n, `At an antinode the two contributions reinforce at their extremes.`, `The amplitude is ${2*n} mm.`],
        [`Find the wavelength of each travelling wave in m.`, 0.8, `Adjacent nodes are separated by half a wavelength.`, `λ = 2 × 0.4 = 0.8 m.`]
      ];
    }],
    [11, "Find the fundamental of a fixed string", "With both ends fixed, the fundamental puts nodes at the ends and fits one half-wavelength in length L.", variant => {
      const n = 2 + variant % 4;
      return [
        `A string fixed at both ends has length ${n} m and wave speed ${6*n} m/s.`,
        [`Find the fundamental wavelength in m.`, 2*n, `One half-wave spans the whole length.`, `λ₁ = 2L = ${2*n} m.`],
        [`Find the fundamental frequency in Hz.`, 3, `Divide wave speed by the fundamental wavelength.`, `f₁ = ${6*n}/${2*n} = 3 Hz.`]
      ];
    }],
    [12, "Count harmonics and loops", "The mth fixed–fixed mode fits m half-waves and has frequency mf₁.", variant => {
      const n = 2 + variant % 4;
      return [
        `A string of length ${2*n} m is fixed at both ends. Its fundamental frequency is 5 Hz and it vibrates in its fourth harmonic.`,
        [`Find the mode’s wavelength in m.`, n, `Four half-wavelengths fit into the string length.`, `λ₄ = 2 × ${2*n}/4 = ${n} m.`],
        [`Find its frequency in Hz.`, 20, `Multiply the fundamental by the harmonic number.`, `f₄ = 4 × 5 = 20 Hz.`]
      ];
    }],
    [11, "Count nodes and antinodes in a mode", "For the mth fixed–fixed mode, each of its m loops has one antinode. Include both endpoints when counting nodes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A string fixed at both ends forms ${n} identical loops in a normal mode.`,
        [`Find how many nodes there are including endpoints.`, n+1, `There is one node at each edge of the sequence of loops.`, `There are ${n+1} nodes.`],
        [`Find the number of antinodes.`, n, `There is one antinode at the centre of each loop.`, `There are ${n} antinodes.`]
      ];
    }],
    [10, "Use one fixed and one free end", "A fixed end is a node and a free end is an antinode. The allowed string lengths are odd numbers of quarter-wavelengths.", variant => {
      const n = 2 + variant % 4;
      return [
        `A string of length ${n} m has one fixed end and one ideal free end. Its wave speed is ${20*n} m/s.`,
        [`Find the fundamental frequency in Hz.`, 5, `The fundamental wavelength is 4L.`, `f₁ = ${20*n}/${4*n} = 5 Hz.`],
        [`Find the next higher normal-mode frequency in Hz.`, 15, `The next mode fits three quarter-waves, with three times the fundamental frequency.`, `The next resonance is 15 Hz.`]
      ];
    }],
    [12, "Tune a fixed string by changing tension", "At fixed length and linear density, every mode frequency scales with √F.", variant => {
      const n = 2 + variant % 4;
      return [
        `A string has fundamental frequency ${10*n} Hz. Its tension increases from 9 N to 36 N.`,
        [`Find its new fundamental frequency in Hz.`, 20*n, `The wave speed and all mode frequencies double when tension quadruples.`, `The new fundamental is ${20*n} Hz.`],
        [`Find the new third-harmonic frequency in Hz.`, 60*n, `Multiply the new fundamental by three.`, `f₃ = ${60*n} Hz.`]
      ];
    }],
    [13, "Infer tension from sonometer resonance", "For the fundamental, frequency and vibrating length give v = 2Lf. Then tension is μv².", variant => {
      const n = 2 + variant % 4;
      return [
        `A sonometer string of linear density 0.01 kg/m resonates in its fundamental at frequency ${10*n} Hz with bridge separation 0.5 m.`,
        [`Find the wave speed in m/s.`, 10*n, `Calculate 2Lf using the resonant length.`, `v = 2 × 0.5 × ${10*n} = ${10*n} m/s.`],
        [`Find the string tension in N.`, n*n, `Use F = μv².`, `F = 0.01 × (${10*n})² = ${n*n} N.`]
      ];
    }],
    [31, "Match a harmonic across two strings", "Different strings have the same resonant frequency when their harmonic number times wave speed divided by twice the length matches.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two fixed–fixed strings both have length ${n} m. The first has wave speed 12 m/s and the second 8 m/s.`,
        [`Find the second string’s harmonic number matching the first string’s second harmonic.`, 3, `At equal length, require 2 × 12 = m₂ × 8.`, `The second string uses its third harmonic.`],
        [`Find the common frequency in Hz.`, 12/n, `Divide the matched product by twice the length.`, `The common frequency is 24/${2*n} = 12/${n} Hz.`]
      ];
    }],
    [12, "Recover a string’s fundamental after cutting it", "At the same tension and linear density, reciprocal fundamental frequency is proportional to length.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform string is cut into two pieces. At the same original tension their fundamental frequencies are ${6*n} and ${3*n} Hz.`,
        [`Find the length ratio of the lower-frequency piece to the higher-frequency piece.`, 2, `Frequency is inversely proportional to length.`, `The lower-frequency piece is twice as long.`],
        [`Find the uncut string’s fundamental frequency in Hz.`, 2*n, `The original length was three times the shorter piece’s length.`, `The original fundamental is ${6*n}/3 = ${2*n} Hz.`]
      ];
    }]
  ]
};
