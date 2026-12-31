// Original guided problems based on the elasticity section of ALLEN’s Properties of Matter module.
(window.KgPhysicalCourses ||= {})['p-elasticity'] = {
  name: 'Elasticity',
  source: 'ALLEN · Properties of Matter',
  lessons: [
    [1, "Start with stress", "Axial stress measures a force spread over a cross-sectional area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rod with cross-sectional area 4 mm² carries a tensile load of ${8*n} N. Use 1 N/mm² = 1 MPa.`,
        [`Find its tensile stress in MPa.`, 2*n, `Divide the axial force by the area in mm².`, `σ = ${8*n}/4 = ${2*n} MPa.`],
        [`Find the stress in MPa if the same load acts on twice the cross-sectional area.`, n, `With force fixed, twice the area gives half the stress.`, `The new stress is ${8*n}/8 = ${n} MPa.`]
      ];
    }],
    [2, "Measure strain relative to the original length", "Longitudinal strain is the signed fractional change in length.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire that was ${n} m long stretches by ${2*n} mm.`,
        [`Find its longitudinal strain.`, 0.002, `Convert both lengths to the same unit.`, `ε = ${2*n}/${1000*n} = 0.002.`],
        [`Give the extension as a percentage of the original length.`, 0.2, `Multiply the fractional strain by 100%.`, `The extension is 0.2%.`]
      ];
    }],
    [2, "Keep track of compression signs", "Taking tension as positive, compression gives negative axial stress and strain.", variant => {
      const n = 2 + variant % 4;
      return [
        `A 0.5 m specimen with area 10 mm² shortens by ${n} mm under a compressive load of ${30*n} N.`,
        [`Find signed axial stress in MPa.`, -3*n, `The compressive force is signed negative.`, `σ = −${30*n}/10 = −${3*n} MPa.`],
        [`Find signed axial strain.`, -0.002*n, `Divide the negative length change by 500 mm.`, `ε = −${n}/500 = −${Number((0.002*n).toPrecision(5))}.`]
      ];
    }],
    [4, "Resolve a force on a material surface", "An angled load can give both normal stress and shear stress on the same plane.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${5*n} N force acts on a face of area 5 mm². The load points into the face and makes an angle with its normal whose cosine is 0.8 and sine is 0.6.`,
        [`Find the normal stress magnitude in MPa.`, 0.8*n, `The normal force is F cos θ.`, `The stress magnitude is ${4*n}/5 = ${Number((0.8*n).toPrecision(5))} MPa.`],
        [`Find the shear stress magnitude in MPa.`, 0.6*n, `The tangential force is F sin θ.`, `The shear stress is ${3*n}/5 = ${Number((0.6*n).toPrecision(5))} MPa.`]
      ];
    }],
    [5, "Turn stress into Young’s modulus", "In the proportional region, Young’s modulus is longitudinal stress divided by longitudinal strain.", variant => {
      const n = 2 + variant % 4;
      return [
        `A material has strain 0.001 under tensile stress ${10*n} MPa. Both points in this problem are in the proportional region.`,
        [`Find Young’s modulus in GPa.`, 10*n, `Convert MPa to GPa and divide by strain.`, `Y = (${10*n}/1000)/0.001 = ${10*n} GPa.`],
        [`Find the stress in MPa at strain 0.003.`, 30*n, `In the linear region stress triples when strain triples.`, `σ = 3 × ${10*n} = ${30*n} MPa.`]
      ];
    }],
    [3, "Read a slope on a stress–strain graph", "Young’s modulus is the initial slope on a graph with stress vertical and strain horizontal.", variant => {
      const n = 2 + variant % 4;
      return [
        `The initial linear part of a material’s stress–strain graph connects (0, 0) to (0.002, ${20*n} MPa). It bends beyond that point and still recovers elastically up to ${26*n} MPa.`,
        [`Find the slope of the linear part in GPa.`, 10*n, `Use the rise in stress divided by the increase in strain.`, `Y = (${20*n}/1000)/0.002 = ${10*n} GPa.`],
        [`Find the stress interval in MPa between the end of proportionality and the elastic limit.`, 6*n, `The elastic and proportional limits are at different stresses here.`, `The interval is ${26*n} − ${20*n} = ${6*n} MPa.`]
      ];
    }],
    [3, "Separate temporary and permanent extension", "Unloading a yielded specimen can leave a permanent change after the elastic part recovers.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample extends by ${5*n} mm under load. After complete unloading, it remains ${2*n} mm longer than its original length of 1000 mm.`,
        [`Find the recovered extension in mm.`, 3*n, `Subtract the permanent change from the loaded extension.`, `The sample recovers ${5*n} − ${2*n} = ${3*n} mm.`],
        [`Find the residual strain.`, 2*n/1000, `Divide remaining extension by original length.`, `εresidual = ${2*n}/1000.`]
      ];
    }],
    [5, "Predict extension from load and geometry", "Rearranging stress over strain gives extension ΔL = FL/(AY).", variant => {
      const n = 2 + variant % 4;
      return [
        `A straight rod of length ${n} m and area 2 mm² is pulled with 200 N. Young’s modulus is 100 GPa. Assume linear elasticity.`,
        [`Find its tensile stress in MPa.`, 100, `Divide 200 N by 2 mm².`, `σ = 100 MPa.`],
        [`Find its extension in mm.`, n, `The strain is 100 MPa / 100 GPa = 0.001.`, `ΔL = 0.001 × ${n} m = ${n} mm.`]
      ];
    }],
    [5, "Compare wires of different diameters", "A circular wire’s cross-sectional area scales as the diameter squared.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two wires of equal length and material carry the same load. The thin one extends ${4*n} mm. The thick one has twice its diameter.`,
        [`Find the thick wire’s area divided by the thin wire’s area.`, 4, `Square the diameter ratio.`, `The area ratio is 2² = 4.`],
        [`Find the thick wire’s extension in mm.`, n, `Extension is inversely proportional to area at fixed F, L and Y.`, `ΔL = ${4*n}/4 = ${n} mm.`]
      ];
    }],
    [5, "Redraw a wire without changing its volume", "When length increases at fixed volume, area decreases inversely. When the modulus stays fixed, extension under the same load scales as L².", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire is redrawn so its length doubles at fixed volume and unchanged Young’s modulus. Before redrawing, a certain test load produced ${n} mm of extension in the linear region.`,
        [`Find the new area divided by original area.`, 0.5, `The product of length and area remains constant.`, `The area halves.`],
        [`Find the new extension under the same test load in mm.`, 4*n, `Length doubles and area halves in FL/(AY).`, `Extension increases fourfold to ${4*n} mm.`]
      ];
    }],
    [4, "Link breaking stress and breaking force", "For an ideal uniform tensile specimen, the breaking load is breaking stress times original cross-sectional area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A material’s breaking stress is ${20*n} MPa. A wire initially has a cross-sectional area of 3 mm².`,
        [`Find its breaking load in N.`, 60*n, `Multiply stress in N/mm² by area in mm².`, `Fbreak = ${20*n} × 3 = ${60*n} N.`],
        [`Find the breaking load in N for a wire of the same material with twice the diameter.`, 240*n, `Double the diameter and the area becomes four times larger.`, `Fbreak,new = 4 × ${60*n} = ${240*n} N.`]
      ];
    }],
    [5, "Find where a hanging wire carries the most stress", "In a uniform vertical wire, tension at a section equals the load and wire weight below it.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform wire of area 2 mm² weighs ${4*n} N and supports a load of ${6*n} N at its lower end.`,
        [`Find tension at the midpoint in N.`, 8*n, `At midpoint there is half the wire weight below the section, plus the load.`, `Tmid = ${2*n} + ${6*n} = ${8*n} N.`],
        [`Find the tensile stress at the top in MPa.`, 5*n, `The top supports the whole wire and load.`, `σtop = (${4*n} + ${6*n})/2 = ${5*n} MPa.`]
      ];
    }],
    [5, "Use average tension for extension due to self-weight", "Tension increases linearly from zero to the full weight along a freely hanging uniform wire.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform vertical wire is 1 m long. Its area is 1 mm², its weight is ${2*n} N and Y = 20 GPa. No load hangs from its bottom.`,
        [`Find the mean tensile force along it in N.`, n, `Average zero at the free end and full weight at the support.`, `The mean is ${2*n}/2 = ${n} N.`],
        [`Find its extension in mm.`, n/20, `Use ΔL = Tavg L/(AY). Here AY = 20000 N.`, `ΔL = ${n}/20000 m = ${n/20} mm.`]
      ];
    }],
    [7, "Measure lateral contraction", "For ordinary positive Poisson ratio, a positive axial strain produces a negative transverse strain.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rod of diameter ${10*n} mm is stretched to axial strain 0.01. Its Poisson ratio is 0.3.`,
        [`Find the signed transverse strain.`, -0.003, `Use εtransverse = −ν εaxial.`, `εtransverse = −0.3 × 0.01 = −0.003.`],
        [`Find the signed diameter change in mm.`, -0.03*n, `Multiply the transverse strain by the original diameter.`, `Δd = −0.003 × ${10*n} = −${Number((0.03*n).toPrecision(5))} mm.`]
      ];
    }],
    [7, "Estimate the volume change of a stretched rod", "For small strains, fractional volume change is the sum of the three perpendicular normal strains.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cylindrical sample of initial volume ${100*n} cm³ has axial strain 0.004 and Poisson ratio 0.25.`,
        [`Find the signed transverse strain in either transverse direction.`, -0.001, `Multiply axial strain by −ν.`, `εtransverse = −0.25 × 0.004 = −0.001.`],
        [`Find the first-order volume change in cm³.`, 0.2*n, `Add axial strain and twice transverse strain, then multiply by V.`, `ΔV ≈ (0.004 − 0.002) × ${100*n} = ${Number((0.2*n).toPrecision(5))} cm³.`]
      ];
    }],
    [7, "Use bulk modulus under increased pressure", "Bulk modulus K is −ΔP divided by the fractional volume change.", variant => {
      const n = 2 + variant % 4;
      return [
        `A liquid initially occupies ${n} litres. Its bulk modulus is 2 GPa. Pressure increases by 4 MPa.`,
        [`Find the signed fractional volume change.`, -0.002, `Use −ΔP/K and convert GPa to MPa.`, `ΔV/V = −4/2000 = −0.002.`],
        [`Find the volume lost in mL.`, 2*n, `Multiply the compression fraction by the initial volume in mL.`, `Volume loss = 0.002 × ${1000*n} = ${2*n} mL.`]
      ];
    }],
    [7, "Compare compressibility", "Compressibility is the reciprocal of bulk modulus. The lower bulk modulus gives the higher compression at fixed pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `At the same temperature, two materials have bulk moduli ${n} GPa and ${4*n} GPa. Each experiences a 0.04 GPa pressure increase.`,
        [`Find the compressibility of the stiffer material in GPa⁻¹.`, 1/(4*n), `Take the reciprocal of the greater bulk modulus.`, `κ = 1/${4*n} GPa⁻¹.`],
        [`Find the volume decrease of that material as a percentage.`, 1/n, `Multiply compressibility by pressure increase and convert the fraction to percent.`, `The decrease is 100 × 0.04/${4*n} = 1/${n}%.`]
      ];
    }],
    [7, "Distinguish gas bulk moduli by process", "For an ideal gas at pressure P, the local isothermal modulus is P and the local adiabatic modulus is γP.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal gas is at pressure ${100*n} kPa with γ = 1.4. Compare small compressions from this same starting state.`,
        [`Find the isothermal bulk modulus in kPa.`, 100*n, `Use PV = constant and B = −V dP/dV.`, `Biso = P = ${100*n} kPa.`],
        [`Find the adiabatic bulk modulus in kPa.`, 140*n, `Use PV^γ = constant, giving B = γP.`, `Bad = 1.4 × ${100*n} = ${140*n} kPa.`]
      ];
    }],
    [7, "Connect shear stress to sideways displacement", "For small shear, shear strain is the sideways displacement divided by the distance between faces.", variant => {
      const n = 2 + variant % 4;
      return [
        `A block’s upper face of area 10 mm² is pushed tangentially with ${2*n} N. It is 50 mm from the fixed lower face. Its shear modulus is 100 MPa.`,
        [`Find the shear strain.`, 0.002*n, `First divide force by face area, then divide the stress by shear modulus.`, `γ = (${2*n}/10)/100 = ${Number((0.002*n).toPrecision(5))}.`],
        [`Find the sideways displacement in mm.`, 0.1*n, `Multiply the shear strain by the separation of the faces.`, `δ = ${Number((0.002*n).toPrecision(5))} × 50 = ${Number((0.1*n).toPrecision(5))} mm.`]
      ];
    }],
    [3, "Relate twist angle to shear strain", "In a cylinder of length L under a small twist θ, the shear strain at radial distance r is approximately rθ/L.", variant => {
      const n = 2 + variant % 4;
      return [
        `A cylindrical sample of length ${10*n} cm and outer radius ${n} cm is twisted by 0.02 rad between its ends.`,
        [`Find the shear strain at the outer surface.`, 0.002, `Use radius and length in the same units.`, `γsurface = (${n}/${10*n}) × 0.02 = 0.002.`],
        [`Find the shear strain halfway from axis to outer surface.`, 0.001, `The strain is proportional to the radial distance.`, `At half the radius it is 0.001.`]
      ];
    }],
    [13, "Compare torsional stiffness", "At fixed material and length, a circular solid wire’s torsional stiffness varies as r⁴.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire has torsional stiffness ${n} N·m/rad. A second wire of the same material and length has twice its radius.`,
        [`Find the second wire’s torsional stiffness in N·m/rad.`, 16*n, `Raise the radius ratio to the fourth power.`, `The new stiffness is 2⁴ × ${n} = ${16*n} N·m/rad.`],
        [`Find the torque in N·m to twist the second wire by 0.05 rad.`, 0.8*n, `Multiply the torsional stiffness by the angle.`, `τ = ${16*n} × 0.05 = ${Number((0.8*n).toPrecision(5))} N·m.`]
      ];
    }],
    [8, "Calculate energy stored during a gradual load", "In the linear range, the force–extension graph is a triangle and its area gives stored energy.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wire is stretched slowly from zero load to tension ${20*n} N and final extension 3 mm.`,
        [`Find the force–extension slope in N/mm.`, 20*n/3, `In the linear region divide final force by final extension.`, `k = ${20*n}/3 N/mm.`],
        [`Find the stored energy in mJ.`, 30*n, `The area is half the final force times final extension. A N·mm is a mJ.`, `U = ½ × ${20*n} × 3 = ${30*n} mJ.`]
      ];
    }],
    [8, "Find strain energy density", "Energy per unit volume is the area under the stress–strain graph. For a linear elastic path it is ½σε.", variant => {
      const n = 2 + variant % 4;
      return [
        `A specimen of volume ${5*n} cm³ reaches stress 40 MPa at strain 0.002 on the linear part of the graph.`,
        [`Find the strain energy density in kJ/m³.`, 40, `Multiply half the stress in Pa by strain, then convert to kJ/m³.`, `u = ½ × 40000000 × 0.002 = 40000 J/m³ = 40 kJ/m³.`],
        [`Find total stored energy in J.`, 0.2*n, `Convert cm³ to m³ and multiply by energy density in J/m³.`, `U = 40000 × ${5*n} × 10⁻⁶ = ${Number((0.2*n).toPrecision(5))} J.`]
      ];
    }],
    [9, "Treat a rod as an axial spring", "The axial stiffness k = AY/L depends on both material and geometry.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rod has area 4 mm², Young’s modulus 50 GPa and length ${n} m.`,
        [`Find its axial stiffness in kN/m.`, 200/n, `Convert area and modulus to SI, then divide AY by length.`, `AY = 200000 N, so k = 200/${n} kN/m.`],
        [`Find the load in N for an axial extension of 0.5 mm.`, 100/n, `Multiply stiffness by the extension. A kN/m is a N/mm.`, `F = (200/${n}) × 0.5 = 100/${n} N.`]
      ];
    }],
    [9, "Connect two rods in series", "Series elements carry the same axial force and their individual extensions add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two light rods joined end to end have axial stiffnesses 100 and 300 N/mm. A tensile load of ${30*n} N is applied.`,
        [`Find the extension of the stiffer rod in mm.`, 0.1*n, `Both rods carry the same load. Divide by 300 N/mm.`, `ΔL₂ = ${30*n}/300 = ${Number((0.1*n).toPrecision(5))} mm.`],
        [`Find the total extension in mm.`, 0.4*n, `The softer rod stretches ${Number((0.3*n).toPrecision(5))} mm. Add the two extensions.`, `ΔLtotal = ${Number((0.1*n).toPrecision(5))} + ${Number((0.3*n).toPrecision(5))} = ${Number((0.4*n).toPrecision(5))} mm.`]
      ];
    }],
    [10, "Share a load between parallel rods", "Parallel rods attached to the same guided rigid plate extend equally. Their loads add.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two rods have axial stiffnesses 100 and 200 N/mm. They connect a fixed plate to a guided movable plate that cannot tilt. A load of ${30*n} N pulls the movable plate normal to itself.`,
        [`Find the common extension in mm.`, 0.1*n, `Add stiffnesses because the displacements are equal.`, `δ = ${30*n}/300 = ${Number((0.1*n).toPrecision(5))} mm.`],
        [`Find the force in the stiffer rod in N.`, 20*n, `Multiply its stiffness by the shared extension.`, `F₂ = 200 × ${Number((0.1*n).toPrecision(5))} = ${20*n} N.`]
      ];
    }],
    [11, "Find thermal stress in a fixed rod", "Preventing expansion produces a compressive mechanical strain equal in magnitude to the free thermal strain.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rod has Y = 100 GPa and linear expansion coefficient 0.00002 per K. Its temperature increases by ${10*n} K. Its ends are fixed and buckling is suppressed.`,
        [`Find the strain it would have developed if free.`, 0.0002*n, `Multiply expansion coefficient by the temperature rise.`, `εfree = 0.00002 × ${10*n} = ${Number((0.0002*n).toPrecision(5))}.`],
        [`Find its signed axial stress in MPa, taking tension positive.`, -20*n, `The compressive mechanical strain cancels the free expansion strain.`, `σ = −100000 × ${Number((0.0002*n).toPrecision(5))} = −${20*n} MPa.`]
      ];
    }],
    [12, "Constrain a two-part heated rod", "Two rods in series between rigid walls develop the same axial force. Mechanical contractions must cancel the sum of free expansions.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two end-to-end rods between rigid walls have axial stiffnesses 100 and 200 N/mm. Heating would give free extensions of ${Number((0.3*n).toPrecision(5))} mm and ${Number((0.6*n).toPrecision(5))} mm, respectively. Assume no buckling.`,
        [`Find the sum of free extensions in mm.`, 0.9*n, `Add each section’s free expansion.`, `ΔLfree,total = ${Number((0.9*n).toPrecision(5))} mm.`],
        [`Find the shared compressive force magnitude in N.`, 60*n, `A compressive force F shortens the pair by F/100 + F/200 mm. Set this equal to the sum of free expansions.`, `F = ${Number((0.9*n).toPrecision(5))}/0.015 = ${60*n} N.`]
      ];
    }],
    [10, "Compare gradual and sudden loading", "Under a sudden constant load, the first maximum extension follows from work Fδ equalling the stored elastic energy ½kδ².", variant => {
      const n = 2 + variant % 4;
      return [
        `A fixed linear elastic support of stiffness 200 N/mm is initially unloaded. A steady ${20*n} N load can be applied slowly or switched on suddenly at zero extension. Ignore dissipation.`,
        [`Find the final extension under gradual application in mm.`, 0.1*n, `For static balance use F = kδ.`, `δstatic = ${20*n}/200 = ${Number((0.1*n).toPrecision(5))} mm.`],
        [`Find the first maximum extension under sudden application in mm.`, 0.2*n, `At the turning point speed is zero. Equate the load’s work Fδ to ½kδ².`, `The nonzero solution is δmax = 2F/k = ${Number((0.2*n).toPrecision(5))} mm.`]
      ];
    }],
    [6, "Handle tension that varies along an accelerating rod", "A pulled uniform rod on a smooth surface has tension proportional to the mass behind each cut. Its mean tension sets its total elastic extension in steady acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform rod undergoing small strain of length ${n} m and mass 2 kg is pulled along a smooth floor by a constant axial force of 20 N at one end. After transients, assume uniform acceleration and AY = 100000 N.`,
        [`Find the tension at a cut that leaves one quarter of the rod’s mass on the unpulled side, in N.`, 5, `The cut must accelerate one quarter of the mass at the same acceleration as the whole rod.`, `The tension is one quarter of 20 N, or 5 N.`],
        [`Find the total extension in mm.`, 0.1*n, `The mean tension is half the pulled-end force. Use ΔL = Tavg L/(AY).`, `ΔL = 10 × ${n}/100000 m = ${Number((0.1*n).toPrecision(5))} mm.`]
      ];
    }]
  ]
};
