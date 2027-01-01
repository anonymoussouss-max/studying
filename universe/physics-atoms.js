// Original guided problems based on ALLEN’s Atomic Structure module.
(window.KgPhysicalCourses ||= {})['p-atoms'] = {
  name: 'Atoms',
  source: 'ALLEN · Atomic Structure',
  lessons: [
    [1, "Read the scattering evidence", "Most projectiles in Rutherford’s thin-foil experiment travel almost straight. Rare large deflections point to a small concentrated positive nucleus.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model detector sees ${1000*n} arrivals. Of these, ${n} reverse direction and ${9*n} more deflect substantially without reversing.`,
        [`How many arrivals travel almost straight?`, 990*n, `Remove both deflected groups from the total.`, `The near-straight count is ${1000*n} − ${n} − ${9*n} = ${990*n}.`],
        [`What percentage of all arrivals reverse direction?`, 0.1, `Divide the reversed count by the total and multiply by 100.`, `The fraction is 1/1000, or 0.1%.`]
      ];
    }],
    [2, "Find the closest approach in a head-on encounter", "For a head-on repulsive encounter starting far away, initial kinetic energy becomes electric potential energy at the turning point. Closest approach is proportional to charge product divided by initial kinetic energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A projectile has head-on turning distance ${12*n} fm in a model calculation. Compare runs that change only its initial kinetic energy.`,
        [`Find the distance in fm if energy triples.`, 4*n, `At fixed charges the distance is inversely proportional to energy.`, `The distance is ${12*n}/3 = ${4*n} fm.`],
        [`Instead find the distance in fm if kinetic energy is half the original.`, 24*n, `Halving the energy doubles the turning distance.`, `The distance becomes ${24*n} fm.`]
      ];
    }],
    [2, "Compare deflection rates at two angles", "At fixed beam energy and target, Rutherford counts per equal solid angle scale as 1/sin⁴(θ/2).", variant => {
      const n = 2 + variant % 4;
      return [
        `A detector records ${16*n} events per equal solid angle at scattering angle 60°. Compare with angle 180° in the same model.`,
        [`Find the expected count at 180°.`, n, `The half-angle sine rises from 1/2 to 1. Its fourth power increases sixteenfold.`, `The count falls to ${16*n}/16 = ${n}.`],
        [`Find the ratio of the expected count at 60° to the count at 180°.`, 16, `Use the inverse-fourth-power result for the same detector geometry.`, `The ratio is 16.`]
      ];
    }],
    [2, "Scale scattering with target charge", "In the Rutherford model the rate at a fixed angle scales as Z²/K², other beam and target factors held fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A target gives ${9*n} counts at a fixed angle. First double only the nuclear charge number in the scattering model.`,
        [`Find the new expected count.`, 36*n, `Doubling nuclear charge quadruples the rate.`, `The new count is 4 × ${9*n} = ${36*n}.`],
        [`Now also triple the beam kinetic energy from its original value. Find the expected count.`, 4*n, `The energy increase reduces the new count by a factor of nine.`, `The count becomes ${36*n}/9 = ${4*n}.`]
      ];
    }],
    [3, "Read Bohr’s angular momentum condition", "The allowed orbital angular momenta in Bohr’s model are jħ, where j is a positive integer.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hydrogen-model electron moves from orbit j = ${n} to j = ${n+2}.`,
        [`Find the initial angular momentum in units of ħ.`, n, `The orbit number specifies the allowed multiple of ħ.`, `The initial angular momentum is ${n}ħ.`],
        [`Find the final-to-initial angular momentum ratio.`, (n+2)/n, `Both angular momenta have the same unit ħ.`, `The ratio is ${n+2}/${n}.`]
      ];
    }],
    [3, "Scale a hydrogen orbit with level number", "In the Bohr model for hydrogen, radius is j²a₀, where a₀ is the ground-state radius.", variant => {
      const n = 2 + variant % 4;
      return [
        `Model hydrogen moves from orbit j = ${n} to j = ${2*n}.`,
        [`Find the initial radius in units of a₀.`, n*n, `Square the initial level number.`, `The radius is ${n*n}a₀.`],
        [`Find the final-to-initial radius ratio.`, 4, `Doubling the level number multiplies its square by four.`, `The radius ratio is 4.`]
      ];
    }],
    [3, "Compare radii in one-electron ions", "In the fixed-nucleus Bohr model, a one-electron ion has orbital radius a₀j²/Z.", variant => {
      const n = 2 + variant % 4;
      return [
        `A one-electron ion with Z = ${n} has its electron at j = ${n}.`,
        [`Find its radius in units of a₀.`, n, `Divide the square of the level number by the nuclear charge number.`, `The radius is ${n*n}/${n} a₀ = ${n}a₀.`],
        [`Find the ratio of this radius to that of hydrogen in the same level.`, 1/n, `At fixed j, radius scales as 1/Z.`, `The ratio is 1/${n}.`]
      ];
    }],
    [3, "Compare orbit speeds", "Bohr speed in a one-electron species scales as Z/j. Use the ground-state hydrogen speed v₁ as a unit.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hydrogen electron and a one-electron ion with Z = ${n} are both in level j = ${2*n}.`,
        [`Find the ion electron’s speed in units of v₁.`, 0.5, `Use the ratio Z/j.`, `The ratio is ${n}/${2*n} = 0.5.`],
        [`Find the ion’s speed divided by hydrogen’s speed for this level.`, n, `At the same level the speed is proportional to Z.`, `The ratio is ${n}.`]
      ];
    }],
    [4, "Find the period of a model orbit", "The classical period within a Bohr orbit is 2πr/v. The model therefore gives period proportional to j³/Z².", variant => {
      const n = 2 + variant % 4;
      return [
        `A hydrogen electron moves from level j = ${n} to j = ${2*n}.`,
        [`Find the ratio of final orbital period to initial period.`, 8, `Radius grows by four and speed falls by two.`, `The period becomes 4 × 2 = 8 times larger.`],
        [`Find the final orbital frequency divided by the initial orbital frequency.`, 0.125, `Orbital frequency is the reciprocal of orbital period.`, `The frequency ratio is 1/8 = 0.125.`]
      ];
    }],
    [10, "Connect acceleration to the radius and speed scalings", "For circular motion a = v²/r. Combining Bohr radius and speed gives a proportional to Z³/j⁴.", variant => {
      const n = 2 + variant % 4;
      return [
        `A one-electron ion of Z = ${n} is compared with hydrogen at the same orbit number.`,
        [`Find the ion’s acceleration magnitude divided by hydrogen’s.`, n*n*n, `Speed grows by Z and radius shrinks by Z.`, `The ratio is Z² × Z = ${n*n*n}.`],
        [`Within that same ion, find the ratio of its acceleration after the orbit number doubles to its initial value.`, 1/16, `Doubling j multiplies j⁴ by sixteen.`, `The ratio is 1/16.`]
      ];
    }],
    [4, "Separate kinetic, potential and total energy", "For a circular Coulomb orbit, U = −2K and E = −K. The zero of energy is a stationary free electron far away.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal bound electron has kinetic energy ${2*n} eV.`,
        [`Find its potential energy in eV.`, -4*n, `Its potential energy is negative with twice the kinetic-energy magnitude.`, `U = −${4*n} eV.`],
        [`Find its total energy in eV.`, -2*n, `Add K and U with signs.`, `E = ${2*n} − ${4*n} = −${2*n} eV.`]
      ];
    }],
    [4, "Find a bound level from its total energy", "For hydrogen in the fixed-nucleus Bohr model, Eⱼ = −13.6/j² eV.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hydrogen level has energy −13.6/${n*n} eV.`,
        [`Find the principal level number.`, n, `Equate the denominators in the level formula and take the positive square root.`, `j² = ${n*n}, so j = ${n}.`],
        [`Find that orbit’s radius in units of the Bohr radius a₀.`, n*n, `Radius in hydrogen scales as j².`, `The radius is ${n*n}a₀.`]
      ];
    }],
    [7, "Ionize from an excited level", "Ionization from a level with energy E brings the electron to the continuum threshold at zero. Required energy is the binding magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model hydrogen atom starts at level j = ${n}. Take its ground binding energy as 13.6 eV.`,
        [`Find the ionization energy in eV from level j.`, 13.6/(n*n), `Use 13.6/j².`, `The required energy is 13.6/${n*n} eV.`],
        [`Find the ionization energy from level 2j divided by that from level j.`, 0.25, `The binding energy scales as 1/j².`, `Doubling j gives an energy ratio of 1/4.`]
      ];
    }],
    [7, "Find an excitation energy", "Excitation energy is the higher level’s energy minus the lower level’s energy. Raising a bound electron makes its energy less negative.", variant => {
      const n = 2 + variant % 4;
      return [
        `A one-electron species has ground energy −${16*n} eV and follows Eⱼ proportional to −1/j².`,
        [`Find the energy in eV needed to excite it from j = 1 to j = 2.`, 12*n, `The j = 2 level is −${4*n} eV.`, `The increase is −${4*n} − (−${16*n}) = ${12*n} eV.`],
        [`Find the energy in eV needed to ionize it from j = 2.`, 4*n, `Bring the electron from −${4*n} eV to zero.`, `That requires ${4*n} eV.`]
      ];
    }],
    [5, "Find a Balmer-type photon from its energy gap", "A downward transition releases a photon with energy equal to the difference between the two level energies.", variant => {
      const n = 2 + variant % 4;
      return [
        `A one-electron ion with charge number Z = ${n} emits from level 3 to level 2. Use 13.6 eV for hydrogen’s ground binding energy and hc = 1240 eV nm.`,
        [`Find the photon energy in eV, rounded to three decimals.`, Math.round(68000*n*n/36)/1000, `Multiply 13.6 by Z² and by 1/4 − 1/9.`, `The exact model value is 68 × ${n*n}/36 eV, or ${Math.round(68000*n*n/36)/1000} eV rounded.`],
        [`Find the wavelength in nm to the nearest whole number using the energy before rounding.`, Math.round(1240*36/(68*n*n)), `Divide 1240 eV nm by the unrounded photon energy.`, `This gives approximately ${Math.round(1240*36/(68*n*n))} nm.`]
      ];
    }],
    [4, "Apply the Rydberg relation directly", "For one-electron emission, the wavenumber divided by R is Z²(1/jlow² − 1/jhigh²) in the fixed-nucleus approximation.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ion with Z = ${n} emits from j = 4 to j = 2.`,
        [`Find the emitted wavenumber divided by R.`, 3*n*n/16, `Subtract 1/16 from 1/4 before multiplying by Z².`, `The ratio is 3 × ${n*n}/16 = ${3*n*n/16}.`],
        [`Find the photon wavenumber divided by R for the same ion emitting from 2 to 1.`, 3*n*n/4, `The level-factor difference is now 1 − 1/4.`, `The ratio is 3 × ${n*n}/4 = ${3*n*n/4}.`]
      ];
    }],
    [6, "Identify the series by the final level", "For emission, all transitions ending at the same level belong to the same series. Lyman ends at 1, Balmer at 2 and Paschen at 3.", variant => {
      const n = 2 + variant % 4;
      return [
        `Some excited atoms have level ${n+3} available and emit into the Paschen series.`,
        [`What is the final principal level number for these photons?`, 3, `Series names are assigned by the common lower level.`, `Paschen transitions end at j = 3.`],
        [`What is the smallest possible starting level for a Paschen emission line?`, 4, `Use the next integer above the final level.`, `The first member is from j = 4 to j = 3.`]
      ];
    }],
    [5, "Compare the first line with the series limit", "For a given lower level, the smallest photon energy is the adjacent downward transition. The series limit has the largest energy as jhigh grows without bound.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider the Lyman series of a one-electron ion of Z = ${n}.`,
        [`Find the first-line photon energy divided by the series-limit photon energy.`, 0.75, `Divide 1 − 1/2² by 1 − 0.`, `The ratio is 3/4 = 0.75.`],
        [`Find the first-line wavelength divided by the limit wavelength.`, 4/3, `Wavelength and photon energy are inversely proportional.`, `The ratio is 4/3.`]
      ];
    }],
    [6, "Count possible lines across an ensemble", "If an ensemble can make every downward transition among j consecutive levels with distinct energies and gaps, there are j(j − 1)/2 possible lines.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ensemble starts in level j = ${n+2}, and all downward routes through levels 1 to ${n+2} occur. Assume every pair gives a distinct line.`,
        [`Find the total number of possible lines.`, (n+2)*(n+1)/2, `Each unordered pair of levels gives one downward transition.`, `There are (${n+2} × ${n+1})/2 = ${(n+2)*(n+1)/2} lines.`],
        [`Find how many terminate directly at the ground level.`, n+1, `Pair every higher level with level 1.`, `There are ${n+1} ground-ending lines.`]
      ];
    }],
    [6, "Track energy through two cascade photons", "The sum of photon energies in a specified cascade equals the direct initial-to-final level gap when recoil is neglected.", variant => {
      const n = 2 + variant % 4;
      return [
        `Three levels have energies −${n} eV, −${4*n} eV and −${9*n} eV. The atom makes both downward steps in order.`,
        [`Find the energy in eV of the first photon.`, 3*n, `The atom goes from −${n} eV to −${4*n} eV on that step.`, `The first energy is ${3*n} eV.`],
        [`Find the sum of both photon energies in eV.`, 8*n, `Subtract the final atomic energy from the initial atomic energy.`, `The sum is −${n} − (−${9*n}) = ${8*n} eV.`]
      ];
    }],
    [5, "Scale the same line across one-electron ions", "At fixed upper and lower levels, a hydrogen-like transition energy scales as Z², so its wavelength scales as 1/Z².", variant => {
      const n = 2 + variant % 4;
      return [
        `A hydrogen line in a simplified data set has wavelength ${100*n} nm. Compare the corresponding transition in He⁺.`,
        [`Find the helium-ion wavelength in nm.`, 25*n, `For He⁺, nuclear charge number doubles relative to hydrogen.`, `Its wavelength is ${100*n}/4 = ${25*n} nm.`],
        [`Find the helium-ion photon frequency divided by the hydrogen photon frequency.`, 4, `Frequency scales with transition energy.`, `The frequency ratio is 4.`]
      ];
    }],
    [8, "Infer nuclear charge from a measured threshold", "For a one-electron ion, ionization energy at level j is 13.6(Z/j)² eV in the fixed-nucleus model.", variant => {
      const n = 2 + variant % 4;
      return [
        `A one-electron ion in level j = ${n} takes 54.4 eV to ionize.`,
        [`Find the nuclear charge number Z.`, 2*n, `The ionization energy is four times 13.6 eV, so Z/j = 2.`, `The charge number is 2 × ${n} = ${2*n}.`],
        [`Find the ground-state ionization energy in units of 13.6 eV.`, 4*n*n, `At j = 1 that factor is simply Z².`, `The factor is (${2*n})² = ${4*n*n}.`]
      ];
    }],
    [24, "Fit a matter wave around a Bohr orbit", "An orbit with circumference 2πr fits an integer j of de Broglie wavelengths. This gives angular momentum jħ in the Bohr picture.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model orbit’s circumference is ${12*n} pm, with ${n} wavelengths around it.`,
        [`Find the electron’s de Broglie wavelength in pm.`, 12, `Divide circumference by the number of complete wavelengths.`, `The wavelength is ${12*n}/${n} = 12 pm.`],
        [`Find its angular momentum in units of ħ.`, n, `The fitted wave count is the angular-momentum number.`, `The angular momentum is ${n}ħ.`]
      ];
    }],
    [7, "Distinguish an inelastic collision from photon absorption", "A collision may give the atom an allowed excitation energy and leave the projectile with the rest. Single-photon excitation of an ideal narrow bound line needs the matching energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `An atom’s only accessible excitation is ${4*n} eV above its initial level. The ionization threshold is higher than ${7*n} eV. Neglect recoil and line width.`,
        [`A projectile electron starts with ${7*n} eV and produces that excitation. Find the remaining projectile energy in eV.`, 3*n, `Subtract the allowed excitation from the incoming kinetic energy.`, `The electron retains ${7*n} − ${4*n} = ${3*n} eV.`],
        [`For one photon of ${7*n} eV, enter 1 if it matches that bound transition or 0 if it does not.`, 0, `Compare the full photon energy to the line energy.`, `The two energies differ, so the code is 0.`]
      ];
    }],
    [9, "Track atomic recoil after emission", "An initially stationary atom and its emitted photon have opposite momenta. Nonrelativistic recoil energy is p²/(2M).", variant => {
      const n = 2 + variant % 4;
      return [
        `A calculation gives the atom recoil energy ${n} units for photon momentum p and atomic mass M.`,
        [`Find the recoil energy in the same units if photon momentum doubles while the mass stays fixed.`, 4*n, `Square the momentum ratio.`, `The energy becomes ${4*n} units.`],
        [`With that doubled photon momentum, find the recoil energy in the same units if the atom’s mass also doubles.`, 2*n, `At fixed momentum the recoil energy is inversely proportional to mass.`, `The energy becomes ${4*n}/2 = ${2*n} units.`]
      ];
    }],
    [12, "Relate an X-ray continuum cutoff to energy", "The shortest wavelength occurs when one photon carries the full available electron kinetic energy. With energy in keV use hc ≈ 1.24 keV nm.", variant => {
      const n = 2 + variant % 4;
      return [
        `An idealized spectrum has electrons arriving with ${10*n} keV each.`,
        [`Find the maximum photon energy in keV.`, 10*n, `The full kinetic energy is the upper photon-energy limit.`, `The maximum is ${10*n} keV.`],
        [`Find the shortest wavelength in pm using hc = 1240 keV pm.`, 124/n, `Divide hc by the maximum photon energy.`, `λmin = 1240/${10*n} = 124/${n} pm.`]
      ];
    }],
    [13, "Read a characteristic X-ray from two shell energies", "A characteristic line is tied to the energy difference between two target shells. In Kα emission an electron fills a K-shell vacancy from the L shell.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a model target, the K-shell energy is −${8*n} keV and the L-shell energy is −${2*n} keV.`,
        [`Find the Kα photon energy in keV.`, 6*n, `Subtract the final K-shell energy from the initial L-shell energy.`, `The photon energy is −${2*n} − (−${8*n}) = ${6*n} keV.`],
        [`Find the energy in keV needed to remove an electron from the model L shell to the zero-energy continuum.`, 2*n, `That threshold is the magnitude of the L-shell binding energy.`, `The threshold is ${2*n} keV.`]
      ];
    }],
    [14, "Use the screened charge in Moseley scaling", "For a given characteristic line, Moseley scaling gives frequency proportional to (Z − b)² with screening constant b in this model.", variant => {
      const n = 2 + variant % 4;
      return [
        `For the same characteristic series, a model takes b = 1. It compares target A with Z = ${n+1} and target B with Z = ${2*n+1}.`,
        [`Find the frequency in B divided by that in A.`, 4, `The screened charge doubles. Square that ratio.`, `The frequency ratio is 4.`],
        [`Find the wavelength in B divided by that in A.`, 0.25, `Wavelength varies inversely with frequency.`, `The wavelength ratio is 1/4.`]
      ];
    }],
    [14, "Read exponential attenuation in half-value layers", "For a fixed photon energy and uniform material, each half-value layer halves the transmitted intensity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A narrow monochromatic beam has incident intensity ${16*n} units. It first crosses two half-value layers.`,
        [`Find the transmitted intensity in the same units after those two layers.`, 4*n, `Apply the half factor twice.`, `The intensity is ${16*n}/4 = ${4*n} units.`],
        [`Find the total number of half-value layers needed to reduce the original intensity to ${n} units.`, 4, `The target is one sixteenth of the incident intensity.`, `Four halvings give the factor 1/16.`]
      ];
    }],
    [15, "Use Bragg angles to infer lattice spacing", "For an ideal Bragg peak, jλ = 2d sin θ, where θ is the grazing angle to the planes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wavelength of ${4*n} pm gives first-order reflection at grazing angle 30°.`,
        [`Find the plane spacing in pm.`, 4*n, `In first order, 2 sin 30° is one.`, `The spacing equals the wavelength, ${4*n} pm.`],
        [`If wavelength is halved, find the order that reflects at the original angle.`, 2, `At fixed d and θ, the product of order and wavelength must stay the same.`, `Halving wavelength doubles the order to 2.`]
      ];
    }]
  ]
};
