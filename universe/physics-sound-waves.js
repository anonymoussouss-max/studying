// Original guided problems based on the acoustic sections of ALLEN’s Wave Theory module.
(window.KgPhysicalCourses ||= {})['p-sound-waves'] = {
  name: 'Sound Waves',
  source: 'ALLEN · Wave Theory',
  lessons: [
    [13, "Start with travelling compressions", "Sound in air is longitudinal. A compression travels through air even though the air particles oscillate locally.", variant => {
      const n = 2 + variant % 4;
      return [
        `In still air a tone has frequency ${100*n} Hz. Take sound speed to be 340 m/s.`,
        [`Find the period in s.`, 1/(100*n), `Take the reciprocal of the frequency.`, `T = 1/${100*n} s.`],
        [`Find the spacing between consecutive compressions in m.`, 3.4/n, `The spacing is one wavelength, v/f.`, `λ = 340/${100*n} = 3.4/${n} m.`]
      ];
    }],
    [13, "Use density and bulk modulus in a liquid", "Sound speed in a liquid is the square root of bulk modulus divided by density.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model liquid has density ${1000*n} kg/m³ and adiabatic bulk modulus ${n} GPa.`,
        [`Find B/ρ in m²/s².`, 1000000, `Convert GPa to Pa before dividing.`, `B/ρ = 10⁶ m²/s².`],
        [`Find the sound speed in m/s.`, 1000, `Take the square root of the modulus-to-density ratio.`, `v = 1000 m/s.`]
      ];
    }],
    [14, "Use the adiabatic correction for gas sound speed", "For an ideal gas, the acoustic bulk modulus is γP. Thus v² = γP/ρ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A gas has γ = 1.4, absolute pressure ${100*n} kPa, and density ${n} kg/m³.`,
        [`Find its acoustic bulk modulus in kPa.`, 140*n, `Multiply the absolute pressure by γ.`, `B = 1.4 × ${100*n} = ${140*n} kPa.`],
        [`Find the sound speed squared in m²/s².`, 140000, `Convert bulk modulus to Pa, then divide by density.`, `v² = ${140000*n}/${n} = 140000 m²/s².`]
      ];
    }],
    [14, "Change the sound speed by heating", "For a fixed ideal gas composition and γ, sound speed is proportional to the square root of absolute temperature.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 250 K the sound speed in a model gas is ${40*n} m/s. Its temperature rises to 360 K.`,
        [`Find the ratio of final to initial sound speed.`, 1.2, `Take the square root of 360/250.`, `The ratio is √1.44 = 1.2.`],
        [`Find the new sound speed in m/s.`, 48*n, `Multiply the initial speed by 1.2.`, `v₂ = ${48*n} m/s.`]
      ];
    }],
    [15, "Compare gases at the same temperature", "At equal γ and temperature, acoustic speed scales as 1/√M.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two ideal gases have equal γ and equal temperature. Gas A has molar mass 4 g/mol and sound speed ${80*n} m/s. Gas B has molar mass 16 g/mol.`,
        [`Find the ratio of sound speeds, B to A.`, 0.5, `Take the square root of MA/MB.`, `The ratio is √(4/16) = 1/2.`],
        [`Find the speed in gas B in m/s.`, 40*n, `Multiply gas A speed by one half.`, `vB = ${40*n} m/s.`]
      ];
    }],
    [22, "Read pressure from the displacement gradient", "In a small travelling sound wave, excess pressure equals minus the acoustic bulk modulus times the longitudinal displacement gradient.", variant => {
      const n = 2 + variant % 4;
      return [
        `At one instant the displacement gradient is −${n} × 10⁻⁵. The acoustic bulk modulus is 100 kPa.`,
        [`Find the signed longitudinal strain as a multiple of 10⁻⁵.`, -n, `The displacement gradient is the strain.`, `The strain is −${n} × 10⁻⁵, indicating compression.`],
        [`Find signed excess pressure in Pa.`, n, `Use −B times the strain and convert kPa to Pa.`, `The pressure rise is +${n} Pa.`]
      ];
    }],
    [22, "Connect pressure amplitude to particle speed", "For a plane progressive sound wave, pressure amplitude equals ρc times the particle-speed amplitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A progressive wave in a medium with ρc = 400 Pa·s/m has pressure amplitude ${2*n} Pa.`,
        [`Find the particle-speed amplitude in m/s.`, n/200, `Divide pressure amplitude by the acoustic impedance ρc.`, `The amplitude is ${2*n}/400 = ${n}/200 m/s.`],
        [`Find the pressure amplitude in Pa if the particle-speed amplitude triples.`, 6*n, `At fixed acoustic impedance, pressure amplitude scales linearly.`, `It becomes ${6*n} Pa.`]
      ];
    }],
    [23, "Measure distance with an echo", "Echo delay counts both the outgoing and returning travel times.", variant => {
      const n = 2 + variant % 4;
      return [
        `A short pulse in still air comes back after ${n/10} s. Take sound speed as 340 m/s.`,
        [`Find the total path length in m.`, 34*n, `Multiply sound speed by the round-trip delay.`, `The total path is 340 × ${n}/10 = ${34*n} m.`],
        [`Find the reflector distance in m.`, 17*n, `Half of the path is the outbound trip.`, `The reflector is ${17*n} m away.`]
      ];
    }],
    [23, "Compare sound intensity levels", "A level difference of 10 log₁₀(I₂/I₁) measures the intensity ratio in decibels.", variant => {
      const n = 2 + variant % 4;
      return [
        `A meter initially reads ${40+5*n} dB. Intensity is increased by a factor of 100.`,
        [`Find the increase in dB.`, 20, `Take 10 times the base-ten logarithm of 100.`, `The increase is 20 dB.`],
        [`Find the final reading in dB.`, 60+5*n, `Add this increase to the starting reading.`, `The final reading is ${60+5*n} dB.`]
      ];
    }],
    [23, "Convert an absolute reading to intensity", "For sound level β, the intensity ratio I/I₀ is 10^(β/10).", variant => {
      const n = 2 + variant % 4;
      return [
        `Take I₀ = 10⁻¹² W/m². A sound has intensity ${n} × 10⁻⁸ W/m². A second sound alone is 20 dB lower.`,
        [`Give the first intensity divided by I₀.`, 10000*n, `Divide ${n} × 10⁻⁸ by 10⁻¹².`, `I₁/I₀ = ${10000*n}.`],
        [`Give the second intensity as a multiple of 10⁻¹⁰ W/m².`, n, `A 20 dB decrease divides intensity by 100.`, `I₂ = ${n} × 10⁻¹⁰ W/m².`]
      ];
    }],
    [7, "Follow spherical intensity spreading", "For an isotropic point source without absorption, intensity scales as 1/r².", variant => {
      const n = 2 + variant % 4;
      return [
        `At distance ${n} m from a point source its intensity is 90 μW/m².`,
        [`Find the intensity at distance ${3*n} m in μW/m².`, 10, `Tripling distance divides intensity by nine.`, `I₂ = 90/9 = 10 μW/m².`],
        [`Find the amplitude ratio of pressure at the farther point to pressure at the nearer point in the same medium.`, 1/3, `Intensity scales as pressure amplitude squared.`, `The pressure amplitude ratio is √(1/9) = 1/3.`]
      ];
    }],
    [8, "Compare constructive and destructive sound interference", "For two coherent sound pressures in the same medium, amplitudes add with phase and intensity is proportional to the squared resultant amplitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two coherent sources have pressure amplitudes ${3*n} and ${n} Pa at a microphone.`,
        [`Find the pressure amplitude in Pa when they are in phase.`, 4*n, `Add the two positive amplitude magnitudes.`, `pmax = ${4*n} Pa.`],
        [`Find the ratio of maximum to minimum intensity as their phase difference varies.`, 4, `At opposite phase the pressure amplitude is ${2*n} Pa.`, `The intensity ratio is (${4*n}/${2*n})² = 4.`]
      ];
    }],
    [20, "Count beats from two nearby frequencies", "Beat frequency is the absolute difference of the two source frequencies.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two steady sources at ${200+10*n} Hz and ${204+10*n} Hz are heard together.`,
        [`Find the beat frequency in Hz.`, 4, `Subtract the lower source frequency from the higher one.`, `The difference is 4 Hz.`],
        [`Find the time between successive loud maxima in s.`, 0.25, `The beat period is the reciprocal of beat frequency.`, `Successive maxima are 1/4 s apart.`]
      ];
    }],
    [21, "Resolve which tuning fork was higher", "A beat rate alone gives two candidate frequencies. A known change in the unknown fork can determine the correct one.", variant => {
      const n = 2 + variant % 4;
      return [
        `A reference fork vibrates at ${300+10*n} Hz. An unknown fork gives 6 beats per second. Adding a small mass to the unknown lowers its frequency by 2 Hz and the beat rate falls.`,
        [`Find the unknown’s original frequency in Hz.`, 306+10*n, `Lowering a fork already below the reference would widen the gap. Here the original unknown was above.`, `Its original frequency was ${300+10*n} + 6 = ${306+10*n} Hz.`],
        [`Find the new beat rate in Hz.`, 4, `The unknown has shifted 2 Hz closer to the reference.`, `The new beat rate is 6 − 2 = 4 Hz.`]
      ];
    }],
    [17, "Find the fundamental of an open pipe", "An ideal open end is a displacement antinode and pressure node. An open–open fundamental fits one half-wave.", variant => {
      const n = 2 + variant % 4;
      return [
        `An open–open pipe has effective length ${n/2} m. Take sound speed as 340 m/s.`,
        [`Find the fundamental wavelength in m.`, n, `Use λ₁ = 2Leff.`, `Its fundamental wavelength is ${n} m.`],
        [`Find its fundamental frequency in Hz.`, 340/n, `Divide sound speed by the fundamental wavelength.`, `f₁ = 340/${n} Hz.`]
      ];
    }],
    [16, "Find the fundamental of a closed pipe", "A closed end is a displacement node and pressure antinode. An ideal closed–open pipe fits one quarter-wave in its fundamental.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pipe closed at one end has effective length ${n/4} m. Sound speed is 340 m/s.`,
        [`Find the fundamental wavelength in m.`, n, `Use λ₁ = 4Leff.`, `The wavelength is ${n} m.`],
        [`Find its first overtone in Hz.`, 1020/n, `The next allowed mode is the third harmonic in a closed–open pipe.`, `f₃ = 3 × 340/${n} = 1020/${n} Hz.`]
      ];
    }],
    [17, "Compare harmonics after closing one end", "Open–open modes include all integer multiples of the fundamental. Closing one end halves the fundamental at equal effective length and leaves odd multiples of the new fundamental.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a certain effective length an open–open pipe has fundamental ${40*n} Hz. Compare a closed–open pipe of the same effective length.`,
        [`Find the closed–open fundamental in Hz.`, 20*n, `The fundamental wavelength doubles at the same length.`, `The new fundamental is ${20*n} Hz.`],
        [`Find the first overtone of the closed–open pipe in Hz.`, 60*n, `Its first overtone is the third harmonic.`, `The first overtone is 3 × ${20*n} = ${60*n} Hz.`]
      ];
    }],
    [38, "Locate a pressure antinode between open ends", "In an open–open fundamental, both open ends are pressure nodes and there is a pressure antinode at the midpoint.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal open pipe of length ${n} m vibrates in its fundamental. Set x = 0 at the left end.`,
        [`Find the first pressure antinode’s x coordinate in m.`, n/2, `The fundamental fits half a wavelength, so its midpoint is one quarter wavelength from either end.`, `The pressure antinode is at ${n}/2 m.`],
        [`Find the distance between the two pressure nodes in m.`, n, `The pressure nodes are the two open ends in this mode.`, `Their separation is ${n} m.`]
      ];
    }],
    [20, "Use the spacing of two resonance lengths", "Consecutive resonances in a closed–open tube differ in air-column length by λ/2, even with a common end correction.", variant => {
      const n = 2 + variant % 4;
      return [
        `At fixed frequency 200 Hz, the first two measured air-column lengths differ by ${4*n} cm in a model gas.`,
        [`Find the wavelength in cm.`, 8*n, `Double the resonance length difference.`, `λ = ${8*n} cm.`],
        [`Find the sound speed in m/s.`, 16*n, `Convert the wavelength to metres and multiply by frequency.`, `v = 200 × ${8*n}/100 = ${16*n} m/s.`]
      ];
    }],
    [20, "Recover the open-end correction", "In a closed–open tube, L₁ + e = λ/4 and L₂ + e = 3λ/4 when the open-end correction is the same.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a fixed driving frequency, the first and second measured resonance lengths are ${4*n-1} cm and ${12*n-1} cm.`,
        [`Find the wavelength in cm.`, 16*n, `Use λ = 2(L₂ − L₁).`, `λ = 2 × ${8*n} = ${16*n} cm.`],
        [`Find the end correction in cm.`, 1, `Subtract L₁ from λ/4.`, `e = ${4*n} − ${4*n-1} = 1 cm.`]
      ];
    }],
    [18, "Infer the fundamental from successive resonance frequencies", "Successive odd harmonics of a closed–open pipe differ by twice its fundamental.", variant => {
      const n = 2 + variant % 4;
      return [
        `Three successive closed–open resonances occur at ${50*n}, ${70*n} and ${90*n} Hz.`,
        [`Find the fundamental frequency in Hz.`, 10*n, `Take half the spacing between adjacent resonances.`, `f₁ = ${20*n}/2 = ${10*n} Hz.`],
        [`Find the harmonic number of the lowest listed resonance.`, 5, `Divide that resonance frequency by f₁.`, `The lowest listed frequency is the fifth harmonic.`]
      ];
    }],
    [24, "Move the source toward a stationary listener", "A moving source changes crest spacing. In still air, a source approaching a stationary listener gives λahead = (c − vs)/f.", variant => {
      const n = 2 + variant % 4;
      return [
        `In still air, c = 340 m/s. A source of frequency ${50*n} Hz moves at 40 m/s straight toward a stationary listener.`,
        [`Find the forward wavelength in m.`, 6/n, `The source closes 40 m of separation per second, leaving one second’s wave train in 300 m.`, `λahead = 300/${50*n} = 6/${n} m.`],
        [`Find the observed frequency in Hz.`, 170*n/3, `The listener is stationary, so wavefronts pass at c/λahead.`, `f′ = 340/(6/${n}) = ${170*n}/3 Hz.`]
      ];
    }],
    [24, "Move the source away from a stationary listener", "Behind a receding source, wavelength is stretched by the source’s displacement between emissions.", variant => {
      const n = 2 + variant % 4;
      return [
        `In still air, c = 330 m/s. A source of frequency ${120*n} Hz moves directly away from a stationary listener at 30 m/s.`,
        [`Find the observed frequency divided by the emitted frequency.`, 11/12, `Use c/(c + vs) for a receding source.`, `The ratio is 330/360 = 11/12.`],
        [`Find the observed frequency in Hz.`, 110*n, `Multiply the given emitted frequency by 11/12.`, `The listener hears ${110*n} Hz.`]
      ];
    }],
    [25, "Move the listener toward a stationary source", "In still air, moving the listener changes the rate of crossing crests. The spacing remains c/f because the source is stationary.", variant => {
      const n = 2 + variant % 4;
      return [
        `A stationary source emits ${100*n} Hz in air with c = 320 m/s. The listener moves toward it at 32 m/s.`,
        [`Find the crest-crossing speed relative to the listener in m/s.`, 352, `The listener moves against the approaching crests.`, `The relative speed is 320 + 32 = 352 m/s.`],
        [`Find observed frequency in Hz.`, 110*n, `Multiply source frequency by (c + vo)/c.`, `The frequency is 352/320 × ${100*n} = ${110*n} Hz.`]
      ];
    }],
    [25, "Move the listener away from a stationary source", "Moving with the outgoing wavefronts reduces the rate at which they pass the ear.", variant => {
      const n = 2 + variant % 4;
      return [
        `A stationary emitter produces ${50*n} Hz in air with c = 300 m/s. The listener moves away at 60 m/s.`,
        [`Find observed frequency divided by emitted frequency.`, 0.8, `The relative wave speed is 300 − 60 = 240 m/s.`, `The ratio is 240/300 = 0.8.`],
        [`Find observed frequency in Hz.`, 40*n, `Multiply the original frequency by 0.8.`, `The listener hears ${40*n} Hz.`]
      ];
    }],
    [26, "Move both source and listener toward each other", "Use the source motion in the wavelength and the listener motion in the rate of crossing that wavelength.", variant => {
      const n = 2 + variant % 4;
      return [
        `In still air with c = 330 m/s, a ${50*n} Hz source moves toward a listener at 30 m/s and the listener moves toward the source at 30 m/s.`,
        [`Find the wavelength between them in m.`, 6/n, `The source produces wavefronts spaced by (330 − 30)/f.`, `λ = 300/${50*n} = 6/${n} m.`],
        [`Find observed frequency in Hz.`, 60*n, `The listener crosses crests at 330 + 30 = 360 m/s relative to them.`, `f′ = 360/(6/${n}) = ${60*n} Hz.`]
      ];
    }],
    [27, "Find source speed from a measured shift", "For a source approaching a stationary observer in still air, f′/f = c/(c − vs).", variant => {
      const n = 2 + variant % 4;
      return [
        `A stationary listener hears ${11*n} × 10 Hz from a source emitting ${10*n} × 10 Hz that approaches along the line of sight. Sound speed is 330 m/s.`,
        [`Find the observed-to-emitted frequency ratio.`, 1.1, `Divide the observed value by the emitted value.`, `The ratio is 11/10.`],
        [`Find the source speed in m/s.`, 30, `Solve 11/10 = 330/(330 − vs).`, `330 − vs = 300 m/s, giving vs = 30 m/s.`]
      ];
    }],
    [28, "Separate wind from source motion", "Uniform wind changes ground-frame wave speed. When both endpoints are stationary on the ground, a steady wind alone does not change the observed frequency.", variant => {
      const n = 2 + variant % 4;
      return [
        `A stationary source sends ${20*n} Hz sound directly downwind to a stationary microphone. Sound speed relative to the air is 330 m/s and the wind is 10 m/s.`,
        [`Find the ground-frame wave speed downwind in m/s.`, 340, `Add the air velocity along the direction of travel.`, `The wavefronts move at 340 m/s relative to the ground.`],
        [`Find the observed frequency in Hz.`, 20*n, `The wavelength is 340/f and the microphone sees crests pass at 340 m/s.`, `Those factors cancel, so the observed frequency is ${20*n} Hz.`]
      ];
    }],
    [26, "Apply Doppler twice to a moving reflector", "A reflector receives crests as a moving listener, then acts like a moving source for the reflected wave.", variant => {
      const n = 2 + variant % 4;
      return [
        `A stationary transducer emits ${30*n} kHz toward a plane reflector approaching it at 30 m/s. Take c = 330 m/s in still air.`,
        [`Find the frequency incident on the moving reflector in kHz in its frame.`, 360*n/11, `As a moving listener it receives f × (330 + 30)/330.`, `The frequency in its frame is ${360*n}/11 kHz.`],
        [`Find the reflected frequency received back at the transducer in kHz.`, 36*n, `The approaching reflector then gives another factor 330/(330 − 30).`, `The product of factors is 360/300 = 1.2, so the echo is ${36*n} kHz.`]
      ];
    }],
    [28, "Read a moving emitter’s echo from a fixed wall", "A wall at rest preserves the frequency it receives. A moving emitter can hear that reflected frequency with a second Doppler shift.", variant => {
      const n = 2 + variant % 4;
      return [
        `An emitter that also listens travels at 20 m/s toward a fixed wall and emits ${16*n} kHz. Sound speed is 340 m/s in still air.`,
        [`Find the frequency received by the wall in kHz.`, 17*n, `The wall is stationary and the source approaches, so use factor 340/(340 − 20).`, `The wall receives ${17*n} kHz.`],
        [`Find the echo frequency at the moving emitter in kHz.`, 18*n, `The emitter approaches wavefronts returning from the fixed wall. Multiply by (340 + 20)/340.`, `The echo received back is ${18*n} kHz.`]
      ];
    }]
  ]
};
