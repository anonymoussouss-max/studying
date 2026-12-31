// Original guided problems based on ALLEN’s Atomic Structure module.
(window.KgPhysicalCourses ||= {})['p-dual-nature-of-matter'] = {
  name: 'Dual Nature of Matter',
  source: 'ALLEN · Atomic Structure',
  lessons: [
    [18, "Read an electron-volt as energy", "One electron-volt is the energy magnitude transferred through one volt to a charge of magnitude e.", variant => {
      const n = 2 + variant % 4;
      return [
        `An electron gains ${5*n} eV. Use e = 1.6 × 10⁻¹⁹ C.`,
        [`Find the gain in units of 10⁻¹⁹ J.`, 8*n, `Multiply the eV value by 1.6 to express it in the requested units.`, `The gain is ${5*n} × 1.6 = ${8*n} units of 10⁻¹⁹ J.`],
        [`Find the energy in eV gained by one electron through twice the original voltage magnitude.`, 10*n, `At fixed charge the energy gain is proportional to the voltage magnitude.`, `The energy gain doubles to ${10*n} eV.`]
      ];
    }],
    [20, "Find a photon’s energy from frequency", "Each photon of frequency f carries energy hf. Use a consistent set of energy and frequency units.", variant => {
      const n = 2 + variant % 4;
      return [
        `A light beam has frequency ${5*n} × 10¹⁴ Hz. Take Planck’s constant as 6.6 × 10⁻³⁴ J s.`,
        [`Find one photon’s energy in units of 10⁻¹⁹ J.`, 33*n/10, `Multiply the mantissas and combine the powers of ten.`, `E = 6.6 × ${5*n} × 10⁻²⁰ J = ${33*n/10} × 10⁻¹⁹ J.`],
        [`If the frequency doubles, find the new photon energy in units of 10⁻¹⁹ J.`, 66*n/10, `The energy scales directly with frequency. Keep the requested units.`, `The answer is ${66*n/10} × 10⁻¹⁹ J.`]
      ];
    }],
    [20, "Use the energy–wavelength shortcut", "In vacuum E = hc/λ. A convenient approximation is hc = 1240 eV nm.", variant => {
      const n = 2 + variant % 4;
      return [
        `A photon has vacuum wavelength 620/${n} nm. Use hc = 1240 eV nm.`,
        [`Find its energy in eV.`, 2*n, `Divide 1240 by the given wavelength in nm.`, `E = 1240/(620/${n}) = ${2*n} eV.`],
        [`Find the wavelength in nm of a second photon of half the energy.`, 1240/n, `With less energy, the wavelength increases inversely.`, `The wavelength doubles to 1240/${n} nm.`]
      ];
    }],
    [20, "Give a photon momentum", "A photon of wavelength λ has momentum h/λ and energy pc.", variant => {
      const n = 2 + variant % 4;
      return [
        `A vacuum photon has wavelength ${2*n} nm. Use h = 6.6 × 10⁻³⁴ J s.`,
        [`Find its momentum in units of 10⁻²⁵ kg m/s.`, 3.3/n, `Convert nm to metres, then divide h by λ.`, `p = (6.6/${2*n}) × 10⁻²⁵ = ${3.3/n} × 10⁻²⁵ kg m/s.`],
        [`What is the momentum ratio if the wavelength triples, new divided by old?`, 1/3, `Momentum is inversely proportional to wavelength.`, `The ratio is 1/3.`]
      ];
    }],
    [20, "Count photons from total delivered energy", "A monochromatic pulse with energy U contains U/Eph photons.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pulse carries ${12*n} nJ. Each photon has energy 4 × 10⁻¹⁹ J.`,
        [`Find the number of photons in units of 10⁹ photons.`, 30*n, `Convert pulse energy to J, divide, and express the result in billions.`, `N = ${12*n} × 10⁻⁹/(4 × 10⁻¹⁹) = ${30*n} × 10⁹.`],
        [`At the same pulse energy, find the count in units of 10⁹ photons if individual photon energy doubles.`, 15*n, `Each photon carries twice as much energy.`, `The count halves to ${15*n} × 10⁹.`]
      ];
    }],
    [20, "Convert irradiance into a photon arrival rate", "Irradiance multiplied by illuminated area gives incident power. Dividing power by photon energy gives photons per second.", variant => {
      const n = 2 + variant % 4;
      return [
        `A monochromatic beam of irradiance ${4*n} W/m² illuminates 0.20 m². Each photon carries 4 × 10⁻¹⁹ J.`,
        [`Find the incident power in W.`, 4*n/5, `Multiply irradiance by the illuminated area.`, `P = ${4*n} × 0.20 = ${4*n/5} W.`],
        [`Find the incident photon rate in units of 10¹⁸ per second.`, 2*n, `Divide the incident power in J/s by the energy per photon.`, `The rate is ${2*n} × 10¹⁸ per second.`]
      ];
    }],
    [21, "Compare momentum transfer by absorption and reflection", "A photon absorbed at normal incidence transfers p. A photon reflected straight back transfers 2p.", variant => {
      const n = 2 + variant % 4;
      return [
        `A normally incident light pulse carries total forward momentum ${3*n} × 10⁻¹⁵ kg m/s.`,
        [`Find the target impulse in units of 10⁻¹⁵ N s for perfect absorption.`, 3*n, `The forward beam momentum is deposited in the target.`, `The impulse is ${3*n} × 10⁻¹⁵ N s.`],
        [`Find the impulse in the same units for perfect backward reflection.`, 6*n, `The outgoing beam carries equal momentum in the opposite direction.`, `Momentum change doubles, giving ${6*n} × 10⁻¹⁵ N s.`]
      ];
    }],
    [18, "Find threshold frequency from a work function", "The work function Φ is the minimum energy required to free an electron. At threshold hf₀ = Φ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A metal has work function ${n} eV. Use h = 4 × 10⁻¹⁵ eV s for this exercise.`,
        [`Find its threshold frequency in units of 10¹⁴ Hz.`, 2.5*n, `Divide the work function in eV by h in eV s.`, `f₀ = ${2.5*n} × 10¹⁴ Hz.`],
        [`Find the photon energy in eV at twice that threshold frequency.`, 2*n, `At twice the threshold frequency, each photon has twice the work function.`, `The photon energy is ${2*n} eV.`]
      ];
    }],
    [19, "Find the longest wavelength that can eject electrons", "The threshold wavelength satisfies λ₀ = hc/Φ. Longer wavelengths carry insufficient energy per photon.", variant => {
      const n = 2 + variant % 4;
      return [
        `A surface has work function ${2*n} eV. Use hc = 1240 eV nm.`,
        [`Find the threshold wavelength in nm.`, 620/n, `Set photon energy equal to the work function.`, `λ₀ = 1240/${2*n} = 620/${n} nm.`],
        [`If the incident wavelength is 1.5 times the threshold wavelength, enter 1 for single-photon emission or 0 for no emission.`, 0, `Longer wavelength means lower photon energy.`, `The energy falls below threshold, so the code is 0.`]
      ];
    }],
    [18, "Use Einstein’s energy balance", "The photoelectron’s maximum kinetic energy is photon energy minus work function when the photon can eject it.", variant => {
      const n = 2 + variant % 4;
      return [
        `A beam supplies photons of energy ${3*n} eV to a metal of work function ${n} eV.`,
        [`Find the maximum electron kinetic energy in eV.`, 2*n, `Subtract the work function from the photon energy.`, `Kmax = ${3*n} − ${n} = ${2*n} eV.`],
        [`Find the maximum energy in eV if the photons instead carry ${4*n} eV.`, 3*n, `Only the photon energy changes when the metal is fixed.`, `Kmax = ${4*n} − ${n} = ${3*n} eV.`]
      ];
    }],
    [17, "Read the sign of the stopping bias", "A retarding bias with magnitude Vs stops even the fastest electrons when eVs = Kmax. The collector is negative relative to the emitter.", variant => {
      const n = 2 + variant % 4;
      return [
        `The fastest electrons emitted by a photocathode have kinetic energy ${2*n} eV.`,
        [`Find the stopping-potential magnitude in volts.`, 2*n, `For a single electron, the kinetic energy in eV equals the stopping voltage magnitude.`, `The magnitude is ${2*n} V.`],
        [`Find the signed collector voltage relative to the cathode at this stopping point.`, -2*n, `A negative collection voltage repels the emitted electrons.`, `The signed voltage is −${2*n} V.`]
      ];
    }],
    [18, "Test whether more brightness can overcome threshold", "In the single-photon regime, increasing intensity raises photon arrival rate. It leaves the energy of each photon fixed if frequency is unchanged.", variant => {
      const n = 2 + variant % 4;
      return [
        `A metal’s work function is ${2*n} eV, and its illumination supplies ${n} eV per photon. Ignore multiphoton emission.`,
        [`If the beam intensity is tripled, enter 1 for photoemission or 0 for no photoemission.`, 0, `Compare the energy of one photon with the work function.`, `Each photon is still below threshold, so the result is 0.`],
        [`At fixed work function, find the lowest threshold photon energy in eV.`, 2*n, `At threshold the photon energy just matches the work function.`, `The threshold is ${2*n} eV.`]
      ];
    }],
    [17, "Compare saturation current with stopping voltage", "At fixed frequency above threshold and unchanged collection conditions, saturation current follows the illumination intensity. Stopping voltage follows the maximum kinetic energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A photocell gives saturation current ${3*n} μA and stopping-potential magnitude 2 V. Only the beam intensity doubles.`,
        [`Find the new saturation current in μA.`, 6*n, `Twice the photon arrival rate gives twice the emission rate in this model.`, `The current doubles to ${6*n} μA.`],
        [`Find the new stopping-potential magnitude in V.`, 2, `The energy per photon is set by the unchanged frequency.`, `The stopping magnitude remains 2 V.`]
      ];
    }],
    [18, "Change frequency while holding optical power fixed", "At fixed beam power, higher photon energy means a lower arrival rate. For the same metal, higher photon energy increases Kmax.", variant => {
      const n = 2 + variant % 4;
      return [
        `Photons of energy ${2*n} eV strike a surface of work function ${n} eV. The photon energy triples with beam power held fixed.`,
        [`Find the new maximum kinetic energy in eV.`, 5*n, `Subtract work function from the new individual photon energy.`, `Kmax = ${6*n} − ${n} = ${5*n} eV.`],
        [`Find the new photon arrival rate divided by the initial rate.`, 1/3, `The same total power is carried by photons three times as energetic.`, `The arrival-rate ratio is 1/3.`]
      ];
    }],
    [40, "Extract a horizontal intercept from a stopping graph", "For the same surface, Vs increases linearly above threshold as the photon energy rises. The zero crossing corresponds to the work function.", variant => {
      const n = 2 + variant % 4;
      return [
        `With photon energies ${3*n} eV and ${5*n} eV, a metal gives stopping magnitudes ${n} V and ${3*n} V, respectively.`,
        [`Find its work function in eV.`, 2*n, `Subtract the stopping magnitude from photon energy on the eV scale.`, `Both measurements give Φ = ${2*n} eV.`],
        [`Find the stopping magnitude in V at photon energy ${8*n} eV.`, 6*n, `Subtract the same work function from the new photon energy.`, `Vs = ${8*n} − ${2*n} = ${6*n} V.`]
      ];
    }],
    [40, "Find Planck’s constant from a graph slope", "The slope of stopping voltage versus frequency equals h/e in the single-photon model.", variant => {
      const n = 2 + variant % 4;
      return [
        `Increasing frequency by ${2*n} × 10¹⁴ Hz raises the stopping magnitude by ${8*n/10} V. Use e = 1.6 × 10⁻¹⁹ C.`,
        [`Find the slope in units of 10⁻¹⁵ V s.`, 4, `Divide the voltage change by the frequency change in Hz.`, `The slope is 4 × 10⁻¹⁵ V s.`],
        [`Find h in units of 10⁻³⁴ J s.`, 6.4, `Multiply the slope by e.`, `h = 4 × 1.6 × 10⁻³⁴ J s = 6.4 × 10⁻³⁴ J s.`]
      ];
    }],
    [19, "Compare two photocathode materials", "At the same photon energy, a smaller work function leaves more kinetic energy for the fastest photoelectron.", variant => {
      const n = 2 + variant % 4;
      return [
        `A beam of photon energy ${5*n} eV illuminates metal A with work function ${2*n} eV and B with work function ${4*n} eV.`,
        [`Find the stopping magnitude for A in V.`, 3*n, `Subtract A’s work function from the common photon energy.`, `A’s stopping magnitude is ${3*n} V.`],
        [`Find the ratio of A’s stopping magnitude to B’s.`, 3, `B has only ${n} eV left over for its fastest photoelectrons.`, `The ratio is ${3*n}/${n} = 3.`]
      ];
    }],
    [20, "Infer work function from a wavelength comparison", "The stopping-voltage difference cancels the work function for one material. Halving wavelength doubles photon energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `For one metal, wavelength λ gives stopping magnitude ${n} V and wavelength λ/2 gives ${4*n} V. Both produce photoelectrons.`,
        [`Find the photon energy at λ in eV.`, 3*n, `Subtract the two energy balances. Their difference is the original photon energy.`, `At λ the photon energy is ${4*n} − ${n} = ${3*n} eV.`],
        [`Find the work function in eV.`, 2*n, `Subtract Kmax at λ from the photon energy at λ.`, `Φ = ${3*n} − ${n} = ${2*n} eV.`]
      ];
    }],
    [22, "Infer collected electrons per second", "Current magnitude equals collected charge per second. Divide current by e to obtain the electron rate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A photocell collects saturation current ${16*n} nA. Use e = 1.6 × 10⁻¹⁹ C.`,
        [`Find the electron collection rate in units of 10¹¹ electrons/s.`, n, `Convert the current from nA to C/s and divide by the elementary charge.`, `The rate is ${n} × 10¹¹ electrons/s.`],
        [`At that constant current, find the collected electron count in units of 10¹¹ electrons after 3 s.`, 3*n, `Multiply the rate by three seconds.`, `The count is ${3*n} × 10¹¹ electrons.`]
      ];
    }],
    [43, "Use quantum efficiency to predict a current", "Quantum efficiency here is the fraction of incident photons that produce collected electrons. The saturation current is e times the collection rate.", variant => {
      const n = 2 + variant % 4;
      return [
        `A detector receives ${4*n} × 10¹² photons/s. Its quantum efficiency is 25% and e = 1.6 × 10⁻¹⁹ C.`,
        [`Find the electron collection rate in units of 10¹² per second.`, n, `Multiply incident rate by 1/4.`, `The collected rate is ${n} × 10¹² per second.`],
        [`Find its saturation current in μA.`, 16*n/10, `Multiply by e and convert A to μA.`, `The current is ${16*n/10} μA.`]
      ];
    }],
    [22, "Connect photon energy to the final voltage of an isolated emitter", "An isolated emitter losing electrons becomes positive. In this ideal model it stops losing charge when eV reaches the initial Kmax, and Q = CV.", variant => {
      const n = 2 + variant % 4;
      return [
        `An isolated photocathode has capacitance ${2*n} pF to its surroundings. Its photon energy is 6 eV and work function 2 eV. Ignore leakage.`,
        [`Find the positive voltage rise in volts when emission stops in this model.`, 4, `The final potential energy barrier equals the initial maximum of 4 eV.`, `The voltage reaches +4 V.`],
        [`Find how much positive charge in pC has accumulated.`, 8*n, `Multiply capacitance in pF by voltage.`, `Q = ${2*n} × 4 = ${8*n} pC.`]
      ];
    }],
    [23, "Start matter waves from momentum", "The de Broglie wavelength is h divided by the magnitude of momentum.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle has momentum ${2*n} × 10⁻²⁴ kg m/s. Use h = 6.6 × 10⁻³⁴ J s.`,
        [`Find its wavelength in units of 10⁻¹⁰ m.`, 3.3/n, `Divide h by momentum. The power-of-ten difference is −10.`, `λ = (6.6/${2*n}) × 10⁻¹⁰ m.`],
        [`If the momentum becomes half as large, find the wavelength in the same units.`, 6.6/n, `Wavelength and momentum are inverse.`, `The wavelength doubles to ${6.6/n} × 10⁻¹⁰ m.`]
      ];
    }],
    [23, "Compare matter waves at the same speed", "For nonrelativistic motion p = mv, so at equal speed wavelength is inversely proportional to mass.", variant => {
      const n = 2 + variant % 4;
      return [
        `A particle has wavelength ${12*n} pm. Compare a second particle of three times its mass moving at the same speed.`,
        [`Find the second particle’s wavelength in pm.`, 4*n, `With equal speed the bigger mass gives triple momentum.`, `The wavelength is ${12*n}/3 = ${4*n} pm.`],
        [`Find the second particle’s wavelength in pm if it slows to half that speed.`, 8*n, `Its momentum halves and wavelength doubles.`, `The wavelength becomes ${8*n} pm.`]
      ];
    }],
    [23, "Compare matter wavelengths at fixed mass and different energies", "For nonrelativistic particles of fixed mass, p = √(2mK), so wavelength scales as 1/√K.", variant => {
      const n = 2 + variant % 4;
      return [
        `An electron with kinetic energy K has wavelength ${6*n} pm. Compare more energetic electrons with the same mass.`,
        [`Find the wavelength in pm at 4K.`, 3*n, `Quadrupling K doubles momentum.`, `The wavelength halves to ${3*n} pm.`],
        [`Find the wavelength in pm at K/9.`, 18*n, `Reducing K to one ninth divides momentum by three.`, `The wavelength grows to ${18*n} pm.`]
      ];
    }],
    [23, "Accelerate an electron from rest", "A nonrelativistic electron accelerated from rest through voltage V gains kinetic energy eV, so its wavelength scales as 1/√V.", variant => {
      const n = 2 + variant % 4;
      return [
        `An electron accelerated from rest through ${n*n} V has a known matter wavelength λ. Compare the same setup operated at ${4*n*n} V.`,
        [`Find the new electron kinetic energy in eV.`, 4*n*n, `For a single electron, a voltage magnitude in volts gives that energy gain in eV.`, `K = ${4*n*n} eV.`],
        [`Find the new wavelength divided by λ.`, 0.5, `Potential is four times larger, so momentum doubles.`, `The wavelength ratio is 1/2.`]
      ];
    }],
    [24, "Compare neutral particles at equal energy", "At the same nonrelativistic kinetic energy, de Broglie wavelength scales as 1/√m. The relation applies to neutral particles as well.", variant => {
      const n = 2 + variant % 4;
      return [
        `A neutral particle of mass m has wavelength ${8*n} pm. A second neutral particle of mass 4m has the same kinetic energy.`,
        [`Find the second wavelength in pm.`, 4*n, `The heavier particle has twice the momentum at fixed kinetic energy.`, `Its wavelength is ${4*n} pm.`],
        [`At the same momentum as the first particle, find the heavier particle’s wavelength in pm.`, 8*n, `At matched momentum h/p is the same regardless of mass.`, `Its wavelength would then be ${8*n} pm.`]
      ];
    }],
    [25, "Compare ions accelerated through equal voltage", "From rest, a charge accelerated through voltage magnitude V gains energy equal to its charge magnitude times V. Then λ = h/√(2mK).", variant => {
      const n = 2 + variant % 4;
      return [
        `Two nonrelativistic positive ions accelerate from rest through ${10*n} V each. A has mass m and charge +e. B has mass 2m and charge +2e.`,
        [`Find the kinetic energy of B in eV.`, 20*n, `B gains twice the energy a singly charged ion would gain.`, `Its energy is 2 × ${10*n} = ${20*n} eV.`],
        [`Find B’s wavelength divided by A’s.`, 0.5, `B has twice the mass and twice the kinetic energy, so its momentum is twice A’s.`, `The wavelength ratio is 1/2.`]
      ];
    }],
    [25, "Read matter wavelength from a circular magnetic track", "For perpendicular motion in a uniform magnetic field, magnetic bending gives p = charge magnitude × B × radius. Then wavelength equals h/p.", variant => {
      const n = 2 + variant % 4;
      return [
        `A charged particle’s circular track of radius r has associated wavelength ${6*n} pm at field B.`,
        [`Find the wavelength in pm for a track of radius 3r at the same field, with the same particle.`, 2*n, `Momentum triples when radius triples and B is fixed.`, `The wavelength is ${6*n}/3 = ${2*n} pm.`],
        [`Find the wavelength in pm for radius r at twice the original field.`, 3*n, `At original radius and doubled B, momentum doubles.`, `The wavelength becomes ${6*n}/2 = ${3*n} pm.`]
      ];
    }],
    [25, "Fit standing matter waves into a simple model", "With nodes at two boundaries a distance L apart, allowed wavelengths satisfy L = jλ/2. Here j counts the number of half-wavelengths.", variant => {
      const n = 2 + variant % 4;
      return [
        `A one-dimensional standing-wave model has length ${3*n} nm and nodes at both ends.`,
        [`Find the wavelength in nm for the lowest mode j = 1.`, 6*n, `One half-wavelength fills the length.`, `λ₁ = 2L = ${6*n} nm.`],
        [`Find the wavelength in nm for j = 3.`, 2*n, `Three half-wavelengths fit in the same length.`, `λ₃ = 2L/3 = ${2*n} nm.`]
      ];
    }],
    [18, "Connect a measured stopping voltage to electron wavelength", "The stopping voltage gives Kmax. For a fixed electron mass, larger Kmax gives a shorter de Broglie wavelength among the fastest electrons.", variant => {
      const n = 2 + variant % 4;
      return [
        `Light of photon energy ${5*n} eV ejects electrons from a metal of work function ${n} eV. A second beam is chosen to give four times the first Kmax.`,
        [`Find the first beam’s stopping magnitude in V.`, 4*n, `Subtract the work function and use eVs = Kmax.`, `Its stopping magnitude is ${4*n} V.`],
        [`Find the fastest electrons’ de Broglie wavelength for the second beam divided by that for the first.`, 0.5, `Increasing kinetic energy fourfold doubles momentum in the nonrelativistic regime.`, `The wavelength ratio is 1/2.`]
      ];
    }]
  ]
};
