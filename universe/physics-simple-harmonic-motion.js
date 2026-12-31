// Original guided problems based on the ALLEN Simple Harmonic Motion exercise module.
(window.KgPhysicalCourses ||= {})['p-simple-harmonic-motion'] = {
  name: 'Simple Harmonic Motion',
  source: 'ALLEN · Simple Harmonic Motion exercises',
  lessons: [
    [42, "Start at equilibrium", "Displacement in SHM is measured from the equilibrium position. Acceleration points back toward it and equals −ω²x.", variant => {
      const n = 2 + variant % 4;
      return [
        `A slider’s equilibrium coordinate is 10 cm. It is at ${10+n} cm, with angular frequency 2 rad/s. Right is positive.`,
        [`Find its signed displacement from equilibrium in cm.`, n, `Subtract the equilibrium coordinate from the current coordinate.`, `x = ${10+n} − 10 = +${n} cm.`],
        [`Find its signed acceleration in cm/s².`, -4*n, `Multiply displacement by −ω².`, `a = −4 × ${n} = −${4*n} cm/s².`]
      ];
    }],
    [46, "Count periods and frequency", "Period is time per cycle. Frequency counts cycles per second and angular frequency is 2π times frequency.", variant => {
      const n = 2 + variant % 4;
      return [
        `An oscillator completes ${n} cycles in ${4*n} s.`,
        [`Find the period in s.`, 4, `Divide elapsed time by the number of cycles.`, `T = ${4*n}/${n} = 4 s.`],
        [`Find angular frequency as a multiple of π rad/s.`, 0.5, `Use 2π/T.`, `ω = π/2 rad/s.`]
      ];
    }],
    [42, "Read angular frequency from an equation", "Match the coefficient in ẍ + ω²x = 0 to ω², then take its square root.", variant => {
      const n = 2 + variant % 4;
      return [
        `An oscillator obeys ẍ + ${n*n}x = 0 with time in seconds.`,
        [`Find its angular frequency in rad/s.`, n, `Take the positive square root of the x coefficient.`, `ω = √${n*n} = ${n} rad/s.`],
        [`Give its period as a multiple of π s.`, 2/n, `Divide 2π by ω.`, `T = (2/${n})π s.`]
      ];
    }],
    [42, "Track a cosine oscillator from rest", "An oscillator released from the positive extreme has x = A cos(ωt).", variant => {
      const n = 2 + variant % 4;
      return [
        `An oscillator is released from +${n} cm relative to equilibrium. Its period is 8 s.`,
        [`Find its displacement in cm after 2 s.`, 0, `After one quarter of a period it has reached equilibrium.`, `x = 0 cm.`],
        [`Find its displacement in cm after 4 s.`, -n, `Half a period takes it to the opposite extreme.`, `x = −${n} cm.`]
      ];
    }],
    [42, "Read a sine oscillator at given phases", "When an oscillator starts at equilibrium moving positive, x = A sin(ωt).", variant => {
      const n = 2 + variant % 4;
      return [
        `An oscillator starts at equilibrium moving right. Its amplitude is ${2*n} cm and period is 12 s.`,
        [`Find its phase advance at 1 s as a multiple of π rad.`, 1/6, `One second is 1/12 of a cycle.`, `Phase advance is 2π/12 = π/6 rad.`],
        [`Find its signed displacement at 1 s in cm.`, n, `Use sin(π/6) = 1/2.`, `x = ${2*n}/2 = ${n} cm.`]
      ];
    }],
    [46, "Convert a time lag to a phase lag", "A full period corresponds to 2π of phase. A time lag Δt corresponds to phase lag 2πΔt/T.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two oscillators have period ${4*n} s. B passes through equilibrium heading right ${n} s after A does.`,
        [`Find the time lag as a fraction of the period.`, 0.25, `Divide the lag by the common period.`, `The lag is ${n}/${4*n} = 1/4 of a period.`],
        [`Give the phase lag as a multiple of π rad.`, 0.5, `Multiply the period fraction by 2π.`, `B lags A by π/2 rad.`]
      ];
    }],
    [42, "Read velocity and acceleration at equilibrium", "SHM speed peaks at equilibrium, where the restoring acceleration vanishes.", variant => {
      const n = 2 + variant % 4;
      return [
        `An oscillator of amplitude ${n} m and angular frequency 3 rad/s crosses equilibrium heading right.`,
        [`Find its signed velocity in m/s.`, 3*n, `At equilibrium its speed is Aω, with the stated direction.`, `v = +${3*n} m/s.`],
        [`Find its signed acceleration in m/s².`, 0, `Use a = −ω²x with x = 0.`, `a = 0 m/s².`]
      ];
    }],
    [46, "Read velocity and acceleration at turning points", "At an extreme the velocity is zero, while the acceleration magnitude is maximum.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mass oscillates with amplitude ${n} cm and angular frequency 4 rad/s. It is at the left extreme.`,
        [`Find its signed velocity in cm/s.`, 0, `At a turning point the velocity changes sign through zero.`, `v = 0 cm/s.`],
        [`Find its signed acceleration in cm/s², with right positive.`, 16*n, `The displacement is −${n} cm. Use a = −ω²x.`, `a = −16 × (−${n}) = +${16*n} cm/s².`]
      ];
    }],
    [57, "Find speed partway through the motion", "The SHM speed obeys v² = ω²(A² − x²). Direction needs separate information.", variant => {
      const n = 2 + variant % 4;
      return [
        `A slider has amplitude ${5*n} cm and angular frequency 2 rad/s. It is at +${3*n} cm and moving left.`,
        [`Find its speed in cm/s.`, 8*n, `The remaining square root is √(A² − x²) = ${4*n} cm.`, `Speed is 2 × ${4*n} = ${8*n} cm/s.`],
        [`Find its signed velocity in cm/s.`, -8*n, `Use the stated direction of motion.`, `The signed velocity is −${8*n} cm/s.`]
      ];
    }],
    [42, "Solve amplitude from initial position and velocity", "Position and velocity specify a unique SHM state when ω is known. A² = x² + (v/ω)².", variant => {
      const n = 2 + variant % 4;
      return [
        `At t = 0, a slider has x = +${3*n} cm and v = +${8*n} cm/s. Its angular frequency is 2 rad/s.`,
        [`Find v/ω in cm at that instant.`, 4*n, `Divide the initial velocity by angular frequency.`, `v/ω = ${4*n} cm.`],
        [`Find the amplitude in cm.`, 5*n, `Combine the two lengths by the 3–4–5 relation.`, `A = √((${3*n})² + (${4*n})²) = ${5*n} cm.`]
      ];
    }],
    [47, "Find a travel time from a phase change", "Between equilibrium and the positive extreme, use the increasing sine branch when the oscillator moves towards positive displacement.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle starts from equilibrium moving right. Its period is ${12*n} s.`,
        [`Find the first phase at x = A/2 as a multiple of π rad.`, 1/6, `Use the first angle with sine equal to 1/2.`, `The phase is π/6 rad.`],
        [`Find the time from x = A/2 to the positive extreme during that same swing in s.`, 2*n, `The extreme is at π/2. The phase difference is π/3, one sixth of a cycle.`, `The time is ${12*n}/6 = ${2*n} s.`]
      ];
    }],
    [43, "Find the stiffness from a mass and frequency", "For an ideal horizontal mass–spring oscillator, ω² = k/m.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block oscillates on a smooth table with angular frequency 4 rad/s.`,
        [`Find the spring constant in N/m.`, 16*n, `Multiply mass by ω².`, `k = ${n} × 16 = ${16*n} N/m.`],
        [`Find the new angular frequency in rad/s if mass quadruples with the same spring.`, 2, `Angular frequency scales as 1/√m.`, `It halves to 2 rad/s.`]
      ];
    }],
    [45, "Split the oscillator’s energy", "In undamped spring SHM, the total is ½kA² and the potential relative to equilibrium is ½kx².", variant => {
      const n = 2 + variant % 4;
      return [
        `A spring of stiffness ${2*n} N/m oscillates with amplitude 0.5 m. The block passes x = 0.3 m from equilibrium.`,
        [`Find the total oscillation energy in J.`, 0.25*n, `Use half the stiffness times amplitude squared.`, `E = ½ × ${2*n} × 0.25 = ${n}/4 J.`],
        [`Find the kinetic energy there in J.`, 0.16*n, `Subtract the potential ½k × 0.3².`, `K = ${n} × (0.25 − 0.09) = 0.16 × ${n} J.`]
      ];
    }],
    [45, "Find where energy is shared equally", "Equal kinetic and potential energy means the potential is half of the total. The displacement magnitude is A/√2.", variant => {
      const n = 2 + variant % 4;
      return [
        `An oscillator has total energy ${4*n} J and amplitude 4 cm.`,
        [`Find the kinetic energy in J at a point where potential and kinetic energy are equal.`, 2*n, `Split the total energy in half.`, `K = ${2*n} J.`],
        [`Find the squared displacement in cm² at that point.`, 8, `Equate x²/A² to one half.`, `x² = 4²/2 = 8 cm².`]
      ];
    }],
    [43, "Infer spring stiffness from two load readings", "The unloaded length cancels when a spring’s length change is compared between two static loads.", variant => {
      const n = 2 + variant % 4;
      return [
        `A light spring is ${20+n} cm long under 2 N and ${24+n} cm long under 6 N in its linear range.`,
        [`Find its stiffness in N/m.`, 100, `Divide the 4 N force difference by the 0.04 m length difference.`, `k = 4/0.04 = 100 N/m.`],
        [`Find its unloaded length in cm.`, 18+n, `From the first reading subtract the extension 2/100 m = 2 cm.`, `Its unloaded length is ${20+n} − 2 = ${18+n} cm.`]
      ];
    }],
    [48, "Shift the equilibrium of a vertical spring", "Gravity shifts the spring’s static extension by mg/k. Around that shifted point, its angular frequency is still √(k/m).", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg mass hangs from a light spring of stiffness ${100*n} N/m. Use g = 10 m/s².`,
        [`Find its equilibrium extension in cm.`, 10, `Set the spring’s upward force equal to weight.`, `ΔL = ${10*n}/${100*n} m = 10 cm.`],
        [`Find its small-oscillation angular frequency in rad/s.`, 10, `Use √(k/m) about the shifted equilibrium.`, `ω = √100 = 10 rad/s.`]
      ];
    }],
    [48, "Release a mass from a vertical spring’s natural length", "Releasing from rest makes the release point an extreme. The opposite extreme is equally far from the shifted equilibrium.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mass of ${n} kg is released from rest at a vertical spring’s natural length. The spring stiffness is ${200*n} N/m and g = 10 m/s².`,
        [`Find its oscillation amplitude in cm.`, 5, `The release point is one static extension from equilibrium.`, `A = mg/k = 0.05 m = 5 cm.`],
        [`Find the first maximum extension from natural length in cm.`, 10, `Add equilibrium extension and amplitude.`, `Maximum extension is 5 + 5 = 10 cm.`]
      ];
    }],
    [46, "Combine springs in series", "Series springs carry equal force and their extensions add, so their reciprocal stiffnesses add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two light springs of stiffness ${4*n} and ${12*n} N/m connect a wall to a ${3*n} kg mass in series. The surface is smooth.`,
        [`Find the equivalent stiffness in N/m.`, 3*n, `Use the inverse of 1/k₁ + 1/k₂.`, `keq = (${4*n} × ${12*n})/${16*n} = ${3*n} N/m.`],
        [`Find the angular frequency in rad/s.`, 1, `Divide the equivalent stiffness by the mass before taking the square root.`, `ω = √(${3*n}/${3*n}) = 1 rad/s.`]
      ];
    }],
    [46, "Combine springs in parallel", "Parallel springs with a shared end displacement exert forces that add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two light springs of stiffness ${3*n} and ${6*n} N/m are attached in parallel to a ${n} kg mass on a smooth track.`,
        [`Find the equivalent stiffness in N/m.`, 9*n, `Add the two stiffnesses because the two extensions are equal.`, `keq = ${9*n} N/m.`],
        [`Find the angular frequency in rad/s.`, 3, `Take the square root of keq/m.`, `ω = √9 = 3 rad/s.`]
      ];
    }],
    [43, "Analyse two moving masses joined by a spring", "For free translation with a single internal spring, its extension obeys SHM with reduced mass μ = m₁m₂/(m₁ + m₂).", variant => {
      const n = 2 + variant % 4;
      return [
        `Masses ${n} kg and ${3*n} kg on a smooth track are joined by a spring of stiffness ${12*n} N/m.`,
        [`Find the reduced mass in kg.`, 0.75*n, `Multiply the masses and divide by their sum.`, `μ = (${n} × ${3*n})/${4*n} = ${3*n}/4 kg.`],
        [`Find the angular frequency of the extension in rad/s.`, 4, `Use ω = √(k/μ) for the relative motion.`, `ω = √16 = 4 rad/s.`]
      ];
    }],
    [44, "Scale a simple pendulum’s period", "For small swings, T = 2π√(L/g).", variant => {
      const n = 2 + variant % 4;
      return [
        `A small-angle pendulum of length ${n} m has period T₀ at a fixed location.`,
        [`Find the new period divided by T₀ if length is quadrupled.`, 2, `Take the square root of the length ratio.`, `The period doubles.`],
        [`Find the new frequency divided by the original frequency after quadrupling length.`, 0.5, `Frequency is inversely proportional to period.`, `The frequency becomes half its original value.`]
      ];
    }],
    [44, "Use a pendulum in an accelerating lift", "An upward-accelerating lift gives effective g + a for a supported pendulum. Use only small swings.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pendulum of length ${n} m hangs in a lift accelerating upward at 2.5 m/s². Take g = 10 m/s².`,
        [`Find effective gravity in m/s².`, 12.5, `An upward lift acceleration adds to downward effective gravity.`, `geff = 10 + 2.5 = 12.5 m/s².`],
        [`Find its period squared divided by its stationary period squared.`, 0.8, `The square of period scales inversely with effective gravity.`, `T²/Tstationary² = 10/12.5 = 0.8.`]
      ];
    }],
    [45, "Find the period of a physical pendulum", "The small-angle restoring torque about the pivot is approximately −mgdθ. Hence ω² = mgd/Ipivot.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mass distribution of total mass ${n} kg is pivoted 0.4 m above its centre of mass. Its moment of inertia about the pivot is ${n} kg·m². Use g = 10 m/s².`,
        [`Find the small-angle restoring torque coefficient in N·m/rad.`, 4*n, `Multiply mass, gravity and pivot-to-centre distance.`, `mgd = ${n} × 10 × 0.4 = ${4*n} N·m/rad.`],
        [`Find the angular frequency in rad/s.`, 2, `Divide the restoring coefficient by pivot inertia before taking the square root.`, `ω = √(${4*n}/${n}) = 2 rad/s.`]
      ];
    }],
    [45, "Read local stiffness from a potential well", "Near a stable minimum, the quadratic part of potential energy sets the SHM stiffness. Higher-order terms can be neglected for sufficiently small motions.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mass of ${n} kg is near x = 2 m in the potential U(x) = ${2*n}(x − 2)² + (x − 2)⁴ J, with x in metres.`,
        [`Find the equilibrium coordinate in m.`, 2, `Both even-power terms reach their minimum together.`, `The minimum is x = 2 m.`],
        [`Find the small-oscillation angular frequency in rad/s.`, 2, `The quadratic coefficient is k/2. The quartic term has zero curvature at equilibrium.`, `k = ${4*n} N/m, so ω = √4 = 2 rad/s.`]
      ];
    }],
    [45, "Add a sine and cosine at one frequency", "Two same-frequency sine and cosine components combine into one SHM with amplitude given by the coefficient vector magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A displacement is x(t) = ${3*n} sin(2t) + ${4*n} cos(2t) cm, with time in seconds.`,
        [`Find its amplitude in cm.`, 5*n, `Use the square root of the sum of squared coefficients.`, `A = ${5*n} cm.`],
        [`Find its maximum speed in cm/s.`, 10*n, `Multiply the combined amplitude by angular frequency.`, `vmax = 2 × ${5*n} = ${10*n} cm/s.`]
      ];
    }],
    [49, "Recognise an in-phase projection", "Two perpendicular components with the same phase stay in a fixed ratio and trace SHM along a straight line.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle has x = ${3*n} sin(2t) cm and y = ${4*n} sin(2t) cm, with time in seconds.`,
        [`Find the slope y/x when x is nonzero.`, 4/3, `The sine factor cancels.`, `The line has slope 4/3.`],
        [`Find the amplitude along the line in cm.`, 5*n, `Use the magnitude of the vector formed by the two amplitudes.`, `Aline = ${5*n} cm.`]
      ];
    }],
    [55, "Check whether static friction can carry a block", "A block on a horizontally oscillating platform needs a peak friction force mω²A. The no-slip condition is ω²A ≤ μsg.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg block sits on a platform oscillating horizontally at 2 rad/s. Use μs = 0.2 and g = 10 m/s².`,
        [`Find the maximum available static friction magnitude in N.`, 2*n, `Multiply μs by the block’s weight.`, `fmax = 0.2 × ${10*n} = ${2*n} N.`],
        [`Find the largest amplitude in m without slip.`, 0.5, `Set the required peak acceleration equal to μsg.`, `Amax = 2/4 = 0.5 m.`]
      ];
    }],
    [48, "Check whether a vertically moving platform keeps contact", "At the upper extreme, the platform accelerates downward at ω²A and the normal force is at its minimum.", variant => {
      const n = 2 + variant % 4;
      return [
        `A platform has amplitude 0.5 m and angular frequency 4 rad/s. A ${n} kg block starts in contact and follows the platform. Use g = 10 m/s².`,
        [`Find the peak downward acceleration magnitude in m/s².`, 8, `Use ω²A.`, `amax = 16 × 0.5 = 8 m/s².`],
        [`Find the minimum normal force in N.`, 2*n, `At the top, with up positive, N − mg = −mω²A.`, `Nmin = ${n} × (10 − 8) = ${2*n} N, so contact can persist.`]
      ];
    }],
    [48, "Find a buoyant restoring force", "For a floating cylinder of constant horizontal area A, a small extra immersion y increases buoyant force by ρgAy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A floating cylinder of mass ${n} kg has horizontal area ${n/100} m². Take water density 1000 kg/m³ and g = 10 m/s². Neglect fluid drag and added mass.`,
        [`Find the effective vertical spring constant in N/m.`, 100*n, `The increase in buoyant force per metre is ρgA.`, `keff = 1000 × 10 × ${n}/100 = ${100*n} N/m.`],
        [`Find the small-oscillation angular frequency in rad/s.`, 10, `Use √(keff/m).`, `ω = √100 = 10 rad/s.`]
      ];
    }],
    [51, "Recompute amplitude after a sticking collision", "Use momentum across the short impact. Afterward match the new initial position and speed to the new oscillator.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg mass attached to a horizontal spring of stiffness ${8*n} N/m sits still at equilibrium. A second ${n} kg mass arrives at 4 m/s along the track and sticks. The track is smooth.`,
        [`Find the shared speed just after collision in m/s.`, 2, `The total moving mass is twice the incoming mass.`, `Momentum conservation gives v = 4/2 = 2 m/s.`],
        [`Find the amplitude of later oscillations in m.`, 1, `The new angular frequency is √(${8*n}/${2*n}) = 2 rad/s. At equilibrium v = ωA.`, `A = 2/2 = 1 m.`]
      ];
    }]
  ]
};
