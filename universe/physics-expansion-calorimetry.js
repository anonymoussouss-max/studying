// Original guided problems based on ALLEN’s Thermal Physics module.
(window.KgPhysicalCourses ||= {})['p-thermal-expansion-calorimetry'] = {
  name: 'Thermal Expansion and Calorimetry',
  source: 'ALLEN · Thermal Physics',
  lessons: [
    [1, "Convert Celsius to kelvin", "The scales have equal intervals and different zero points.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample warms from ${5*n} °C to ${5*n+12} °C.`,
        [`Find its initial temperature in K.`, 273.15+5*n, `Add 273.15 to the Celsius reading.`, `T = 273.15 + ${5*n} K.`],
        [`Find the rise in K.`, 12, `The conversion offset cancels in a difference.`, `The rise is 12 K.`]
      ];
    }],
    [1, "Separate readings from intervals", "Use F = 9C/5 + 32 for readings and ΔF = 9ΔC/5 for differences.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample starts at ${5*n} °C and warms by 10 °C.`,
        [`Find the initial Fahrenheit reading.`, 32+9*n, `Multiply the starting Celsius reading by 9/5 and add 32.`, `F = ${9*n} + 32 = ${32+9*n} °F.`],
        [`Find the rise in Fahrenheit degrees.`, 18, `Multiply the interval by 9/5 without adding the zero-point offset.`, `The rise is 18 °F.`]
      ];
    }],
    [1, "Calibrate a linear thermometer", "Match the fraction of the interval between two known points.", variant => {
      const n = 2 + variant % 4;
      return [
        `A linear sensor reads ${10*n} units at 0 °C and ${10*n+200} units at 100 °C.`,
        [`Find how many sensor units correspond to a rise of 1 °C.`, 2, `Divide the full reading difference by the full temperature difference.`, `The slope is 200/100 = 2 units per degree.`],
        [`Find the Celsius temperature when it reads ${10*n+66} units.`, 33, `Subtract the sensor’s reading at 0 °C, then divide by the slope.`, `The temperature is 66/2 = 33 °C.`]
      ];
    }],
    [2, "Find linear expansion", "At small strains a free rod changes length by αLΔT.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rod of length ${n} m warms by 50 K. Its linear expansion coefficient is 0.00002 per K.`,
        [`Find the fractional length change.`, 0.001, `Multiply expansion coefficient by temperature rise.`, `ΔL/L = 0.00002 × 50 = 0.001.`],
        [`Find the increase in length in mm.`, n, `Multiply the fraction by the original length in mm.`, `ΔL = 0.001 × ${1000*n} = ${n} mm.`]
      ];
    }],
    [2, "Find an expansion coefficient from measurements", "Solve α = ΔL/(LΔT), retaining the sign of cooling or warming.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} m rod contracts by ${n} mm while cooling by 40 K.`,
        [`Find the signed fractional length change.`, -0.001, `Convert the contraction and original length to the same unit.`, `ΔL/L = −${n}/${1000*n} = −0.001.`],
        [`Find α in units of 10⁻⁶ per K.`, 25, `Divide the negative strain by the negative temperature change.`, `α = (−0.001)/(−40) = 25 × 10⁻⁶ per K.`]
      ];
    }],
    [2, "Expand area and volume", "For small isotropic expansion, fractional area change is approximately 2αΔT and volume change 3αΔT.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cube of edge ${n} cm is heated so that each free edge length increases by a fraction of 0.001.`,
        [`Find the first-order percentage increase in face area.`, 0.2, `Add the fractional changes of two perpendicular edges.`, `The increase is 0.002, or 0.2%.`],
        [`Find the first-order volume increase in mm³.`, 3*n*n*n, `Multiply the original volume by 0.003 and convert cm³ to mm³.`, `ΔV ≈ ${n*n*n} × 0.003 × 1000 = ${3*n*n*n} mm³.`]
      ];
    }],
    [3, "Predict what a hole does when heated", "A freely heated isotropic plate expands as though the hole were filled with the same material.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plate has a circular hole of diameter ${10*n} mm. Heating produces 0.002 linear strain everywhere in the plate.`,
        [`Find the hole’s diameter increase in μm.`, 20*n, `Apply the same strain to the hole’s diameter.`, `Δd = 0.002 × ${10*n} mm = ${20*n} μm.`],
        [`Find the first-order percentage increase in hole area.`, 0.4, `Double the linear strain for a small area change.`, `ΔA/A ≈ 0.004 = 0.4%.`]
      ];
    }],
    [4, "Correct a reading from an expanded ruler", "A warmer scale with positive expansion coefficient has longer marks, so each marked centimetre represents more length.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ruler’s marks have expanded by a fraction of 0.002. A part placed against it reads ${50*n} cm.`,
        [`Find the correction to the reading in mm.`, n, `Multiply the indicated length by 0.002, then convert cm to mm.`, `Correction = 0.002 × ${50*n} cm = ${n} mm.`],
        [`Find the true length in mm.`, 501*n, `Add the positive correction to the indicated length in mm.`, `The true length is ${500*n} + ${n} = ${501*n} mm.`]
      ];
    }],
    [4, "Leave a gap between expanding segments", "Opposing ends close a gap by the sum of their motions toward it.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two equal rods, each ${n} m long and fixed only at their midpoints, face one another across a 2 mm gap. Each has α = 0.00002 per K.`,
        [`Find the gap closure in mm after a 20 K rise.`, 0.4*n, `Each free end moves by the expansion of half a rod.`, `The total closure is 1000 × ${n} × 0.00002 × 20 = ${2*n}/5 mm.`],
        [`Find the temperature rise in K that exactly closes the original gap.`, 100/n, `Set αLΔT equal to 0.002 m.`, `ΔT = 0.002/(0.00002 × ${n}) = 100/${n} K.`]
      ];
    }],
    [3, "Estimate the effect on a pendulum clock", "At fixed g, a small fractional length increase changes the period by half as much.", variant => {
      const n = 2 + variant % 4;
      return [
        `A clock’s pendulum length rises by a fraction of ${n}/10000 because of heating. The unheated clock had a period of 2 s.`,
        [`Find the first-order increase in period in ms.`, n/10, `For T proportional to √L, use ΔT/T ≈ ½ΔL/L.`, `The period grows by ${n}/10000 s, or ${n}/10 ms.`],
        [`Estimate how many seconds the clock loses over 10000 real seconds.`, n/2, `Multiply real elapsed time by the small fractional period increase.`, `Time lost is approximately 10000 × ${n}/20000 = ${n}/2 s.`]
      ];
    }],
    [3, "Constrain expansion between rigid supports", "A fixed rod has zero total strain. A compressive mechanical strain cancels free thermal strain on heating.", variant => {
      const n = 2 + variant % 4;
      return [
        `A straight rod has α = 0.00002 per K and Y = 100 GPa. It warms by ${5*n} K between rigid supports. Assume no buckling.`,
        [`Find the free thermal strain.`, 0.0001*n, `Multiply α by the temperature rise.`, `Free strain is ${n} × 10⁻⁴.`],
        [`Find the signed stress in MPa, taking tension positive.`, -10*n, `Mechanical strain is the negative of thermal strain. Multiply by Y in MPa.`, `σ = −100000 × ${n} × 10⁻⁴ = −${10*n} MPa.`]
      ];
    }],
    [5, "Distinguish real and apparent liquid expansion", "Apparent expansion relative to a container is liquid expansion minus expansion of the container’s capacity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A vessel is full with ${n} L of liquid. On warming, the liquid volume increases by 0.004 of its initial value and the vessel capacity by 0.001 of that value.`,
        [`Find the real expansion in mL.`, 4*n, `Multiply the original volume in mL by 0.004.`, `The liquid expands by ${4*n} mL.`],
        [`Find the overflow in mL.`, 3*n, `The extra capacity takes up part of the new liquid volume.`, `Overflow is ${4*n} − ${n} = ${3*n} mL.`]
      ];
    }],
    [6, "Match rods that keep the same length difference", "If α₁L₁ equals α₂L₂, equal temperature changes cause equal length changes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A brass rod of length ${n} m has α = 0.00002 per K. A steel rod has α = 0.00001 per K. Both are free.`,
        [`Find the steel length in m so their length difference remains fixed when heated equally.`, 2*n, `The smaller coefficient needs proportionally more length.`, `Lsteel = 2 × ${n} = ${2*n} m.`],
        [`Find each rod’s expansion in mm for a rise of 50 K.`, n, `Use either product αL, then multiply by ΔT.`, `Each grows by 0.00002 × ${n} × 50 m = ${n} mm.`]
      ];
    }],
    [5, "Follow water near its density maximum", "Pure water has a density maximum near 4 °C at ordinary pressure. Below that, warming toward 4 °C reduces its volume.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed flexible container holds ${n} kg of pure water. Its measured volume falls by ${2*n} mL as it warms from 1 °C to 4 °C, then rises by ${3*n} mL from 4 °C to a higher temperature.`,
        [`Find the signed volume change from 1 °C to 4 °C in mL.`, -2*n, `The first interval is a contraction.`, `ΔV₁ = −${2*n} mL, with density increasing.`],
        [`Find the total signed change after both intervals in mL.`, n, `Add the contraction and subsequent expansion.`, `ΔV = −${2*n} + ${3*n} = ${n} mL.`]
      ];
    }],
    [27, "Calculate heat for a temperature rise", "Within one phase and for constant specific heat, Q = mcΔT.", variant => {
      const n = 2 + variant % 4;
      return [
        `A metal of mass ${n} kg has specific heat 500 J/(kg·K). Its temperature rises by 8 K.`,
        [`Find the heat capacity of the sample in J/K.`, 500*n, `Multiply the material’s specific heat by the sample mass.`, `C = ${n} × 500 = ${500*n} J/K.`],
        [`Find the heat absorbed in kJ.`, 4*n, `Multiply heat capacity by 8 K and convert J to kJ.`, `Q = ${500*n} × 8 J = ${4*n} kJ.`]
      ];
    }],
    [28, "Use a molar heat capacity", "With molar capacity, use amount in moles instead of mass.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample contains ${n} mol and has molar heat capacity 30 J/(mol·K). Its temperature falls by 4 K without a phase change.`,
        [`Find the sample’s heat capacity in J/K.`, 30*n, `Multiply moles by molar heat capacity.`, `C = ${30*n} J/K.`],
        [`Find signed heat absorbed by the sample in J.`, -120*n, `Cooling gives a negative temperature change.`, `Q = ${30*n} × (−4) = −${120*n} J.`]
      ];
    }],
    [28, "Find the water equivalent of a calorimeter", "Water equivalent is the mass of water with the same heat capacity as the object.", variant => {
      const n = 2 + variant % 4;
      return [
        `A calorimeter’s heat capacity is ${42*n} J/K. Use water specific heat 4200 J/(kg·K).`,
        [`Find its water equivalent in g.`, 10*n, `Divide the calorimeter’s heat capacity by water’s specific heat and convert kg to g.`, `mwater,eq = ${42*n}/4200 kg = ${10*n} g.`],
        [`Find the heat it absorbs in J when it warms by 5 K.`, 210*n, `Multiply its heat capacity by 5 K.`, `Q = ${210*n} J.`]
      ];
    }],
    [32, "Mix equal masses of water", "In an insulated vessel of negligible heat capacity, the heat lost by the warm portion equals the heat gained by the cool portion.", variant => {
      const n = 2 + variant % 4;
      return [
        `Mix ${n} kg of water at 20 °C with ${n} kg at 50 °C. Use c = 4200 J/(kg·K).`,
        [`Find final equilibrium temperature in °C.`, 35, `The two portions have equal heat capacities, so average their temperatures.`, `T = (20 + 50)/2 = 35 °C.`],
        [`Find heat gained by the cooler portion in kJ.`, 63*n, `Multiply mass by specific heat and the 15 K rise.`, `Q = ${n} × 4200 × 15 J = ${63*n} kJ.`]
      ];
    }],
    [32, "Mix unequal heat capacities", "The equilibrium temperature is an average weighted by heat capacity.", variant => {
      const n = 2 + variant % 4;
      return [
        `An insulated vessel contains a 20 °C object of heat capacity ${2*n} kJ/K and a 50 °C object of heat capacity ${n} kJ/K.`,
        [`Find final temperature in °C.`, 30, `Set the cool object’s gain equal to the warm object’s loss.`, `2(T − 20) = 50 − T gives T = 30 °C.`],
        [`Find heat transferred to the cooler body in kJ.`, 20*n, `The cooler body rises by 10 K.`, `Q = ${2*n} × 10 = ${20*n} kJ.`]
      ];
    }],
    [33, "Include the calorimeter in the heat balance", "A calorimeter shares the final temperature and may absorb some of the warm sample’s heat.", variant => {
      const n = 2 + variant % 4;
      return [
        `An insulated calorimeter holding cool water starts at 20 °C. The water has heat capacity ${n} kJ/K and the calorimeter has ${n} kJ/K. Add warm water with heat capacity ${2*n} kJ/K at 60 °C.`,
        [`Find the final temperature in °C.`, 40, `The two cool capacities add up to the warm capacity.`, `Equal effective capacities give T = (20 + 60)/2 = 40 °C.`],
        [`Find heat absorbed by the calorimeter alone in kJ.`, 20*n, `Multiply its own heat capacity by its temperature rise.`, `Qcal = ${n} × 20 = ${20*n} kJ.`]
      ];
    }],
    [33, "Measure an unknown specific heat", "Set the hot sample’s energy loss equal to the cool sample’s energy gain in an insulated setup.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hot metal block of mass ${n} kg at 80 °C heats 0.5 kg of water from 20 °C to 30 °C in an insulated container of negligible heat capacity. Use water c = 4200 J/(kg·K).`,
        [`Find the water’s heat gain in J.`, 21000, `Multiply 0.5 kg by c and the 10 K rise.`, `Qwater = 21000 J.`],
        [`Find the metal’s specific heat in J/(kg·K).`, 420/n, `The metal loses the same heat as it cools through 50 K.`, `cmetal = 21000/(${n} × 50) = 420/${n} J/(kg·K).`]
      ];
    }],
    [28, "Use latent heat at constant temperature", "A phase change can absorb heat without raising temperature when two phases coexist at fixed pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `At ordinary pressure, melt ${10*n} g of ice initially at 0 °C. Use Lf = 336 J/g.`,
        [`Find the required heat in J.`, 3360*n, `Multiply the mass melted by the latent heat per gram.`, `Q = ${10*n} × 336 = ${3360*n} J.`],
        [`Find the final temperature in °C just as the last ice melts.`, 0, `No energy has been added to warm the newly melted water.`, `The final temperature is 0 °C.`]
      ];
    }],
    [33, "Heat ice through three stages", "Warm the ice to its melting point, melt it, then warm the resulting water.", variant => {
      const n = 2 + variant % 4;
      return [
        `Heat ${10*n} g of ice from −10 °C to water at +10 °C. Use cice = 2.1 J/(g·K), Lf = 336 J/g and cwater = 4.2 J/(g·K).`,
        [`Find the heat needed to bring the ice to 0 °C in J.`, 210*n, `Use the specific heat of ice for the first 10 K.`, `Qice = ${10*n} × 2.1 × 10 = ${210*n} J.`],
        [`Find the total heat in J for all three stages.`, 3990*n, `Add latent heat ${3360*n} J and water warming ${420*n} J to the first stage.`, `Qtotal = ${3990*n} J.`]
      ];
    }],
    [32, "Check whether all the ice melts", "Test the available heat at 0 °C against the latent heat needed before solving for a warmer equilibrium.", variant => {
      const n = 2 + variant % 4;
      return [
        `Mix ${20*n} g of water at 20 °C with ${10*n} g of ice at 0 °C in an insulated vessel. Take cwater = 4.2 J/(g·K) and Lf = 336 J/g.`,
        [`Find the heat the warm water gives up reaching 0 °C in J.`, 1680*n, `Multiply the water’s mass, specific heat and 20 K cooling interval.`, `Q = ${20*n} × 4.2 × 20 = ${1680*n} J.`],
        [`Find the mass of ice remaining after equilibrium in g.`, 5*n, `The available energy melts ${1680*n}/336 = ${5*n} g, less than the initial amount.`, `Ice remaining is ${10*n} − ${5*n} = ${5*n} g. The mixture stays at 0 °C.`]
      ];
    }],
    [32, "Use excess heat after all the ice melts", "Once the phase change completes, excess energy warms all the liquid.", variant => {
      const n = 2 + variant % 4;
      return [
        `Mix ${40*n} g of water at 30 °C with ${10*n} g of ice at 0 °C. The vessel is insulated with negligible heat capacity. Use cwater = 4.2 J/(g·K) and Lf = 336 J/g.`,
        [`Find the heat left to warm the final liquid after melting, using 0 °C as the reference, in J.`, 1680*n, `Subtract the melting requirement from the heat available by cooling the original water to 0 °C.`, `The balance is ${5040*n} − ${3360*n} = ${1680*n} J.`],
        [`Find the equilibrium temperature in °C.`, 8, `The final water mass includes both portions.`, `T = ${1680*n}/(${50*n} × 4.2) = 8 °C.`]
      ];
    }],
    [29, "Condense steam and cool the condensate", "On cooling steam at ordinary pressure, count the released latent heat before cooling the liquid.", variant => {
      const n = 2 + variant % 4;
      return [
        `At ordinary pressure, ${n} g of steam at 100 °C condenses completely and the resulting liquid cools to 80 °C. Use Lv = 2260 J/g and cwater = 4.2 J/(g·K).`,
        [`Find the heat released by condensation alone in J.`, 2260*n, `Multiply the steam mass by latent heat.`, `Qcond = ${2260*n} J.`],
        [`Find the total heat released in J.`, 2344*n, `Add the heat released by the liquid cooling by 20 K.`, `Qtotal = ${2260*n} + ${84*n} = ${2344*n} J.`]
      ];
    }],
    [33, "Check whether all the steam condenses", "Compare heat needed to bring the colder contents to the boiling point with the latent heat available from steam.", variant => {
      const n = 2 + variant % 4;
      return [
        `In an insulated chamber at 1 atm, ${n} g of steam at 100 °C meets ${10*n} g of water at 80 °C. Use Lv = 2260 J/g and cwater = 4.2 J/(g·K).`,
        [`Find the heat needed to warm the original water to 100 °C in J.`, 840*n, `Use the original water mass and a rise of 20 K.`, `Qrequired = ${840*n} J.`],
        [`Find the mass of steam that condenses in g.`, 42*n/113, `Condensation of the entire steam mass would supply more heat than required. Divide the required heat by latent heat.`, `mcond = ${840*n}/2260 = ${42*n}/113 g. Steam and liquid remain at 100 °C.`]
      ];
    }],
    [31, "Read the slope of a heating curve", "At constant heater power during one phase, dT/dt = P/C.", variant => {
      const n = 2 + variant % 4;
      return [
        `A heater supplies ${10*n} W to a ${n} kg solid. The temperature rises at 0.05 K/s without any losses or phase change.`,
        [`Find the sample’s heat capacity in J/K.`, 200*n, `Divide power by the temperature rise per second.`, `C = ${10*n}/0.05 = ${200*n} J/K.`],
        [`Find the solid’s specific heat in J/(kg·K).`, 200, `Divide sample heat capacity by mass.`, `c = ${200*n}/${n} = 200 J/(kg·K).`]
      ];
    }],
    [32, "Read a phase-change plateau", "At constant heater power, the plateau records time spent adding latent heat to the sample.", variant => {
      const n = 2 + variant % 4;
      return [
        `An insulated ${n} kg specimen melts entirely during a 200 s flat segment of its heating curve. Heater power is ${50*n} W.`,
        [`Find the heat supplied during the plateau in kJ.`, 10*n, `Multiply constant power by 200 s and convert J to kJ.`, `Q = ${50*n} × 200 J = ${10*n} kJ.`],
        [`Find latent heat of fusion in kJ/kg.`, 10, `Divide plateau energy by the mass melted.`, `Lf = ${10*n}/${n} = 10 kJ/kg.`]
      ];
    }],
    [30, "Use coexistence on a phase diagram", "A pure substance at equilibrium has two phases on a phase boundary and three phases at the triple point.", variant => {
      const n = 2 + variant % 4;
      return [
        `A closed system is held at the triple point of pure water. It contains ${n} g of ice, ${2*n} g of liquid and ${n} g of vapour.`,
        [`How many phases coexist?`, 3, `Count the distinct physical states at this equilibrium point.`, `Solid, liquid and vapour coexist: three phases.`],
        [`Find the fraction of the total mass in the liquid phase.`, 0.5, `Total all three masses before taking the fraction.`, `The liquid accounts for ${2*n}/${4*n} = 0.5 of the mass.`]
      ];
    }]
  ]
};
