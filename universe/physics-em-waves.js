// Original guided problems based on ALLEN’s Electromagnetic Waves module.
(window.KgPhysicalCourses ||= {})['p-em-waves'] = {
  name: "EM Waves",
  source: "ALLEN · Electromagnetic Waves",
  lessons: [
    [2, "Read a vacuum wavelength", "A wavelength is the distance between neighboring points in phase. In vacuum, frequency times wavelength equals c.", variant => {
      const n = 2 + variant % 4;
      return [
        `A vacuum wave has frequency ${30*n} MHz. Use c = 3 × 10⁸ m/s.`,
        [`Find its wavelength in metres.`, 10/n, `Convert MHz to Hz before dividing speed by frequency.`, `λ = 300/${30*n} m = 10/${n} m.`],
        [`Find the wavelength in metres if the frequency doubles.`, 5/n, `At fixed speed, doubling frequency halves the wavelength.`, `The wavelength becomes 5/${n} m.`]
      ];
    }],
    [3, "Turn wavelength into wave number", "The angular wave number k is 2π divided by wavelength. A cycle is 2π radians.", variant => {
      const n = 2 + variant % 4;
      return [
        `An EM wave in vacuum has wavelength 1/${n} m and phase kx − ωt.`,
        [`Find k in units of π rad/m.`, 2*n, `Divide 2π by the wavelength.`, `k = ${2*n}π rad/m.`],
        [`Find the phase increase in units of π radians when x increases by 1/${4*n} m at fixed time.`, 0.5, `Distance times wave number is the spatial phase change.`, `The change in magnitude is ${2*n}π/${4*n} = π/2.`]
      ];
    }],
    [7, "Track a vacuum signal’s travel time", "Time of flight in vacuum is distance divided by c. A reflected pulse traverses the distance twice.", variant => {
      const n = 2 + variant % 4;
      return [
        `A light pulse crosses an empty gap of ${30*n} km. Use c = 300,000 km/s.`,
        [`Find its one-way travel time in microseconds.`, 100*n, `First find time in seconds, then multiply by 10⁶.`, `t = ${30*n}/300000 s = ${100*n} μs.`],
        [`Find the total time in microseconds for a pulse reflected at the far end and returning to the emitter.`, 200*n, `The return adds the same time as the outward flight.`, `Total time is ${200*n} μs.`]
      ];
    }],
    [4, "Keep frequency fixed across a boundary", "A stationary interface preserves the frequency. Wavelength changes in proportion to the speed in the medium.", variant => {
      const n = 2 + variant % 4;
      return [
        `A monochromatic wave has vacuum wavelength ${12*n} cm and enters a transparent medium where its speed is three quarters of c.`,
        [`Find the wavelength in cm inside the material.`, 9*n, `Multiply the vacuum wavelength by the ratio of speeds.`, `λmedium = ${12*n} × 3/4 = ${9*n} cm.`],
        [`Find the frequency inside divided by the incident frequency.`, 1, `The source and stationary boundary keep the oscillation rate fixed.`, `The frequency ratio is 1.`]
      ];
    }],
    [3, "Choose the perpendicular field directions", "In a plane wave, E, B and propagation are perpendicular, and E × B points along propagation.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plane wave propagates along +z. At a given point its electric field is ${n} V/m along +x. Take +y as +1 and −y as −1.`,
        [`Give the magnetic field direction code.`, 1, `Choose the y direction for which +x × y points along +z.`, `+x × +y is +z, so the code is +1.`],
        [`Give the magnetic field direction code a half-cycle later at that same point.`, -1, `After a half-cycle the electric field reverses, while the propagation direction is fixed.`, `Both fields reverse, so B points along −y, code −1.`]
      ];
    }],
    [3, "Read propagation direction from phase", "A traveling wave advances by moving a point of constant phase. For ω and k positive, kx − ωt propagates toward increasing x.", variant => {
      const n = 2 + variant % 4;
      return [
        `The electric field in a vacuum wave is Eᵧ = ${n} cos(kx + ωt) V/m, with k and ω positive. Code +x as +1 and −x as −1.`,
        [`Give the propagation direction code.`, -1, `For fixed phase, kx must decrease as ωt increases.`, `The phase moves in −x, code −1.`],
        [`At x = 0 and t = 0, give the magnetic field direction code taking +z as +1 and −z as −1.`, -1, `At the origin E points +y. Its cross product with B must point −x.`, `+y × −z is −x, giving code −1 for B.`]
      ];
    }],
    [4, "Identify what transverse means", "For the oscillating portion of a vacuum plane wave, the field components along propagation are zero.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plane wave propagates along z. At one instant E has components Eₓ = ${3*n} V/m and Eᵧ = ${4*n} V/m.`,
        [`Find its oscillatory E𝓏 in V/m.`, 0, `The electric field lies in the plane transverse to z.`, `E𝓏 = 0 V/m.`],
        [`Find the total instantaneous electric field magnitude in V/m.`, 5*n, `Combine the mutually perpendicular x and y components.`, `The 3–4–5 triangle gives ${5*n} V/m.`]
      ];
    }],
    [2, "Match electric and magnetic amplitudes", "In a vacuum traveling wave, maximum electric and magnetic fields satisfy E₀ = cB₀, and their instantaneous magnitudes have the same ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wave has peak B = ${n} nT. Take c = 3 × 10⁸ m/s.`,
        [`Find peak E in V/m.`, 3*n/10, `Convert nT to T, then multiply by c.`, `E₀ = 3 × 10⁸ × ${n} × 10⁻⁹ = ${3*n/10} V/m.`],
        [`At a point and time where the magnitude of E is half its peak, find the magnitude of B in nT.`, n/2, `The two fields oscillate in phase in a traveling wave.`, `B is also half its peak, giving ${n/2} nT.`]
      ];
    }],
    [7, "Convert RMS field strength consistently", "For a sine wave, RMS field equals peak field divided by √2. Use peak with peak or RMS with RMS in E = cB.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sinusoidal vacuum wave has electric RMS field ${6*n} V/m, with c = 3 × 10⁸ m/s.`,
        [`Find the corresponding magnetic RMS field in nT.`, 20*n, `Divide the RMS electric field by c and convert to nT.`, `Brms = ${20*n} nT.`],
        [`Find the peak magnetic field as the coefficient of √2 nT.`, 20*n, `The peak is the RMS magnetic field multiplied by √2.`, `B₀ = ${20*n}√2 nT.`]
      ];
    }],
    [2, "Use the field constants to predict speed", "In a linear isotropic medium, wave speed is 1/√(με). Relative to vacuum it changes by 1/√(μrεr).", variant => {
      const n = 2 + variant % 4;
      return [
        `In a simplified lossless material, relative permeability is 1 and relative permittivity is ${n*n}. A monochromatic wave of frequency 300 MHz enters it.`,
        [`Find the refractive index c/v in this model.`, n, `Take the square root of the product of relative material constants.`, `c/v = √${n*n} = ${n}.`],
        [`Find the wavelength in cm in this material.`, 100/n, `The vacuum wavelength is 1 m, or 100 cm, and frequency stays fixed.`, `The material wavelength is 100/${n} cm.`]
      ];
    }],
    [2, "Use the electric flux law", "Gauss’s electric law relates the signed flux through a closed surface to its enclosed charge by qenc/ε₀.", variant => {
      const n = 2 + variant % 4;
      return [
        `One patch of a closed surface has outward electric flux ${8*n} N m²/C, while all other patches together have inward flux of magnitude ${3*n} N m²/C.`,
        [`Find total signed electric flux in N m²/C.`, 5*n, `Take inward contribution with a negative sign.`, `The total is ${8*n} − ${3*n} = ${5*n} N m²/C.`],
        [`Give the enclosed charge as a coefficient of ε₀ N m²/C.`, 5*n, `Multiply the total electric flux by ε₀.`, `The coefficient is ${5*n}.`]
      ];
    }],
    [2, "Balance magnetic flux across a closed surface", "Gauss’s magnetic law gives zero total signed magnetic flux through a closed surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `One region of a closed surface has outward magnetic flux ${6*n} μWb. A second region has inward flux ${2*n} μWb.`,
        [`Find the signed flux in μWb through these first two regions combined.`, 4*n, `Outward flux is positive and inward flux is negative.`, `The first two regions sum to ${4*n} μWb.`],
        [`Find the signed magnetic flux in μWb through all remaining regions.`, -4*n, `The total over the entire closed surface is zero.`, `The remaining flux must be −${4*n} μWb.`]
      ];
    }],
    [2, "Use a changing magnetic flux to get electric circulation", "Faraday’s law relates the electric field circulation around a stationary loop to the negative rate of change of magnetic flux.", variant => {
      const n = 2 + variant % 4;
      return [
        `The outward magnetic flux through a stationary loop changes at a constant rate of +${3*n} mWb/s. Counterclockwise circulation is positive.`,
        [`Find the signed circulation of E in mV.`, -3*n, `Use the negative of the flux rate.`, `The circulation is −${3*n} mV.`],
        [`If the flux rate changes to −${6*n} mWb/s, find the signed circulation in mV.`, 6*n, `Negate the new rate including its sign.`, `The circulation is +${6*n} mV.`]
      ];
    }],
    [1, "Find displacement current from electric flux", "Displacement current is ε₀ times the electric flux rate. Through a fixed area in a uniform normal E, flux is EA.", variant => {
      const n = 2 + variant % 4;
      return [
        `The normal electric field through area 0.20 m² changes uniformly at ${5*n} × 10⁶ V/(m s).`,
        [`Find the electric flux rate in units of 10⁶ V m/s.`, n, `Multiply the electric field rate by the fixed area.`, `The flux rate is ${5*n} × 0.20 × 10⁶ = ${n} × 10⁶ V m/s.`],
        [`Using ε₀ ≈ 9 × 10⁻¹² F/m, find the displacement current in μA.`, 9*n, `Multiplying 10⁻¹² by 10⁶ gives 10⁻⁶, which corresponds to microamps.`, `Id ≈ ${9*n} μA.`]
      ];
    }],
    [1, "Compare a wire current with the current across a capacitor gap", "For an ideal parallel-plate capacitor, the charging current in the wire equals the displacement current through the whole gap.", variant => {
      const n = 2 + variant % 4;
      return [
        `A capacitor charges at ${4*n} mA. Neglect fringing and leakage, so its field is uniform over the plate area.`,
        [`Find the displacement current in mA through the full plate area.`, 4*n, `The displacement current is the rate of change of plate charge.`, `It equals the wire current, ${4*n} mA.`],
        [`Find the displacement current in mA through an inner region containing one-quarter of the area.`, n, `With a uniform field rate, displacement current is proportional to the covered area.`, `It is ${4*n}/4 = ${n} mA.`]
      ];
    }],
    [2, "Combine conduction and displacement currents", "Ampère–Maxwell circulation is μ₀ times the sum of signed enclosed conduction and displacement currents.", variant => {
      const n = 2 + variant % 4;
      return [
        `An oriented surface spanning a closed path cuts a conductor carrying +${5*n} mA and a separate electric-flux region with equivalent displacement current −${2*n} mA.`,
        [`Find the signed total current term in mA.`, 3*n, `Sum both terms with signs from the same surface normal.`, `The effective total is ${5*n} − ${2*n} = ${3*n} mA.`],
        [`Give the circulation of B as a coefficient of μ₀ × 10⁻³ A.`, 3*n, `Multiply the total current in amperes by μ₀.`, `The coefficient of μ₀ × 10⁻³ A is ${3*n}.`]
      ];
    }],
    [1, "Find the field around a charging capacitor’s axis", "Between ideal circular plates, displacement current is spread uniformly. A concentric circular path encloses a fraction r²/R² of that current.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal circular capacitor with plate radius 4 cm charges at ${8*n} mA. Use circular symmetry and neglect fringing.`,
        [`Find the enclosed displacement current in mA for a path at r = 2 cm.`, 2*n, `Half the radius encloses one quarter of the area.`, `Ienc = ${8*n}/4 = ${2*n} mA.`],
        [`Find the field magnitude at r = 2 cm divided by its magnitude at r = 4 cm.`, 0.5, `Inside, enclosed current scales with r² while path length scales with r.`, `B scales with r, so the ratio is 0.5.`]
      ];
    }],
    [3, "Track the instantaneous Poynting vector", "The instantaneous energy flux is S = E × B/μ₀. For a single vacuum plane wave its magnitude scales with E².", variant => {
      const n = 2 + variant % 4;
      return [
        `A vacuum wave has instantaneous electric field magnitude ${2*n} V/m at point A and ${4*n} V/m at point B, both at the same time.`,
        [`Find the ratio of magnetic field magnitudes B at point B to B at point A.`, 2, `Each local B magnitude equals the local E magnitude divided by c.`, `The magnetic magnitudes have the same ratio, 2.`],
        [`Find the energy flux magnitude at point B divided by that at point A.`, 4, `Both field magnitudes double in the cross product.`, `The instantaneous energy flux increases by 2 × 2 = 4.`]
      ];
    }],
    [9, "Split stored energy between the two fields", "An ideal plane wave in vacuum has equal instantaneous electric and magnetic energy densities.", variant => {
      const n = 2 + variant % 4;
      return [
        `At a particular point and time, a vacuum wave has total energy density ${6*n} nJ/m³.`,
        [`Find the magnetic energy density in nJ/m³.`, 3*n, `The two contributions are equal in a vacuum plane wave.`, `The magnetic share is ${3*n} nJ/m³.`],
        [`If both field magnitudes double, find the total energy density in nJ/m³.`, 24*n, `Each energy contribution is proportional to its squared field.`, `Both shares quadruple, giving ${24*n} nJ/m³ in total.`]
      ];
    }],
    [8, "Convert average energy density to intensity", "A traveling vacuum wave carries energy at speed c, so average intensity is c times the average total energy density.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal vacuum wave has average electric energy density ${5*n} nJ/m³. Take c = 3 × 10⁸ m/s.`,
        [`Find its average total energy density in nJ/m³.`, 10*n, `Add an equally large average magnetic contribution.`, `The total average density is ${10*n} nJ/m³.`],
        [`Find the wave intensity in W/m².`, 3*n, `Multiply the total density in J/m³ by c.`, `I = ${10*n} × 10⁻⁹ × 3 × 10⁸ = ${3*n} W/m².`]
      ];
    }],
    [3, "Scale the average intensity of a wave", "At fixed medium, the average intensity of a sinusoidal plane wave is proportional to the square of its peak electric field.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sinusoidal vacuum wave has peak electric field E₀ and average intensity ${4*n} W/m².`,
        [`Find the intensity in W/m² if peak electric field doubles.`, 16*n, `Doubling peak field multiplies its square by four.`, `Intensity becomes ${16*n} W/m².`],
        [`Find the intensity in W/m² if peak electric field instead halves from E₀.`, n, `Halving peak field quarters the intensity.`, `Intensity becomes ${4*n}/4 = ${n} W/m².`]
      ];
    }],
    [7, "Spread radiation over a sphere", "An isotropic source without absorption gives average intensity P/(4πr²).", variant => {
      const n = 2 + variant % 4;
      return [
        `An isotropic laboratory source has average power ${16*n}π W. Compare spherical observation surfaces at 1 m and 2 m from it.`,
        [`Find the intensity in W/m² at 1 m.`, 4*n, `Divide power by the sphere area of 4π m².`, `The intensity is ${4*n} W/m².`],
        [`Find the intensity in W/m² at 2 m.`, n, `Doubling radius quadruples the area.`, `The intensity falls to ${4*n}/4 = ${n} W/m².`]
      ];
    }],
    [3, "Compare absorbing and reflecting radiation pressure", "At normal incidence in vacuum, radiation pressure is I/c for perfect absorption and 2I/c for perfect reflection.", variant => {
      const n = 2 + variant % 4;
      return [
        `A beam of average intensity ${6*n} W/m² strikes a surface normally. Use c = 3 × 10⁸ m/s.`,
        [`Find the pressure in nPa for a perfect absorber.`, 20*n, `Divide intensity by c and multiply Pa by 10⁹.`, `Pressure is ${20*n} nPa.`],
        [`Find the pressure in nPa for a perfect reflector.`, 40*n, `Reversal of momentum doubles the force per area.`, `Pressure doubles to ${40*n} nPa.`]
      ];
    }],
    [3, "Find force on a partially reflecting target", "For normal incidence on an opaque target with reflectance ρ, pressure is (1 + ρ)I/c because the rest is absorbed.", variant => {
      const n = 2 + variant % 4;
      return [
        `An opaque foil of area 0.20 m² faces a beam of intensity ${3*n} W/m² normally. Exactly half the incident power reflects straight back. Use c = 3 × 10⁸ m/s.`,
        [`Find the intercepted power in W.`, 3*n/5, `Multiply intensity by the illuminated area.`, `P = ${3*n} × 0.20 = ${3*n/5} W.`],
        [`Find the resulting force in nN.`, 3*n, `The force is (1 + 0.50) times intercepted power divided by c.`, `F = 1.5 × (${3*n/5})/(3 × 10⁸) N = ${3*n} nN.`]
      ];
    }],
    [6, "Locate a microwave by frequency and wavelength", "Radio and microwave wavelengths can be compared using c = fλ. A few gigahertz is in the microwave range.", variant => {
      const n = 2 + variant % 4;
      return [
        `A microwave signal has frequency ${3*n} GHz in vacuum. Take c = 3 × 10⁸ m/s.`,
        [`Find its wavelength in centimetres.`, 10/n, `Use frequency in hertz and convert metres to centimetres.`, `λ = 10/${n} cm.`],
        [`Find the vacuum wavelength in centimetres at half the original frequency.`, 20/n, `Halving frequency doubles wavelength.`, `The wavelength becomes 20/${n} cm.`]
      ];
    }],
    [5, "Compare visible color with ultraviolet by wavelength", "Higher-frequency light has shorter vacuum wavelength. A 600 nm wave is visible while a 300 nm wave is ultraviolet.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spectrometer compares wavelength 600 nm with 300 nm. Its signal path contains ${n} cm of vacuum, with c = 3 × 10⁸ m/s.`,
        [`Find the ratio of ultraviolet frequency to visible frequency.`, 2, `Use the inverse wavelength ratio.`, `The ratio is 600/300 = 2.`],
        [`Find the ratio of travel time through the path for ultraviolet divided by visible light.`, 1, `All electromagnetic frequencies share the same vacuum speed.`, `The distance and speed are the same, so the time ratio is 1.`]
      ];
    }],
    [8, "Relate photon energy to spectral frequency", "Photon energy is hf, so for vacuum waves it is also hc/λ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A beam’s photons have energy ${n} keV at wavelength λ. Compare a second beam with photon wavelength λ/4.`,
        [`Find the photon energy in keV in the second beam.`, 4*n, `Photon energy is inversely proportional to wavelength.`, `The new energy is ${4*n} keV.`],
        [`For a fixed total delivered energy, find the photon count in the second beam divided by the count in the first beam.`, 0.25, `The energy per photon has increased fourfold.`, `The same total energy requires one quarter as many photons.`]
      ];
    }],
    [2, "Connect an electrical oscillator to its radiated wave", "Oscillating charges can radiate at their oscillation frequency. The wavelength is set by the medium’s propagation speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A simplified transmitting oscillator repeats every ${n} ns and radiates into vacuum. Use c = 3 × 10⁸ m/s.`,
        [`Find its oscillation frequency in GHz.`, 1/n, `The reciprocal of a period in nanoseconds gives frequency in GHz.`, `The frequency is 1/${n} GHz.`],
        [`Find the radiated wavelength in cm.`, 30*n, `Multiply c by the period in seconds and convert metres to centimetres.`, `λ = 3 × 10⁸ × ${n} × 10⁻⁹ m = ${30*n} cm.`]
      ];
    }],
    [4, "Compare atmospheric transmission of two bands", "The atmosphere, including ozone, can attenuate ultraviolet much more than selected visible wavelengths. Transmission fraction multiplies incident intensity.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a simplified model the same incident intensity of ${10*n} W/m² reaches the top of the atmosphere in each of two bands. The transmitted fractions are 0.1 for the UV band and 0.8 for the visible band.`,
        [`Find the transmitted UV intensity in W/m².`, n, `Multiply incident UV intensity by 0.1.`, `The transmitted UV intensity is ${n} W/m².`],
        [`Find the ratio of transmitted visible intensity to transmitted UV intensity.`, 8, `The incident intensities match, so divide the transmitted fractions.`, `The ratio is 0.8/0.1 = 8.`]
      ];
    }],
    [7, "Estimate a line-of-sight horizon", "For a small transmitter height h compared with planetary radius R, the geometric horizon distance is approximately √(2Rh).", variant => {
      const n = 2 + variant % 4;
      return [
        `A transmitter stands at height ${4*n} m above an ideal spherical surface. Ignore atmospheric refraction and terrain.`,
        [`If height rises to ${9*n} m, find the new horizon distance divided by the old one.`, 1.5, `The radius is fixed, so the ratio is the square root of the height ratio.`, `The ratio is √(9/4) = 1.5.`],
        [`Treating the coverage as a flat disc, find the new coverage area divided by the old area.`, 2.25, `Disc area scales as the square of horizon distance.`, `The ratio is 1.5² = 2.25.`]
      ];
    }]
  ]
};
