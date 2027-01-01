// Original guided problems based on ALLEN’s Atomic Structure module.
(window.KgPhysicalCourses ||= {})['p-nuclei'] = {
  name: 'Nuclei',
  source: 'ALLEN · Atomic Structure',
  lessons: [
    [26, "Count the particles in a nucleus", "Atomic number Z counts protons. Mass number A counts all nucleons, so neutron number is A − Z.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model nucleus has mass number ${5*n} and atomic number ${2*n}.`,
        [`Find the proton count.`, 2*n, `Read the atomic number.`, `There are ${2*n} protons.`],
        [`Find the neutron count.`, 3*n, `Subtract proton count from the total nucleon count.`, `There are ${5*n} − ${2*n} = ${3*n} neutrons.`]
      ];
    }],
    [26, "Compare isotopes of one element", "Isotopes share a proton count. One added neutron raises mass number by one and leaves atomic number fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two isotopes of an element with Z = ${3+n} have mass numbers ${13+n} and ${15+n}.`,
        [`Find the neutron count of the lighter isotope.`, 10, `Subtract the common Z from its mass number.`, `The lighter isotope has ${13+n} − ${3+n} = 10 neutrons.`],
        [`Find the neutron count of the heavier isotope.`, 12, `Add the two units of extra mass number to the lighter isotope’s neutron count.`, `The heavier isotope has 12 neutrons.`]
      ];
    }],
    [26, "Separate isobars from isotones", "Isobars have equal A. Isotones have equal neutron number, which is A − Z.", variant => {
      const n = 2 + variant % 4;
      return [
        `Nucleus X has A = ${3*n+12} and Z = ${n+5}. Nucleus Y is an isobar of X with one more proton.`,
        [`Find A for Y.`, 3*n+12, `An isobar has the same mass number.`, `Y has A = ${3*n+12}.`],
        [`Find the neutron count of Y.`, 2*n+6, `Because Y has one more proton at the same A, it has one fewer neutron.`, `Y has ${3*n+12} − ${n+6} = ${2*n+6} neutrons.`]
      ];
    }],
    [26, "Scale radius with mass number", "The empirical estimate R = r₀A^(1/3) makes nuclear radius grow with the cube root of mass number.", variant => {
      const n = 2 + variant % 4;
      return [
        `A pair of model nuclei have mass numbers ${n} and ${8*n}. The smaller radius is ${n+1} fm.`,
        [`Find the radius of the larger nucleus in fm.`, 2*(n+1), `The mass-number factor is eight. Take its cube root.`, `The radius doubles to ${2*(n+1)} fm.`],
        [`Find the volume of the larger nucleus divided by the volume of the smaller one, treating both as spheres.`, 8, `Volume scales as the cube of radius.`, `The volume ratio is 2³ = 8.`]
      ];
    }],
    [26, "Explain the near-constant density estimate", "In the radius model, volume grows approximately in proportion to A. With mass proportional to A, average density is approximately constant.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two model nuclei have mass numbers ${n+10} and ${27*(n+10)}. Apply both scaling assumptions.`,
        [`Find the larger radius divided by the smaller radius.`, 3, `Take the cube root of the mass-number ratio.`, `The radius ratio is 3.`],
        [`Find the larger average density divided by the smaller density in the model.`, 1, `Both mass and volume increase by the same factor.`, `The ratio of densities is 27/27 = 1.`]
      ];
    }],
    [26, "Find a nuclear mass defect", "A bound nucleus has smaller mass than its separated protons and neutrons. The difference is the mass defect.", variant => {
      const n = 2 + variant % 4;
      return [
        `The summed mass of separated nucleons is ${6*n+24} milliu above an arbitrary reference. The measured nuclear mass is ${2*n+24} milliu above it. One milliu is 0.001 u.`,
        [`Find the mass defect in milliu.`, 4*n, `Subtract the measured mass from the separated total. The shared reference cancels.`, `The difference is ${6*n+24} − ${2*n+24} = ${4*n} milliu.`],
        [`Express the mass defect in u.`, n/250, `Divide the value in milliu by 1000.`, `The defect is ${4*n}/1000 u = ${n/250} u.`]
      ];
    }],
    [26, "Convert mass defect to binding energy", "Total binding energy is mass defect times c². One atomic mass unit corresponds to about 931.5 MeV/c².", variant => {
      const n = 2 + variant % 4;
      return [
        `A bound system has a mass defect of ${n/100} u. Use 931.5 MeV per u for the energy conversion.`,
        [`Find the binding energy in MeV rounded to three decimals.`, 9315*n/1000, `Multiply the mass defect in u by 931.5.`, `The binding energy is ${9315*n/1000} MeV.`],
        [`Find the binding energy in MeV for a second system with twice that mass defect.`, 1863*n/100, `The conversion factor stays fixed.`, `Twice the defect gives ${1863*n/100} MeV.`]
      ];
    }],
    [27, "Compare binding energy per nucleon", "Binding energy per nucleon compares average binding across nucleon counts, while total binding energy adds all nucleon contributions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Sample nucleus X has ${2*n+12} nucleons with total binding energy ${7*(2*n+12)} MeV. Nucleus Y has one-half as many nucleons, with an average binding energy of 8 MeV per nucleon.`,
        [`Find X’s binding energy per nucleon in MeV.`, 7, `Divide X’s total binding energy by its number of nucleons.`, `X has 7 MeV per nucleon on average.`],
        [`Find the total binding energy of Y in MeV.`, 8*(n+6), `Multiply Y’s per-nucleon value by its smaller nucleon count.`, `Y has ${n+6} nucleons and total binding energy ${8*(n+6)} MeV.`]
      ];
    }],
    [28, "Read the sign of a reaction Q value", "For a reaction written in a specified direction, Q = (total initial rest mass − total final rest mass)c².", variant => {
      const n = 2 + variant % 4;
      return [
        `A hypothetical transformation changes total rest energy from ${8*n+320} MeV to ${5*n+320} MeV.`,
        [`Find signed Q in MeV for the stated direction.`, 3*n, `Subtract final rest energy from initial rest energy.`, `Q = ${3*n} MeV.`],
        [`Find signed Q in MeV if the same transformation is reversed.`, -3*n, `Interchanging initial and final values reverses the difference.`, `The reverse Q is −${3*n} MeV.`]
      ];
    }],
    [27, "Use binding energies to compare two arrangements", "When total separated proton and neutron inventories are identical, Q is the final total binding energy minus the initial total binding energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hypothetical set of bound systems has combined binding energy ${11*n} MeV before a rearrangement and ${14*n} MeV after it. Nucleon inventories match.`,
        [`Find the energy released in MeV.`, 3*n, `A larger binding energy means lower rest energy for the same particles.`, `The released energy is ${14*n} − ${11*n} = ${3*n} MeV.`],
        [`If an alternate outcome has combined binding energy ${9*n} MeV, find signed Q for that outcome.`, -2*n, `Subtract the same initial binding energy from the alternate final one.`, `Q = ${9*n} − ${11*n} = −${2*n} MeV.`]
      ];
    }],
    [32, "Balance an alpha decay", "An alpha particle carries away two protons and two neutrons.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model parent nucleus has A = ${4*n+180} and Z = ${n+76}. It emits one alpha particle.`,
        [`Find the daughter’s mass number.`, 4*n+176, `Subtract the four alpha nucleons from the parent A.`, `The daughter has A = ${4*n+176}.`],
        [`Find the daughter’s atomic number.`, n+74, `Subtract the two alpha protons from parent Z.`, `The daughter has Z = ${n+74}.`]
      ];
    }],
    [32, "Balance beta-minus decay", "In beta-minus decay a neutron changes into a proton, emitting an electron and an antineutrino. The number of nucleons stays the same.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hypothetical parent has A = ${20+2*n} and Z = ${8+n} and undergoes one beta-minus decay.`,
        [`Find the daughter’s atomic number.`, 9+n, `The conversion adds one proton.`, `Z becomes ${9+n}.`],
        [`Find the daughter’s neutron count.`, 11+n, `After the conversion, subtract the new proton count from unchanged A.`, `The daughter has ${20+2*n} − ${9+n} = ${11+n} neutrons.`]
      ];
    }],
    [32, "Balance beta-plus decay", "In beta-plus decay a proton changes into a neutron, emitting a positron and a neutrino. The mass number stays fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hypothetical parent has A = ${18+2*n} and Z = ${10+n}. Assume one beta-plus decay is energetically allowed.`,
        [`Find the daughter’s atomic number.`, 9+n, `The nucleus loses one proton through the conversion.`, `Z becomes ${9+n}.`],
        [`Find the increase in neutron count.`, 1, `That converted proton becomes a neutron.`, `The increase is 1.`]
      ];
    }],
    [33, "Read a gamma transition from nuclear levels", "Gamma emission lowers nuclear excitation and preserves proton and neutron numbers. Ignoring recoil, photon energy equals the level difference.", variant => {
      const n = 2 + variant % 4;
      return [
        `A nucleus emits gamma radiation when its excitation falls from ${4*n} keV to ${n} keV.`,
        [`Find the photon energy in keV.`, 3*n, `Subtract the final excitation from the initial excitation.`, `The photon carries ${4*n} − ${n} = ${3*n} keV.`],
        [`Find the change in atomic number.`, 0, `A photon carries away energy without changing the proton count.`, `The change in Z is zero.`]
      ];
    }],
    [37, "Track a sequence of decays", "Add each decay’s changes in A and Z across a sequence. Alpha gives ΔA = −4 and ΔZ = −2. Beta-minus gives ΔA = 0 and ΔZ = +1.", variant => {
      const n = 2 + variant % 4;
      return [
        `In an idealized chain, a parent with A = ${4*n+188} and Z = ${80+n} undergoes ${n} alpha decays and two beta-minus decays.`,
        [`Find final A.`, 188, `Only the alpha emissions alter mass number.`, `The final A is ${4*n+188} − ${4*n} = 188.`],
        [`Find final Z.`, 82-n, `Subtract two per alpha, then add two from the two beta-minus decays.`, `Final Z is ${80+n} − ${2*n} + 2 = ${82-n}.`]
      ];
    }],
    [28, "Divide kinetic energy between decay products", "For a parent at rest decaying into two nonrelativistic products, the two momentum magnitudes match. Their kinetic energies are inversely proportional to their masses.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model decay yields fragments with masses m and 3m and total kinetic energy release ${8*n} MeV.`,
        [`Find the lighter fragment’s kinetic energy divided by the heavier fragment’s.`, 3, `At equal momentum, K = p²/(2m).`, `The lighter fragment has three times the kinetic energy.`],
        [`Find the lighter fragment’s energy in MeV.`, 6*n, `The lighter fragment takes three of the four equal shares.`, `Its share is 3/4 × ${8*n} = ${6*n} MeV.`]
      ];
    }],
    [32, "Read a beta spectrum’s endpoint", "In a beta decay, the electron or positron shares released energy with a neutral lepton and recoil. In an idealized exercise with negligible recoil, the two leptons’ energies sum to Q.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model beta transition has Q = ${8*n} keV. One electron from the transition carries ${3*n} keV. Ignore recoil and neutrino mass.`,
        [`Find the neutral lepton energy in keV for this event.`, 5*n, `Subtract electron energy from Q.`, `The other lepton carries ${8*n} − ${3*n} = ${5*n} keV.`],
        [`Find the electron’s endpoint energy in keV in this approximation.`, 8*n, `At the endpoint the other lepton can take arbitrarily little energy.`, `The endpoint is ${8*n} keV.`]
      ];
    }],
    [34, "Start with one half-life", "For an isolated population with constant decay probability per unit time, every completed half-life leaves half the previous number of undecayed nuclei.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model sample starts with ${16*n} unstable nuclei in expectation. Its half-life is 6 hours.`,
        [`Find the expected number left after 6 hours.`, 8*n, `One half-life cuts the original population in half.`, `The expectation is ${8*n}.`],
        [`Find the expected number left after 12 hours.`, 4*n, `The second half-life halves the remaining count.`, `The expected count is ${4*n}.`]
      ];
    }],
    [34, "Count decayed nuclei separately from survivors", "The fraction decayed equals one minus the surviving fraction.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample starts with ${40*n} nuclei in expectation and ages through exactly three half-lives.`,
        [`Find the expected number of undecayed nuclei.`, 5*n, `Three halvings leave one eighth.`, `The expected number remaining is ${40*n}/8 = ${5*n}.`],
        [`Find the expected number that decayed.`, 35*n, `Subtract the survivors from the starting population.`, `The expected count decayed is ${40*n} − ${5*n} = ${35*n}.`]
      ];
    }],
    [34, "Work backward from a surviving fraction", "If the survivor ratio is a power of one half, the exponent gives the number of half-lives.", variant => {
      const n = 2 + variant % 4;
      return [
        `A population falls from ${32*n} to ${2*n} expected survivors. The elapsed time is ${12*n} days.`,
        [`Find the number of elapsed half-lives.`, 4, `The ratio is 1/16 = (1/2)⁴.`, `Four half-lives have elapsed.`],
        [`Find the half-life in days.`, 3*n, `Divide the elapsed time by four.`, `The half-life is ${12*n}/4 = ${3*n} days.`]
      ];
    }],
    [34, "Use non-integer half-life counts", "At half a half-life, the surviving fraction is 1/√2. The survival law uses the real exponent t/T.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample starts with ${8*n} expected nuclei and has half-life ${4*n} hours.`,
        [`Find the time in hours at which the surviving fraction is 1/√2.`, 2*n, `The exponent of 1/2 is one half.`, `Half of ${4*n} hours is ${2*n} hours.`],
        [`Find the surviving fraction after ${6*n} hours, as a coefficient of 1/√2.`, 0.5, `The elapsed time is one and a half half-lives, or one full halving and one square-root factor.`, `The fraction is 1/(2√2), so its coefficient is 0.5.`]
      ];
    }],
    [34, "Convert a decay constant into a half-life", "For exponential decay, T½ = ln 2/λ and the mean lifetime is 1/λ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model nucleus has decay constant ln 2/(${5*n}) per day.`,
        [`Find its half-life in days.`, 5*n, `Divide ln 2 by the decay constant.`, `T½ is ${5*n} days.`],
        [`Find the mean lifetime in days as a coefficient of 1/ln 2.`, 5*n, `Take the reciprocal of the decay constant.`, `Mean lifetime is ${5*n}/ln 2 days.`]
      ];
    }],
    [39, "Interpret survival over one mean lifetime", "After one mean lifetime, survival is e⁻¹ and decay probability is 1 − e⁻¹.", variant => {
      const n = 2 + variant % 4;
      return [
        `A population of ${10*n} thousand nuclei is followed for one mean lifetime. Use e⁻¹ ≈ 0.37.`,
        [`Find the expected survivors in thousands.`, 37*n/10, `Multiply the initial population by 0.37.`, `The survivor expectation is ${37*n/10} thousand.`],
        [`Find the expected decays in thousands.`, 63*n/10, `The complementary probability is 0.63.`, `The decay expectation is ${63*n/10} thousand.`]
      ];
    }],
    [35, "Compute activity from a population", "Activity in becquerels is λN when λ is expressed per second.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model preparation has decay constant 0.02 s⁻¹ and ${500*n} undecayed nuclei in expectation.`,
        [`Find its activity in Bq.`, 10*n, `Multiply the decay constant by the current population.`, `The activity is 0.02 × ${500*n} = ${10*n} Bq.`],
        [`Find its activity in Bq after two half-lives.`, 5*n/2, `Remaining population and activity both fall by a factor of four.`, `Activity becomes ${10*n}/4 = ${5*n/2} Bq.`]
      ];
    }],
    [35, "Remove background before inferring decay", "A detector’s count rate can include a constant background. Subtract it before comparing the sample’s decay rates.", variant => {
      const n = 2 + variant % 4;
      return [
        `A detector starts at ${50*n} counts per minute, of which ${10*n} are background. At a later time it reads ${20*n} counts per minute with the same background.`,
        [`Find the initial sample-only count rate per minute.`, 40*n, `Subtract the constant background from the initial total.`, `The initial sample contributes ${40*n} counts per minute.`],
        [`Find the number of sample half-lives between readings.`, 2, `The later sample-only rate is ${10*n}, giving a corrected ratio of one quarter.`, `Two half-lives have elapsed.`]
      ];
    }],
    [35, "Compare activities for equal populations", "At a fixed undecayed population, activity is proportional to the decay constant and inversely proportional to half-life.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two independent species each have ${100*n} surviving nuclei. The half-life of B is three times that of A. A’s activity is ${9*n} Bq.`,
        [`Find B’s activity in Bq.`, 3*n, `The population is the same, so B’s longer half-life lowers the activity by three.`, `B has ${9*n}/3 = ${3*n} Bq.`],
        [`Find the sum of the two activities in Bq.`, 12*n, `Independent decay rates add.`, `The combined activity is ${9*n} + ${3*n} = ${12*n} Bq.`]
      ];
    }],
    [36, "Combine two decay probabilities per unit time", "For independent competing channels of one parent, the total decay constant is their sum. A channel’s branching fraction is its constant divided by the sum.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model parent has one decay channel at ${2*n} × 10⁻⁴ s⁻¹ and another at ${6*n} × 10⁻⁴ s⁻¹.`,
        [`Find the total decay constant as a coefficient of 10⁻⁴ s⁻¹.`, 8*n, `Add the two channel constants.`, `The coefficient is ${2*n} + ${6*n} = ${8*n}.`],
        [`Find the branching fraction of the slower channel.`, 0.25, `Divide the smaller constant by the total.`, `The branching fraction is ${2*n}/${8*n} = 0.25.`]
      ];
    }],
    [36, "Match a stable daughter count to parent survival", "In a closed model with one stable daughter per parent decay and no daughters initially, surviving parents plus daughters equal the initial parent count.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${24*n} parent nuclei initially in expectation. All decays produce one stable daughter.`,
        [`Find the expected daughters after two half-lives.`, 18*n, `After two half-lives one quarter of the parents remain.`, `The daughter expectation is ${24*n} × 3/4 = ${18*n}.`],
        [`Find the ratio of daughters to surviving parents at that point.`, 3, `The population splits into three quarters daughters and one quarter parents.`, `The ratio is 3.`]
      ];
    }],
    [37, "Read an equilibrium count in a mathematical model", "For a population with fixed inflow rate S and exponential removal constant λ, the equilibrium count solves S = λN.", variant => {
      const n = 2 + variant % 4;
      return [
        `A simulated population receives ${4*n} entries per second and removes active entries independently with constant 0.20 s⁻¹.`,
        [`Find the equilibrium active count.`, 20*n, `Divide inflow rate by the removal constant.`, `The equilibrium count is ${4*n}/0.20 = ${20*n}.`],
        [`Find the net change in active count per second at half that equilibrium count.`, 2*n, `At half the equilibrium count, removal rate is half the fixed inflow rate.`, `Net growth is ${4*n} − ${2*n} = ${2*n} per second.`]
      ];
    }],
    [28, "Connect a rest-energy release with final motion", "Total energy conservation gives Kfinal = Kinitial + Q if there are no untracked energy carriers.", variant => {
      const n = 2 + variant % 4;
      return [
        `In an abstract two-body reaction, the initial bodies have combined kinetic energy ${3*n} MeV and the reaction has Q = −${n} MeV. Assume the reaction is kinematically allowed.`,
        [`Find the final combined kinetic energy in MeV.`, 2*n, `Add the signed reaction Q to the initial kinetic energy.`, `Kfinal = ${3*n} − ${n} = ${2*n} MeV.`],
        [`For a second allowed run at twice the initial kinetic energy, find the final combined kinetic energy in MeV.`, 5*n, `The kinetic input doubles and the reaction Q stays fixed.`, `Kfinal = ${6*n} − ${n} = ${5*n} MeV.`]
      ];
    }]
  ]
};
