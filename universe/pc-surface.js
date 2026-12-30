// Original exercises based on the rendered ALLEN Colloidal State and Surface Chemistry module.
(() => {
const choice = (ask, answer, other, hint, work, variant) => {
  const index = variant % 2;
  return [ask, index, hint, work, index ? [other, answer] : [answer, other]];
};
(window.KgPhysicalCourses ||= {})['c-surface-chemistry'] = {
  name: 'Surface Chemistry',
  source: 'ALLEN · Colloidal State and Surface Chemistry',
  lessons: [
    [17, "Find where the particles collect", "Adsorption is enrichment at an interface. Absorption describes entry throughout the bulk.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a model, ${n} molecules stay on a pellet's outer faces and ${2*n} enter its bulk. Count the two groups separately.`,
        choice(`Which process describes the particles on the faces?`, "Adsorption", "Absorption", `Look at where those particles end up.`, `Adsorption describes accumulation at an interface.`, variant),
        [`How many molecules were adsorbed at the outer faces?`, n, `Count only the surface group.`, `Exactly ${n} molecules stayed at the surface.`]
      ];
    }],
    [18, "Name the solid and the attached molecules", "The adsorbent provides the surface. The adsorbate is the species collected at that surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A porous carbon grain binds ${n} marker molecules on its surface.`,
        choice(`What is the adsorbent?`, "The carbon grain", "The marker molecules", `Which substance provides the surface?`, `The carbon is the adsorbent.`, variant),
        [`How many marker molecules make up the adsorbate in this example?`, n, `Count molecules that attached.`, `The adsorbate consists of ${n} marker molecules.`]
      ];
    }],
    [18, "Measure uptake per gram", "Adsorption capacity can be expressed as uptake divided by adsorbent mass.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} g adsorbent sample captures ${12*n} mg of a dissolved solute.`,
        [`Find total solute uptake in mg.`, 12*n, `Use the mass captured, excluding the solid mass.`, `The uptake is ${12*n} mg.`],
        [`Find uptake per gram in mg/g.`, 12, `Divide captured mass by adsorbent mass.`, `${12*n} ÷ ${n} = 12 mg/g.`]
      ];
    }],
    [20, "Create surface by subdividing", "Splitting a cube into smaller equal cubes increases the total exposed area if the pieces are separated.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cube of edge ${2*n} cm is cut into eight equal cubes, with each edge divided in half. All the small cubes are separated.`,
        [`Find the edge of each small cube in cm.`, n, `There are two small edges along one original edge.`, `Each small cube has edge ${n} cm.`],
        [`Find total final area divided by the original area.`, 2, `Each cube has one quarter of the original area and there are eight.`, `8 × 1/4 = 2. The available geometrical surface doubles.`]
      ];
    }],
    [18, "Separate desorbed from retained material", "Desorption releases material previously held at a surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A surface initially holds ${8*n} μmol. A change releases ${3*n} μmol.`,
        choice(`What is the release process called?`, "Desorption", "Adsorption", `The molecules leave the surface.`, `The release is desorption.`, variant),
        [`Find the percentage of the starting surface material that remains.`, 62.5, `Subtract released amount, then compare with the start.`, `${5*n}/${8*n} × 100 = 62.5%.`]
      ];
    }],
    [19, "Read signs in an adsorption free-energy model", "Adsorption can release heat and reduce the adsorbate's freedom. Use both terms in ΔG = ΔH − TΔS.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 300 K, assume ΔH = −${10*n} kJ/mol and ΔS = −${20*n} J/(mol·K) for the stated change.`,
        [`Find signed TΔS in kJ/mol.`, -6*n, `Multiply by 300 and convert J to kJ.`, `TΔS = −${6*n} kJ/mol.`],
        [`Find ΔG in kJ/mol.`, -4*n, `Subtract the negative entropy term from ΔH.`, `−${10*n} − (−${6*n}) = −${4*n} kJ/mol.`]
      ];
    }],
    [23, "Compare physical and chemical adsorption", "Physisorption relies on intermolecular attractions. Chemisorption involves chemical bonding at surface sites.", variant => {
      const n = 2 + variant % 4;
      return [
        `Sample A reversibly binds ${n} gas molecules by weak intermolecular attraction. Sample B binds molecules through new surface bonds.`,
        choice(`Which adsorption describes sample A?`, "Physisorption", "Chemisorption", `Identify the interaction in sample A.`, `Weak intermolecular binding is physisorption.`, variant),
        choice(`Which adsorption describes sample B?`, "Chemisorption", "Physisorption", `Look for bond formation.`, `New surface chemical bonds indicate chemisorption.`, variant)
      ];
    }],
    [22, "Find remaining adsorption sites", "An activated chemisorption process can require a barrier to be crossed. In the stated single-layer model a site accepts one molecule at a time.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model surface has ${5*n} accessible sites, with ${3*n} occupied after exposure.`,
        [`Find the vacant-site count.`, 2*n, `Subtract occupied sites from all sites.`, `${5*n} − ${3*n} = ${2*n} sites remain vacant.`],
        [`What percentage of the sites are occupied?`, 60, `Use occupied sites divided by total sites.`, `3/5 × 100 = 60%.`]
      ];
    }],
    [24, "Read an isotherm", "An adsorption isotherm relates uptake to pressure while keeping temperature fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `At 300 K uptake is recorded at ${n} bar and ${2*n} bar. The temperature stays 300 K.`,
        choice(`Which variable is held fixed for this comparison?`, "Temperature", "Pressure", `Both observations use 300 K.`, `Temperature is fixed in an isotherm.`, variant),
        [`Find the factor by which pressure increased.`, 2, `Divide the second pressure by the first.`, `The pressure doubled.`]
      ];
    }],
    [25, "Apply the Freundlich law", "For a fitted pressure range, x/m = kPᵃ, where a is the slope of a log–log plot. Here a = 1/2.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model uses k = ${n} mg/g when pressure P is entered in bar numerically. The pressure is 9 bar.`,
        [`Find P to the power 1/2.`, 3, `Take the square root.`, `√9 = 3.`],
        [`Find x/m in mg/g.`, 3*n, `Multiply the power by k.`, `${n} × 3 = ${3*n} mg/g.`]
      ];
    }],
    [25, "Infer a Freundlich exponent", "At fixed temperature, compare two uptake values by taking their ratio. The constant k cancels.", variant => {
      const n = 2 + variant % 4;
      return [
        `Pressure rises from ${n} to ${8*n} bar. Uptake doubles within a valid Freundlich range.`,
        [`Find the pressure ratio.`, 8, `Divide the second pressure by the first.`, `The pressure ratio is eight.`],
        [`Find the exponent a in 8ᵃ = 2.`, 1/3, `Ask which power of eight equals two.`, `8^(1/3) = 2, so a is 1/3.`]
      ];
    }],
    [25, "Read the log–log intercept", "If pressure and uptake use stated units, log₁₀(x/m) = log₁₀k + a log₁₀P.", variant => {
      const n = 2 + variant % 4;
      return [
        `A fitted line has intercept ${n/10} and slope 0.5. Calculate at P = 100 bar in the fitted units.`,
        [`Find the slope term at 100 bar.`, 1, `Multiply the slope by log₁₀(100).`, `0.5 × 2 = 1.`],
        [`Find log₁₀(x/m) at 100 bar.`, 1+n/10, `Add the intercept and the slope term.`, `1 + ${n/10} = ${1+n/10}.`]
      ];
    }],
    [26, "State the Langmuir model", "A simple Langmuir surface has equivalent occupied-or-empty sites, with at most one adsorbate molecule per site.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model adsorbent exposes ${n*100} equivalent sites and supports a single complete layer.`,
        [`How many molecules can one site hold at once?`, 1, `Use the single-occupancy assumption.`, `One site holds at most one adsorbate molecule.`],
        [`Find the full-monolayer capacity in molecules.`, 100*n, `Multiply the site count by one.`, `The full monolayer holds ${100*n} molecules.`]
      ];
    }],
    [27, "Compute Langmuir coverage", "With pressure P and adsorption parameter K, the model gives fractional coverage θ = KP/(1 + KP).", variant => {
      const n = 2 + variant % 4;
      return [
        `Take K = ${n} bar⁻¹ and P = ${1/n} bar. Use the exact pressure P = 1/${n} bar.`,
        [`Find the dimensionless product KP.`, 1, `Multiply inverse bar by bar.`, `K × P = ${n} × 1/${n} = 1.`],
        [`Find the fraction of sites covered.`, 0.5, `Use 1/(1 + 1).`, `Half the sites are occupied.`]
      ];
    }],
    [27, "Find pressure from desired coverage", "Invert the Langmuir expression to get KP = θ/(1 − θ).", variant => {
      const n = 2 + variant % 4;
      return [
        `A surface has K = ${n} bar⁻¹ and the target coverage is 0.80.`,
        [`Find KP.`, 4, `Divide occupied fraction by vacant fraction.`, `0.80/0.20 = 4.`],
        [`Find required pressure in bar.`, 4/n, `Divide dimensionless KP by K.`, `The required pressure is 4/${n} bar.`]
      ];
    }],
    [28, "See saturation at high pressure", "When KP is large, coverage approaches one. The vacant fraction is 1/(1 + KP).", variant => {
      const n = 2 + variant % 4;
      return [
        `For one surface, KP = ${10*n-1}.`,
        [`Find the vacant fraction as a percentage.`, 10/n, `Divide 100 by 1 + KP.`, `The percentage is 100/${10*n} = 10/${n}.`],
        [`Find the percentage covered.`, 100-10/n, `Subtract vacancies from 100%.`, `Coverage is 100 − 10/${n} percent.`]
      ];
    }],
    [28, "Test the low-pressure approximation", "If KP is much smaller than one, θ ≈ KP. The exact denominator makes true coverage a little smaller.", variant => {
      const n = 2 + variant % 4;
      return [
        `A low-pressure system has KP = ${n/100}.`,
        [`Find approximate coverage percentage using θ ≈ KP.`, n, `Multiply KP by 100.`, `The low-pressure estimate is ${n}%.`],
        [`Find exact percentage coverage to three decimal places.`, 100*n/(100+n), `Keep the 1 + KP in the denominator.`, `The exact result is approximately ${(100*n/(100+n)).toFixed(3)}%.`]
      ];
    }],
    [1, "Read the size scale of a colloid", "The module's classroom scale places colloidal particles around 1 to 100 nm. Boundaries depend on the convention used.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take particles of diameter ${10*n} nm. Compare them with a 1 μm particle.`,
        [`Convert the colloid diameter to μm.`, n/100, `1 μm equals 1000 nm.`, `${10*n} nm = ${n/100} μm.`],
        choice(`Which sample lies in the module's colloidal size range?`, "The smaller particles", "The 1 μm particle", `Compare both diameters in nanometres.`, `${10*n} nm fits the indicated scale, while 1 μm is 1000 nm.`, variant)
      ];
    }],
    [2, "Identify a dispersed phase", "A colloid has dispersed particles and a continuous medium surrounding them.", variant => {
      const n = 2 + variant % 4;
      return [
        `A fog model has ${n} liquid droplets surrounded by air.`,
        choice(`What is the dispersed phase?`, "Liquid", "Gas", `Which material is divided into droplets?`, `The water droplets are dispersed liquid.`, variant),
        choice(`What is the continuous medium?`, "Gas", "Liquid", `Which phase surrounds the droplets?`, `Air is the continuous gas.`, variant)
      ];
    }],
    [2, "Distinguish foams and emulsions", "Dispersed gas in a liquid is a foam. Dispersed liquid in another immiscible liquid is an emulsion.", variant => {
      const n = 2 + variant % 4;
      return [
        `Sample A has ${n} gas bubbles in a continuous liquid. Sample B has droplets of oil in continuous water.`,
        choice(`Classify A.`, "Foam", "Emulsion", `Identify whether the dispersed phase is gas or liquid.`, `Gas bubbles in liquid make a foam.`, variant),
        choice(`Classify B.`, "Emulsion", "Foam", `Both phases in B are liquids.`, `Oil droplets in water make an emulsion.`, variant)
      ];
    }],
    [4, "Compare affinity for the solvent", "Lyophilic particles have substantial affinity for their dispersion medium. Lyophobic particles interact more weakly with it.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a model sol, ${n} tagged particles retain a stabilising layer of surrounding solvent. A second sol has very weak solvent affinity.`,
        choice(`How is the strongly solvated dispersion classified?`, "Lyophilic", "Lyophobic", `The suffix indicates affinity for the medium.`, `Strong affinity is lyophilic behaviour.`, variant),
        choice(`Which dispersion is usually easier to redisperse after gentle removal of the medium?`, "The lyophilic sol", "The lyophobic sol", `Consider which particles are stabilised by the medium.`, `Lyophilic sols are generally easier to redisperse, all else equal.`, variant)
      ];
    }],
    [7, "Purify a colloid by dialysis", "A suitable membrane lets small ions pass while retaining larger colloidal particles.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal dialysis step starts with ${5*n} mmol free small ions and leaves ${n} mmol next to the retained colloid. Assume no ions are generated.`,
        choice(`What can cross this membrane in the model?`, "Small ions", "The colloidal particles", `Distinguish the two sizes.`, `The membrane permits small ions to cross.`, variant),
        [`Find small ions removed from the colloid side in mmol.`, 4*n, `Subtract ions left from ions present at the start.`, `${5*n} − ${n} = ${4*n} mmol.`]
      ];
    }],
    [8, "Concentrate a sol by ultrafiltration", "A suitable ultrafilter retains colloidal particles and lets some solvent pass. Retaining particle amount while reducing volume raises concentration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample of volume ${2*n} mL is concentrated to ${n} mL with no colloid lost.`,
        [`Find the ratio of final volume to initial volume.`, 0.5, `Divide the remaining volume by the starting volume.`, `The volume is now one half.`],
        [`Find the ratio of final colloid concentration to initial concentration.`, 2, `The same particles occupy half the space.`, `Concentration doubles.`]
      ];
    }],
    [9, "Interpret light scattering", "The Tyndall effect makes a beam path visible because colloidal particles scatter light.", variant => {
      const n = 2 + variant % 4;
      return [
        `A detector records ${n} signal units with the same beam and clear medium, and ${5*n} units with a colloid. Assume a simple additive background.`,
        choice(`What explains the visible beam path through the colloid?`, "Light scattering", "Complete absorption", `Think of light redirected toward your eyes.`, `Colloidal particles scatter light sideways.`, variant),
        [`Find the background-subtracted signal in the given units.`, 4*n, `Subtract the measurement without colloid.`, `${5*n} − ${n} = ${4*n} signal units.`]
      ];
    }],
    [10, "Distinguish particle and liquid motion", "Electrophoresis is directed motion of charged dispersed particles in an electric field. Electroosmosis is motion of the liquid relative to a fixed charged surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `In one test, particles move ${n} mm toward the positive electrode. In another, particles are immobilised and liquid moves.`,
        choice(`What is the first phenomenon?`, "Electrophoresis", "Electroosmosis", `Which part is moving in the first test?`, `The dispersed particles move, so it is electrophoresis.`, variant),
        choice(`What sign of charge is consistent with the particles moving to the positive electrode?`, "Negative", "Positive", `Opposite charges attract.`, `Negative particles move toward the positive electrode in this setup.`, variant)
      ];
    }],
    [10, "Read a double-layer charge balance", "A charged colloidal surface attracts oppositely charged ions. In a specified simplified neutral total, their charges balance.", variant => {
      const n = 2 + variant % 4;
      return [
        `Model a surface charge of −${4*n} elementary-charge units and use only divalent counterions of charge +2.`,
        [`How many counterions neutralise that total charge?`, 2*n, `Each counterion contributes +2.`, `${2*n} × 2 = +${4*n}.`],
        [`If only half that counterion count is included, what is the combined signed charge in units of e?`, -2*n, `Half gives +${2*n}. Add it to the surface charge.`, `−${4*n} + ${2*n} = −${2*n}.`]
      ];
    }],
    [11, "Compare protective colloids", "Under the same gold-number test conditions, a smaller required mass indicates stronger protective action.", variant => {
      const n = 2 + variant % 4;
      return [
        `Protectant A has a gold number of ${n} mg. Protectant B requires ${4*n} mg in the same standard test.`,
        choice(`Which protectant works at the smaller added mass?`, "A", "B", `Compare the needed masses directly.`, `A requires less mass for the same protective result.`, variant),
        [`Find B's required mass divided by A's.`, 4, `Divide the two test masses.`, `B requires four times the mass.`]
      ];
    }],
    [12, "Identify the coagulating counterion", "For a negatively charged sol, positive counterions can promote coagulation. Higher counterion valence often gives stronger coagulation under similar conditions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Consider ${n} separate samples of the same negatively charged sol and compare Na⁺ and Ca²⁺ as counterions under similar conditions.`,
        choice(`Which counterion has the higher valence?`, "Ca²⁺", "Na⁺", `Use the magnitude of the positive charge.`, `Ca²⁺ has valence two.`, variant),
        choice(`Which is generally more effective per mole under the Hardy–Schulze trend?`, "Ca²⁺", "Na⁺", `Apply the trend to the counterion that opposes the sol charge.`, `The divalent counterion generally coagulates more effectively under comparable conditions.`, variant)
      ];
    }],
    [14, "Use a dilution test for an emulsion", "An emulsion can usually be diluted with its own continuous phase without changing its type.", variant => {
      const n = 2 + variant % 4;
      return [
        `An oil-in-water emulsion contains ${n} mL of oil in droplets and ${4*n} mL of aqueous medium. Add another ${n} mL of water. Assume volumes add.`,
        choice(`Which phase is continuous?`, "Water", "Oil", `Read oil-in-water as oil dispersed in water.`, `Water surrounds the oil droplets.`, variant),
        [`Find oil's final volume fraction.`, 1/6, `The oil volume is unchanged and total volume increases.`, `The oil share is ${n}/${6*n} = 1/6.`]
      ];
    }],
    [16, "Track micelle formation above the CMC", "In a simple model, free surfactant concentration stays near the critical micelle concentration once micelles form. Attribute excess surfactant to micelles.", variant => {
      const n = 2 + variant % 4;
      return [
        `The CMC is ${n} mmol/L. Total surfactant is ${4*n} mmol/L. Assume aggregation number 60.`,
        [`Find mmol/L of surfactant molecules associated with micelles.`, 3*n, `Subtract the approximate free surfactant concentration from the total.`, `The excess is ${3*n} mmol/L.`],
        [`Find the micelle concentration in μmol/L.`, 50*n, `Divide excess by 60 and convert mmol to μmol.`, `${3*n} ÷ 60 mmol/L = ${50*n} μmol/L.`]
      ];
    }],
  ]
};
})();
