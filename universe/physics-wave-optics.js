// Original guided problems based on ALLEN’s interference, diffraction and polarisation modules.
(window.KgPhysicalCourses ||= {})['p-wave-optics'] = {
  name: 'Wave Optics',
  source: 'ALLEN · Wave Optics',
  lessons: [
    [3, "Read phase on a wavefront", "A wavefront connects points of equal phase. For propagation in a uniform isotropic medium, rays are normal to wavefronts.", variant => {
      const n = 2 + variant % 4;
      return [
        `A point source produces concentric spherical wavefronts of wavelength ${n} cm in a teaching model.`,
        [`Find the phase difference in degrees for two different points on the same wavefront.`, 0, `One wavefront is one equal-phase surface.`, `Their phase difference is 0°.`],
        [`Find the shortest radial distance in cm between adjacent wavefronts drawn one full cycle apart.`, n, `One full phase cycle in space corresponds to a wavelength.`, `The distance is ${n} cm.`]
      ];
    }],
    [2, "Advance a wavefront with Huygens’ construction", "After time Δt, each secondary wavelet extends a distance vΔt. The forward envelope forms the new wavefront.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plane light wave travels in a uniform medium at 2 × 10⁸ m/s. Its wavefront advances over ${n} ns.`,
        [`Find the wavelet radius in cm.`, 20*n, `One ns is 10⁻⁹ s. Multiply speed and time and convert m to cm.`, `The radius is 20 × ${n} = ${20*n} cm.`],
        [`Find the perpendicular advance of the plane wavefront in cm.`, 20*n, `The forward tangent plane touches each wavelet one radius ahead.`, `The plane advances ${20*n} cm.`]
      ];
    }],
    [3, "Distinguish spherical and cylindrical spreading", "Without attenuation, intensity scales as 1/r² for spherical spreading and 1/r for ideal cylindrical spreading.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two separate sources each give intensity ${12*n} W/m² at radius 1 m. One produces spherical spreading and the other ideal cylindrical spreading.`,
        [`Find the spherical intensity in W/m² at radius 2 m.`, 3*n, `Use the square of the radius ratio in the denominator.`, `The intensity falls to ${12*n}/4 = ${3*n} W/m².`],
        [`Find the cylindrical intensity in W/m² at radius 2 m.`, 6*n, `Use the radius ratio, without squaring it.`, `The intensity falls to ${12*n}/2 = ${6*n} W/m².`]
      ];
    }],
    [5, "Turn path difference into phase difference", "Each wavelength of path difference contributes 360° of phase difference when the sources start in phase.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two coherent in-phase waves of wavelength ${8*n} μm arrive along paths differing by ${n} μm.`,
        [`Find their phase difference in degrees.`, 45, `The path difference is one eighth of a wavelength.`, `The phase difference is 360°/8 = 45°.`],
        [`Find the path difference in μm giving the first positive 180° phase difference.`, 4*n, `Half a cycle is half a wavelength.`, `The required path difference is ${4*n} μm.`]
      ];
    }],
    [6, "Interfere equal-amplitude waves", "With equal individual intensity I₀, coherent waves give 4I₀ in phase and zero in antiphase.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two equal coherent waves each give intensity ${n} W/m² at a point when the other is blocked.`,
        [`Find their combined intensity in W/m² when in phase.`, 4*n, `Amplitudes double, and intensity scales as amplitude squared.`, `The intensity is 4 × ${n} = ${4*n} W/m².`],
        [`Find the combined intensity in W/m² when 180° out of phase.`, 0, `Equal amplitudes cancel in antiphase.`, `The resulting intensity is zero.`]
      ];
    }],
    [5, "Add unequal wave amplitudes before squaring", "For coherent waves with matched polarization, I = I₁ + I₂ + 2√(I₁I₂) cos φ.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a screen point, two waves separately contribute ${9*n} and ${4*n} W/m².`,
        [`Find the maximum combined intensity in W/m².`, 25*n, `In phase, add amplitude factors 3√n and 2√n before squaring.`, `The maximum is (5√n)² = ${25*n} W/m².`],
        [`Find the minimum combined intensity in W/m².`, n, `In antiphase, subtract the amplitude factors before squaring.`, `The minimum is (√n)² = ${n} W/m².`]
      ];
    }],
    [6, "Measure contrast and average intensity", "Fringe visibility is (Imax − Imin)/(Imax + Imin). The midpoint of the extrema gives the mean over uniformly sampled phase.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sinusoidal fringe pattern has extrema ${9*n} and ${n} W/m².`,
        [`Find its visibility as a decimal.`, 0.8, `Subtract the intensities in the numerator and add them in the denominator.`, `Visibility is ${8*n}/${10*n} = 0.8.`],
        [`Find its mean intensity in W/m² over a full phase cycle.`, 5*n, `Average the two extrema.`, `The mean is ${10*n}/2 = ${5*n} W/m².`]
      ];
    }],
    [5, "Compare stationary phase with drifting phase", "At a fixed phase of 90°, the interference term vanishes. It also averages to zero when mutual phase drifts uniformly through a cycle.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two equally polarized beams individually give intensities ${3*n} and ${12*n} W/m². First lock their phase difference at 90°.`,
        [`Find their combined intensity in W/m² at the detector.`, 15*n, `The cosine of 90° is zero.`, `The measured intensity is ${3*n} + ${12*n} = ${15*n} W/m².`],
        [`Find the average intensity in W/m² if the mutual phase instead drifts uniformly through many cycles.`, 15*n, `Over full cycles the mean cosine is zero.`, `The average stays at ${15*n} W/m².`]
      ];
    }],
    [9, "Calculate Young’s fringe spacing", "In the paraxial double-slit setup, the fringe width is β = λD/d.", variant => {
      const n = 2 + variant % 4;
      return [
        `A Young setup uses 600 nm light and slit separation 0.30 mm. The screen is ${n} m away.`,
        [`Find the separation in mm of neighboring bright fringes.`, 2*n, `Convert wavelength and slit separation to metres before using λD/d.`, `The separation is ${2*n} mm.`],
        [`Find the spacing in mm if the slit separation doubles without other changes.`, n, `Increasing d by two divides β by two.`, `The spacing becomes ${n} mm.`]
      ];
    }],
    [8, "Locate bright and dark fringes by order", "From the central maximum, bright positions are integer multiples of β. Dark positions are half-integer multiples.", variant => {
      const n = 2 + variant % 4;
      return [
        `In an in-phase double-slit setup the fringe width is ${2*n} mm.`,
        [`Find the distance in mm from the centre to the third bright fringe on one side, counting the centre as order zero.`, 6*n, `Use order three and multiply by β.`, `The position is ${6*n} mm from the centre.`],
        [`Find the distance in mm to the third dark fringe on that side.`, 5*n, `The dark orders on one side start at ½, then 3/2, then 5/2.`, `The third dark is 2.5 × ${2*n} = ${5*n} mm from the centre.`]
      ];
    }],
    [9, "Separate angular spacing from screen spacing", "In the paraxial regime, angular spacing is λ/d while linear spacing is Dλ/d.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two slits give bright fringe spacing of ${3*n} mm on a screen 1.50 m away.`,
        [`Find the angular fringe spacing in mrad.`, 2*n, `Millimetres divided by metres gives milliradians at small angles.`, `The spacing is ${3*n}/1.50 = ${2*n} mrad.`],
        [`Find the bright fringe spacing in mm when the screen distance doubles.`, 6*n, `The same angular spacing subtends twice the distance.`, `The new linear spacing is ${6*n} mm.`]
      ];
    }],
    [10, "Immerse a double-slit apparatus", "Uniform immersion changes wavelength by a factor of 1/n_medium, with frequency and the physical apparatus dimensions fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `An air-filled setup has fringe spacing ${8*n} mm. The complete setup is immersed in a transparent liquid of index 4/3.`,
        [`Find its new spacing in mm.`, 6*n, `The wavelength and fringe spacing are multiplied by 3/4.`, `The spacing is ${6*n} mm.`],
        [`Find the ratio of new angular fringe spacing to original angular fringe spacing.`, 0.75, `The angular expression λ/d changes by the same wavelength factor.`, `The ratio equals 3/4 = 0.75.`]
      ];
    }],
    [10, "Find the first shared bright fringe of two colors", "For the same apparatus, two bright fringes coincide when their orders times their wavelengths are equal.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two wavelengths, 450 nm and 600 nm, form patterns with common centre. The 600 nm fringe spacing is ${2*n} mm.`,
        [`Find the order for the 450 nm pattern at the nearest noncentral coincident bright fringe.`, 4, `Solve 450m = 600k using the smallest positive integer orders.`, `The order pair is m = 4 and k = 3, so the shorter wavelength is at order 4.`],
        [`Find the shared bright fringe distance in mm from the centre.`, 6*n, `Use order 3 of the 600 nm pattern.`, `The distance equals 3 × ${2*n} = ${6*n} mm.`]
      ];
    }],
    [14, "Shift fringes with a thin glass plate", "At near-normal incidence, a plate of thickness t and index μ adds optical path (μ − 1)t compared with air.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plate of index 1.5 and thickness ${3*n} μm is placed before one slit. The light’s vacuum wavelength is 0.60 μm and the original fringe width is 0.80 mm.`,
        [`Find the shift in fringe widths.`, 5*n/2, `Divide added optical path by wavelength.`, `The shift equals (0.5 × ${3*n})/0.60 = ${5*n/2} fringes.`],
        [`Find the magnitude of the shift in mm.`, 2*n, `Multiply the shift in fringe widths by the width of one fringe.`, `The shift magnitude is ${5*n/2} × 0.80 = ${2*n} mm.`]
      ];
    }],
    [12, "Find a Fresnel biprism’s virtual-source separation", "For small angles, a thin biprism makes virtual sources separated by approximately 2a(μ − 1)α, with α in radians and a the source-to-prism distance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A biprism of index 1.5 and small refracting angle 0.002 rad per half sits ${n/10} m from its source slit.`,
        [`Find the virtual-source separation in mm.`, n/5, `Multiply 2a by the small prism deviation (μ − 1)α.`, `The separation is 2 × ${n/10} × 0.5 × 0.002 m = ${n/5} mm.`],
        [`If the effective source-to-screen distance is 1 m with 600 nm light, find estimated fringe width in mm.`, 3/n, `Use the virtual-source spacing in β = λD/d.`, `The result is 3/${n} mm.`]
      ];
    }],
    [15, "Account for phase reversal in reflected films", "At normal incidence, a film in air with index greater than air has one reflection phase reversal. Reflected minima occur when 2μt equals an integer number of vacuum wavelengths.", variant => {
      const n = 2 + variant % 4;
      return [
        `A film of index 1.50 is surrounded by air and illuminated normally by light of wavelength ${200*n} nm.`,
        [`Find the smallest positive thickness in nm for a reflected minimum.`, 200*n/3, `Set 2μt equal to one wavelength, skipping zero thickness.`, `t = ${200*n}/3 nm.`],
        [`Find the smallest positive thickness in nm for a reflected maximum.`, 100*n/3, `One phase reversal makes the first maximum occur at round-trip optical path λ/2.`, `The thickness is ${100*n}/3 nm.`]
      ];
    }],
    [15, "Compare reflected and transmitted orders in a film", "A lossless film in air with one reflection phase reversal has complementary reflected and transmitted extrema.", variant => {
      const n = 2 + variant % 4;
      return [
        `At normal incidence, a film gives round-trip optical path ${2*n}λ at wavelength λ.`,
        [`Find its optical path in wavelengths if only the physical thickness is halved.`, n, `At the same index the round-trip path is proportional to thickness.`, `The path becomes ${n}λ.`],
        [`At the halved thickness, give 1 for a transmitted maximum or 0 for a transmitted minimum.`, 1, `An integer round-trip path makes the reflected beams oppose after including their extra π phase.`, `The reflected intensity is a minimum, so transmission has a maximum, code 1.`]
      ];
    }],
    [49, "Find the first single-slit minimum", "In Fraunhofer diffraction, a slit of width a has minima at a sin θ = mλ for positive integer m.", variant => {
      const n = 2 + variant % 4;
      return [
        `A slit of width ${4*n} μm receives normally incident monochromatic light of wavelength 0.50 μm.`,
        [`Find sin θ for the first minimum.`, 1/(8*n), `Put m = 1 and divide wavelength by slit width.`, `sin θ = 1/${8*n}.`],
        [`Find sin θ for the second minimum.`, 1/(4*n), `Repeat with m = 2.`, `sin θ = 1/${4*n}.`]
      ];
    }],
    [50, "Measure a single slit’s central width", "At small angles, the central bright lobe runs from −λD/a to +λD/a, with full width 2λD/a.", variant => {
      const n = 2 + variant % 4;
      return [
        `A single slit of width 0.20 mm uses 600 nm light and a screen ${n} m away.`,
        [`Find the distance in mm from the centre to the first dark fringe.`, 3*n, `Use y₁ = λD/a with consistent units.`, `The one-sided distance is ${3*n} mm.`],
        [`Find the full central bright-lobe width in mm.`, 6*n, `Include the first minimum on the opposite side.`, `The width is twice ${3*n}, giving ${6*n} mm.`]
      ];
    }],
    [50, "Compare an exact angle with a small-angle estimate", "When angles are large, a sin θ = mλ gives the angle. To reach the corresponding screen point use y = D tan θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `The ratio λ/a is 0.5 in a single-slit setup with effective screen distance ${n} m.`,
        [`Find the angle in degrees of the first minimum.`, 30, `The first order gives sin θ = 0.5.`, `The angle is 30°.`],
        [`Find the full central-lobe width in metres as a coefficient of 1/√3.`, 2*n, `At 30°, tan θ = 1/√3. Include both sides of the axis.`, `The full width is 2 × ${n}/√3 m.`]
      ];
    }],
    [50, "Move from angles to a focal-plane pattern", "A lens gathers parallel outgoing rays at different focal-plane positions. At small angles, substitute focal length for D in diffraction distances.", variant => {
      const n = 2 + variant % 4;
      return [
        `A lens of focal length ${n} m displays a Fraunhofer pattern from a slit of width 0.40 mm using 600 nm light.`,
        [`Find the first-minimum distance in mm from the central axis.`, 1.5*n, `Use fλ/a.`, `The first minimum appears at ${1.5*n} mm.`],
        [`Find the gap in mm from the second to the third minimum on the same side.`, 1.5*n, `At small angles neighboring minima are separated by the same fλ/a.`, `The gap is ${1.5*n} mm.`]
      ];
    }],
    [53, "Find a missing double-slit order", "A double-slit interference maximum vanishes if it falls at a zero of the single-slit diffraction envelope.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two equal slits of width 0.10 mm have centre separation ${n/10} mm. A monochromatic beam illuminates them normally.`,
        [`Find the first positive bright order missing from the pattern.`, n, `Equate mλ/d to λ/a for the first diffraction minimum.`, `The missing order is m = d/a = ${n}.`],
        [`Find the number of visible interference maxima inside the central envelope, including the central maximum.`, 2*n-1, `Count positive orders below n and their negative counterparts, then include zero.`, `The count is 2 × (${n} − 1) + 1 = ${2*n-1}.`]
      ];
    }],
    [51, "Compare telescope aperture and resolution", "For a circular aperture, the Rayleigh angular limit is 1.22λ/D. A smaller limit can separate closer objects.", variant => {
      const n = 2 + variant % 4;
      return [
        `A circular-aperture telescope of diameter D has angular limit ${6*n} μrad at wavelength λ.`,
        [`Find its angular limit in μrad with diameter 3D at the same wavelength.`, 2*n, `At fixed wavelength the limit is inversely proportional to diameter.`, `It falls to ${6*n}/3 = ${2*n} μrad.`],
        [`With diameter still 3D, find the angular limit in μrad at wavelength λ/2.`, n, `At fixed aperture the limit scales directly with wavelength.`, `The limit halves to ${n} μrad.`]
      ];
    }],
    [51, "Find how numerical aperture affects resolution", "An optical microscope’s ideal lateral Rayleigh limit is approximately 0.61λ/NA, where NA is numerical aperture.", variant => {
      const n = 2 + variant % 4;
      return [
        `A microscope has an ideal resolution limit of ${8*n} nm at NA = 0.40 for a fixed wavelength.`,
        [`Find the ideal limit in nm if NA doubles.`, 4*n, `Divide the original limit by the numerical-aperture ratio.`, `The limit becomes ${4*n} nm.`],
        [`Find the ratio of new resolving power, defined as inverse limit, to old resolving power.`, 2, `Invert the ratio of the limits.`, `The resolving power doubles.`]
      ];
    }],
    [57, "Polarize unpolarized light with one ideal filter", "Unpolarized light gives half its intensity after one ideal linear polarizer because the mean squared projection is 1/2.", variant => {
      const n = 2 + variant % 4;
      return [
        `Unpolarized light of intensity ${8*n} W/m² enters an ideal filter.`,
        [`Find the transmitted intensity in W/m².`, 4*n, `Multiply the unpolarized intensity by 1/2.`, `The transmitted intensity is ${4*n} W/m².`],
        [`Now insert a second ideal filter with parallel axis. Find the final intensity in W/m².`, 4*n, `The input to the second filter is already linearly polarized along its axis.`, `It transmits the whole ${4*n} W/m².`]
      ];
    }],
    [57, "Apply Malus’s law to a polarized beam", "A linear analyzer transmits an intensity fraction cos² θ of linearly polarized input when its axis makes angle θ with the polarization.", variant => {
      const n = 2 + variant % 4;
      return [
        `A linearly polarized beam has input intensity ${16*n} W/m².`,
        [`Find its transmitted intensity in W/m² with an analyzer at 60°.`, 4*n, `Cos 60° is 1/2. Square it for intensity.`, `The transmitted intensity is ${4*n} W/m².`],
        [`Find the transmitted intensity in W/m² when the analyzer is instead at 30° to the beam’s polarization.`, 12*n, `The squared cosine at 30° is 3/4.`, `The transmitted intensity is ${12*n} W/m².`]
      ];
    }],
    [59, "Guide light through crossed polarizers", "After each polarizer the transmitted beam aligns with that polarizer. For each following polarizer, apply Malus’s law using that new direction.", variant => {
      const n = 2 + variant % 4;
      return [
        `Unpolarized intensity ${8*n} W/m² reaches crossed ideal polarizers. A third filter can be inserted between them at 45° to each axis.`,
        [`Find the final intensity in W/m² without the middle filter.`, 0, `The second filter is 90° from the first filter’s output polarization.`, `The final intensity is zero.`],
        [`Find the final intensity in W/m² with the middle filter in place.`, n, `Use one factor of 1/2 for the first filter and one for each 45° projection.`, `The result is ${8*n} × (1/2)³ = ${n} W/m².`]
      ];
    }],
    [55, "Read Brewster’s angle at an interface", "For light incident from medium 1, tan θB = n₂/n₁. At this angle reflected and refracted rays are perpendicular.", variant => {
      const n = 2 + variant % 4;
      return [
        `Light in air is incident at Brewster’s angle on a transparent material whose index is ${10+n}/10.`,
        [`Find tan θB.`, (10+n)/10, `Divide the second index by the first.`, `tan θB = ${10+n}/10.`],
        [`Give the angle in degrees between the reflected and refracted rays.`, 90, `Reflection and refraction geometry at Brewster’s angle makes those directions orthogonal.`, `The angle is 90°.`]
      ];
    }],
    [58, "Quantify optical rotation through a solution", "For fixed substance and wavelength, optical rotation is proportional to path length times concentration in the linear regime.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solution rotates a polarization direction by ${6*n}° in a cell of length 10 cm.`,
        [`Find the angle in degrees in a 5 cm cell at the same concentration.`, 3*n, `Half the length gives half the rotation.`, `The rotation becomes ${3*n}°.`],
        [`With the 5 cm cell, find the angle in degrees if concentration is doubled.`, 6*n, `The concentration factor compensates for the shorter path.`, `The rotation returns to ${6*n}°.`]
      ];
    }],
    [57, "Combine contrast with polarization projection", "The interference cross term of two coherent linearly polarized beams is multiplied by the dot product of their unit polarization directions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two coherent beams give ${4*n} W/m² each on a screen. Their polarization axes meet at 60° and their phase difference varies across the screen.`,
        [`Find the maximum intensity in W/m².`, 12*n, `The largest cross term is 2√(I₁I₂) cos 60°.`, `The maximum is ${8*n} + ${4*n} = ${12*n} W/m².`],
        [`Find the visibility as a decimal if phase reaches both in-phase and antiphase values.`, 0.5, `The minimum is ${4*n} W/m². Use the difference over the sum of extrema.`, `Visibility is ${8*n}/${16*n} = 0.5.`]
      ];
    }]
  ]
};
