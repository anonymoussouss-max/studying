// Page references refer to the local ALLEN theory module. All examples are original.
(window.KgPhysicalCourses ||= {})['c-atomic-structure']={
  name:'Atomic Structure',source:'ALLEN · Atomic Structure',lessons:[
  [5,'Inside a neutral atom','Protons each carry +1 elementary charge. An electron carries −1. Neutrons add no charge.',i=>{
    const z=6+i%4;
    return [`A neutral atom contains ${z} protons.`,
      ['Total proton charge in units of e?',z,'Each proton adds one.',`Protons contribute +${z}e.`],
      ['What signed charge must the electrons supply in units of e?',-z,'Neutral means the sum is zero.',`The electrons balance this with −${z}e.`],
      ['How many electrons are there?',z,'Report a count, not a charge.',`Each electron contributes −1, so there are ${z} electrons.`]];
  }],
  [5,'When an atom loses electrons','Only the electron count changes in ordinary ion formation. Losing a negative charge leaves the ion more positive.',i=>{
    const n=1+i%3;
    return [`A neutral atom with 13 protons loses ${n} electron(s).`,
      ['How many electrons remain?',13-n,'Begin with one electron per proton.',`13 − ${n} = ${13-n} electrons.`],
      ['Find the signed ionic charge in units of e.',n,'Subtract electrons from protons.',`13 − ${13-n} = +${n}.`]];
  }],
  [5,'Convert charge into coulombs','One elementary charge has magnitude about 1.60 × 10⁻¹⁹ C. Scale the number and keep the sign.',i=>{
    const n=2+i%4;
    return [`A neutral particle accepts ${n} electrons. Use e = 1.60 × 10⁻¹⁹ C.`,
      ['Charge in units of e?',-n,'Each added electron is negative.',`The charge is −${n}e.`],
      ['Enter the signed coefficient in units of 10⁻¹⁹ C.',-n*1.6,'Multiply the signed count by 1.60.',`−${n} × 1.60 = −${(n*1.6).toFixed(1)} in the stated units.`]];
  }],
  [8,'Decode isotope notation','In the notation for a nucleus, Z counts protons and A counts protons plus neutrons. Isotopes have the same Z.',i=>{
    const a=12+i%3;
    return [`Carbon has Z = 6. Compare carbon-${a} with carbon-${a+1}.`,
      ['Neutrons in the lighter nucleus?',a-6,'Take protons out of A.',`${a} − 6 = ${a-6}.`],
      ['Neutrons in the heavier nucleus?',a-5,'Z stays fixed.',`${a+1} − 6 = ${a-5}. One extra neutron changes the isotope.`]];
  }],
  [9,'Compare isobars','Isobars share a mass number. A different proton count requires a compensating change in neutrons.',i=>{
    const a=40+2*(i%2);
    return [`Two nuclei each have A = ${a}. Their atomic numbers are 18 and 20.`,
      ['Neutrons in the first nucleus?',a-18,'Use A − Z.',`${a} − 18 = ${a-18}.`],
      ['Neutrons in the second?',a-20,'Two more protons leave two fewer neutrons.',`${a} − 20 = ${a-20}.`]];
  }],
  [9,'Find an isotone','Isotones are nuclei of different elements with equal neutron counts. Work backwards from the shared count.',i=>{
    const a=13+i%3;
    return [`A nucleus has Z = 6 and A = ${a}. Its isotone has Z = 7.`,
      ['Shared neutron count?',a-6,'First subtract.',`N = ${a} − 6 = ${a-6}.`],
      ['Mass number of the isotone?',a+1,'Add the new proton count.',`${a-6} + 7 = ${a+1}.`]];
  }],
  [8,'Average a mixture of isotopes','Imagine exactly 100 atoms. An isotope with 25% abundance occupies 25 of those places. Divide their combined mass by 100.',i=>{
    const p=20+10*(i%5);
    return [`Isotopes of mass 10 u and 11 u make up a sample. ${p}% are the heavier isotope.`,
      ['How many lighter atoms per hundred?',100-p,'All percentages add to 100.',`100 − ${p} = ${100-p}.`],
      ['Total mass of this group of 100 atoms in u?',1000+p,'Multiply each mass by its count, then add.',`10 × ${100-p} + 11 × ${p} = ${1000+p} u.`],
      ['Mean atomic mass in u?',10+p/100,'Share the total over 100 atoms.',`${1000+p} ÷ 100 = ${10+p/100} u.`]];
  }],
  [8,'Recover an unknown abundance','Start with a sample made entirely of the lighter isotope. The fraction of the mass gap covered by the mean gives the heavier fraction.',i=>{
    const p=25*(1+i%3),mean=20+p/50;
    return [`Two isotopes weigh 20 and 22 u. Their mean mass is ${mean} u.`,
      ['How far above 20 u is the mean, in u?',mean-20,'Subtract the lower endpoint.',`${mean} − 20 = ${mean-20} u.`],
      ['What percentage is the heavier isotope?',p,'Divide the rise by the full 2 u gap and multiply by 100.',`${mean-20} ÷ 2 × 100 = ${p}%.`]];
  }],
  [14,'Measure a wave','A wavelength spans two neighbouring crests. Count the gaps between crests before dividing the distance.',i=>{
    const n=3+i%4;
    return [`From the first crest to crest number ${n+1} the distance is ${n*4} m.`,
      ['How many complete wavelengths fit?',n,'Two crests enclose one gap.',`${n+1} − 1 = ${n} gaps.`],
      ['How long is one wavelength in metres?',4,'Divide the distance by the gap count.',`${4*n} ÷ ${n} = 4 m.`]];
  }],
  [14,'Frequency and period','Frequency counts cycles in one second. Period is the duration of a single cycle, so it is the reciprocal of frequency.',i=>{
    const n=2+i%4;
    return [`A wave completes ${n*3} cycles in 3 seconds.`,
      ['Frequency in hertz?',n,'Count cycles per second.',`${3*n} ÷ 3 = ${n} Hz.`],
      ['Period in seconds? A fraction is fine.',1/n,'Invert the frequency.',`One cycle takes 1/${n} s.`]];
  }],
  [14,'Nanometres to metres','Nano means one billionth. Multiplying a length in nanometres by 10⁻⁹ converts it into metres.',i=>{
    const n=4+i%4;
    return [`Light has wavelength ${n*100} nm.`,
      ['How many groups of 100 nm is this?',n,'Divide by 100.',`${n*100} nm contains ${n} groups.`],
      ['Express the wavelength in units of 10⁻⁸ m.',10*n,'Each 100 nm equals 10⁻⁷ m, or ten units of 10⁻⁸ m.',`${n} × 10⁻⁷ m = ${10*n} × 10⁻⁸ m.`]];
  }],
  [14,'Speed of light','In vacuum the product of wavelength and frequency is c. A shorter wave must pass more often to cover the same distance.',i=>{
    const n=[3,5,6][i%3];
    return [`Vacuum wavelength is ${100*n} nm. Use c = 3 × 10⁸ m/s.`,
      ['Coefficient of wavelength in 10⁻⁷ m?',n,'100 nm is 10⁻⁷ m.',`λ = ${n} × 10⁻⁷ m.`],
      ['Frequency in units of 10¹⁴ Hz?',30/n,'Divide c by λ. Convert 10¹⁵ to ten units of 10¹⁴.',`(3 ÷ ${n}) × 10¹⁵ Hz = ${30/n} × 10¹⁴ Hz.`]];
  }],
  [14,'Count waves per centimetre','Wavenumber is the reciprocal of wavelength. Its unit depends on the length unit you used.',i=>{
    const n=[4,5,8][i%3];
    return [`A wavelength is ${100*n} nm. Use 1 cm = 10⁷ nm.`,
      ['Coefficient in units of 10⁻⁵ cm?',n,'Divide nanometres by ten million.',`λ = ${n} × 10⁻⁵ cm.`],
      ['Find the wavenumber in cm⁻¹.',1e5/n,'Take the reciprocal of the entire length.',`10⁵ ÷ ${n} = ${1e5/n} cm⁻¹.`]];
  }],
  [16,'A single photon','Light transfers energy in packets. One photon carries Planck’s constant h multiplied by its frequency.',i=>{
    const n=3+i%4;
    return [`Use h ≈ 6.6 × 10⁻³⁴ J s and frequency ${n} × 10¹⁴ Hz.`,
      ['Add the two exponents before normalising. What exponent do you get?',-20,'Multiply powers of ten by adding their exponents.','−34 + 14 = −20.'],
      ['Photon energy in units of 10⁻²⁰ J?',6.6*n,'Multiply the coefficients.',`6.6 × ${n} = ${(6.6*n).toFixed(1)} in these units.`]];
  }],
  [16,'Count photons in a pulse','Identical photons carry equal energy. Divide the pulse energy by the energy of one photon.',i=>{
    const n=3+i%5;
    return [`A pulse carries ${n*4} × 10⁻¹⁶ J. Each photon carries 4 × 10⁻¹⁹ J.`,
      ['What is the ratio of the numerical coefficients?',n,'Ignore the powers of ten for one step.',`${4*n} ÷ 4 = ${n}.`],
      ['How many photons are in the pulse?',1000*n,'Subtract the exponents when dividing.',`−16 − (−19) = 3, so ${n} × 10³ = ${1000*n} photons.`]];
  }],
  [21,'Size of a hydrogen orbit','In the Bohr model of hydrogen, radius grows as the square of the level number n. Use the ground radius as your measuring unit.',i=>{
    const n=2+i%4;
    return [`Take n = ${n} for hydrogen. Approximate the first orbit radius as 0.53 Å.`,
      ['How many ground radii fit in this radius?',n*n,'Square the level number.',`${n}² = ${n*n}.`],
      ['Radius in angstroms?',0.53*n*n,'Multiply the scale factor by 0.53.',`0.53 × ${n*n} = ${(0.53*n*n).toFixed(2)} Å.`]];
  }],
  [21,'Nuclear attraction and size','For a single electron orbiting a nucleus of charge +Ze, the Bohr radius in ground hydrogen units is n²/Z.',i=>{
    const n=3+i%3;
    return [`A helium ion He⁺ has one electron at n = ${n}. Helium has two protons.`,
      ['What is Z? Use the nucleus, not the ion’s net charge.',2,'Z counts protons.','Two protons give Z = 2.'],
      ['Radius in units of the hydrogen ground radius?',n*n/2,'Square n before dividing by Z.',`${n}² ÷ 2 = ${n*n/2}.`]];
  }],
  [23,'Bound electron energy','For a one-electron species the level energy is −13.6 Z²/n² eV. Zero is the energy of a free electron at rest far away.',i=>{
    const z=1+i%3;
    return [`One electron is bound to a nucleus with Z = ${z}, at n = 2. Use the Bohr model.`,
      ['What is Z²/n²?',z*z/4,'Square each number separately.',`${z}² ÷ 4 = ${z*z/4}.`],
      ['Signed energy in eV?',-3.4*z*z,'Bound energies lie below zero.',`−13.6 × ${z*z/4} = ${(-3.4*z*z).toFixed(1)} eV.`]];
  }],
  [23,'Free an electron','Ionisation takes a bound electron up to zero energy. The minimum input equals the size of the starting energy below zero.',i=>{
    const n=[1,2,4][i%3],e=13.6/(n*n);
    return [`Hydrogen starts at n = ${n}. Use E = −13.6/n² eV.`,
      ['Initial energy in eV?',-e,'Keep the negative sign.',`−13.6 ÷ ${n*n} = −${e} eV.`],
      ['Minimum input for ionisation in eV?',e,'Subtract the initial energy from zero.',`0 − (−${e}) = ${e} eV.`]];
  }],
  [23,'Excite without ionising','An upward jump requires exactly the difference between the two levels. A negative final energy still describes a bound electron.',i=>{
    const n=[2,4][i%2],e=13.6/(n*n);
    return [`Hydrogen starts at −13.6 eV and reaches n = ${n}. Use E = −13.6/n² eV.`,
      ['Final level energy in eV?',-e,'Square n first.',`E final = −${e} eV.`],
      ['Absorbed energy in eV?',13.6-e,'Final minus initial. Subtracting a negative adds.',`−${e} + 13.6 = ${(13.6-e).toFixed(2)} eV.`]];
  }],
  [23,'Kinetic and potential energy','For a Bohr orbit the potential energy U is −2 times the kinetic energy K. The total is K + U.',i=>{
    const e=[3.4,13.6,0.85][i%3];
    return [`An electron in a Bohr orbit has potential energy −${2*e} eV.`,
      ['Find K in eV.',e,'Divide U by −2. K must be positive.',`−${2*e} ÷ (−2) = ${e} eV.`],
      ['Find total energy in eV.',-e,'Add K to the signed U.',`${e} − ${2*e} = −${e} eV.`]];
  }],
  [35,'Matter has a wavelength','For a slow particle, momentum p equals mass times speed. Its de Broglie wavelength is h/p.',i=>{
    const v=2+i%3;
    return [`A particle of mass 2 × 10⁻²⁷ kg travels at ${v} × 10³ m/s. Use h ≈ 6.6 × 10⁻³⁴ J s.`,
      ['Momentum in units of 10⁻²⁴ kg m/s?',2*v,'Multiply coefficients and add exponents.',`2 × ${v} = ${2*v}, and −27 + 3 = −24.`],
      ['Wavelength in units of 10⁻¹⁰ m?',6.6/(2*v),'Divide h by momentum.',`6.6 ÷ ${2*v} = ${(6.6/(2*v)).toFixed(3)} approximately.`]];
  }],
  [38,'A lower bound on uncertainty','The product of position and momentum uncertainties is at least h/(4π). Tightening one limit raises the minimum of the other.',i=>{
    const k=2+i%4;
    return [`A minimum-uncertainty state has Δx = 12 nm and Δp = 5 momentum units. Reduce Δx by a factor of ${k}.`,
      ['New position uncertainty in nm?',12/k,'Divide the original width by the factor.',`12 ÷ ${k} nm.`],
      ['Smallest allowed new Δp in the same units?',5*k,'Keep the minimum product fixed.',`Δp must rise by a factor of ${k} to at least ${5*k}.`]];
  }],
  [38,'Shell capacity','The principal quantum number n labels a shell. The shell has n² orbitals, each with space for two electrons.',i=>{
    const n=2+i%3;
    return [`Consider the entire n = ${n} shell.`,
      ['Number of orbitals?',n*n,'Square n.',`${n}² = ${n*n} orbitals.`],
      ['Maximum electron count?',2*n*n,'Allow two per orbital.',`2 × ${n*n} = ${2*n*n} electrons.`]];
  }],
  [38,'Which subshells exist?','Within shell n, the angular quantum number ℓ starts at zero and stops at n − 1. Values 0, 1, 2 and 3 label s, p, d and f.',i=>{
    const n=2+i%3;
    return [`List the allowed ℓ values mentally for n = ${n}.`,
      ['Largest possible ℓ?',n-1,'The upper endpoint is one below n.',`${n} − 1 = ${n-1}.`],
      ['How many different subshells are allowed?',n,'Include ℓ = 0.',`Counting 0 through ${n-1} gives ${n} subshells.`]];
  }],
  [38,'Count orbital orientations','The magnetic quantum number mℓ runs from −ℓ through zero to +ℓ. Each value identifies one orbital in that subshell.',i=>{
    const l=1+i%3;
    return [`A subshell has ℓ = ${l}.`,
      ['Lowest allowed mℓ?',-l,'Start at the negative endpoint.',`mℓ starts at −${l}.`],
      ['Number of possible mℓ values?',2*l+1,'Count the negatives, zero, then the positives.',`${l} + 1 + ${l} = ${2*l+1} orbitals.`]];
  }],
  [39,'Order the subshells','In the usual Aufbau ordering, smaller n + ℓ fills first. If the sums tie, smaller n wins. Use ℓ = 0 for s and 1 for p.',i=>{
    const n=2+i%3;
    return [`Compare ${n}p and ${n+1}s using the n + ℓ rule.`,
      ['Find n + ℓ for the p subshell.',n+1,'Add one to its shell number.',`${n} + 1 = ${n+1}. The s subshell has the same sum.`],
      ['Enter the principal quantum number of the subshell that fills first.',n,'Use the tie breaker.',`${n}p has the smaller n, so it comes before ${n+1}s.`]];
  }],
  [40,'Pair only when needed','Hund’s rule puts one electron into each equal-energy orbital before pairing. Each p subshell has three orbitals.',i=>{
    const n=4+i%3;
    return [`Place ${n} electrons in a p subshell in its lowest energy arrangement.`,
      ['How many electrons remain after one goes into each orbital?',n-3,'Subtract the first three.',`${n} − 3 = ${n-3} electrons to pair.`],
      ['How many unpaired electrons remain?',6-n,'Each new pair removes one singly occupied orbital.',`3 − ${n-3} = ${6-n} unpaired electrons.`]];
  }],
  [46,'Angular and radial nodes','A node is a region of zero probability density. For hydrogen orbitals, ℓ gives the angular node count and n − 1 gives the total.',i=>{
    const n=3+i%3;
    return [`A hydrogen electron occupies a ${n}p orbital. For p, ℓ = 1.`,
      ['Total nodes?',n-1,'Subtract one from n.',`${n} − 1 = ${n-1} total nodes.`],
      ['How many radial nodes?',n-2,'Remove the one angular node.',`${n-1} − 1 = ${n-2} radial nodes.`]];
  }],
  [49,'Photoelectric energy budget','A photon must first supply the metal’s work function. The remaining energy can become kinetic energy of one escaping electron.',i=>{
    const n=[310,400,496][i%3],e=1240/n;
    return [`Light of wavelength ${n} nm falls on a metal with work function 2 eV. Take hc = 1240 eV nm.`,
      ['Energy per photon in eV?',e,'Divide hc by the wavelength in nm.',`1240 ÷ ${n} = ${e} eV.`],
      ['Maximum kinetic energy of an emitted electron in eV?',e-2,'Subtract the work function once.',`${e} − 2 = ${(e-2).toFixed(1)} eV.`]];
  }]
]};
