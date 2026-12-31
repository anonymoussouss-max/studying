// Original guided problems based on the surface tension and viscosity sections of ALLEN’s Properties of Matter module.
(window.KgPhysicalCourses ||= {})['p-surface-tension-viscosity'] = {
  name: 'Surface Tension and Viscosity',
  source: 'ALLEN · Properties of Matter',
  lessons: [
    [16, "Start with force per length", "Surface tension is the tangential force per unit length across a line in one liquid interface.", variant => {
      const n = 2 + variant % 4;
      return [
        `An interface has surface tension 60 mN/m. Consider a straight line ${n} cm long across it.`,
        [`Find the line length in metres.`, n/100, `Divide centimetres by 100.`, `L = ${n}/100 m.`],
        [`Find the surface-tension force magnitude exerted across that line in mN.`, 0.6*n, `Multiply length by the surface tension for one interface.`, `F = 60 × ${n}/100 = ${3*n}/5 mN.`]
      ];
    }],
    [16, "Count both faces of a soap film", "A thin soap film has two liquid–air interfaces. Both pull on a sliding bar.", variant => {
      const n = 2 + variant % 4;
      return [
        `A soap film holds a sliding wire of length ${2*n} cm. Its surface tension is 30 mN/m on each face. Ignore friction.`,
        [`Find the force from one face in mN.`, 0.6*n, `Multiply 30 mN/m by the wire length in metres.`, `One face pulls with 30 × ${2*n}/100 = ${3*n}/5 mN.`],
        [`Find the holding force in mN.`, 1.2*n, `Double the one-face force.`, `The holding force is ${6*n}/5 mN.`]
      ];
    }],
    [16, "Use the perimeter of a thin ring", "A wet thin ring has inner and outer contact lines. Count both perimeter lengths.", variant => {
      const n = 2 + variant % 4;
      return [
        `A thin horizontal ring of radius ${n} cm is lifted from a liquid with tension 50 mN/m. Take both contact lines at radius r and their tension forces as vertical.`,
        [`Find the total contact length as a multiple of π m.`, 0.04*n, `Two circumferences contribute.`, `L = 4π × ${n}/100 m.`],
        [`Give the extra lifting force as a multiple of π mN.`, 2*n, `Multiply the total contact length by 50 mN/m.`, `F = ${2*n}π mN, in addition to the ring’s weight.`]
      ];
    }],
    [17, "Link force and surface area to work", "At constant surface tension, work against tension is T times the total increase of interfacial area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sliding wire has length 4 cm and moves ${n} cm to expand a soap film. Each face has tension 25 mN/m.`,
        [`Find the increase in total interface area in cm².`, 8*n, `Multiply the length by distance on each of the two faces.`, `ΔA = 2 × 4 × ${n} = ${8*n} cm².`],
        [`Find the work in μJ.`, 20*n, `Convert cm² to m² and mN/m to N/m.`, `W = 0.025 × ${8*n} × 10⁻⁴ J = ${20*n} μJ.`]
      ];
    }],
    [17, "Compare a drop and a soap bubble", "A spherical drop has one interface and a thin soap bubble has two. Count each spherical surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A spherical drop and thin soap bubble both have radius ${n} mm and surface tension 0.05 N/m.`,
        [`Give the drop’s surface energy as a multiple of π μJ.`, 0.2*n*n, `Use T × 4πr² and convert mm to m.`, `Udrop = 0.05 × 4π × ${n*n} × 10⁻⁶ J.`],
        [`Give the bubble’s surface energy as a multiple of π μJ.`, 0.4*n*n, `The thin bubble has twice the interface area at the same radius.`, `Ububble = ${2*n*n}/5 × π μJ.`]
      ];
    }],
    [18, "Split a drop while conserving volume", "When one sphere splits into equal drops, conserve total liquid volume to get each radius before comparing areas.", variant => {
      const n = 2 + variant % 4;
      return [
        `A drop of radius ${3*n} mm splits into 27 equal spherical drops. Assume constant surface tension.`,
        [`Find the radius of each daughter drop in mm.`, n, `Each volume is 1/27 of the starting volume, so the radius is 1/3.`, `Each daughter radius is ${n} mm.`],
        [`Find final total surface energy divided by the initial value.`, 3, `Add the areas of all 27 spheres, each with 1/9 of the original area.`, `The energy ratio is 27/9 = 3.`]
      ];
    }],
    [18, "Find the energy released by merging droplets", "At fixed tension, combining droplets lowers energy by reducing total interface area.", variant => {
      const n = 2 + variant % 4;
      return [
        `Eight drops of radius ${n} mm merge to make one sphere. The liquid has surface tension 0.05 N/m.`,
        [`Find the merged radius in mm.`, 2*n, `Eight equal volumes give twice the radius.`, `The new radius is ${2*n} mm.`],
        [`Give the surface energy released as a multiple of π μJ.`, 0.8*n*n, `Subtract the new area 4π(2r)² from eight times 4πr², then multiply by tension.`, `The release is 0.05 × 16π × ${n*n} μJ = ${4*n*n}/5 × π μJ.`]
      ];
    }],
    [19, "Find excess pressure in a drop", "For a spherical interface, the pressure inside exceeds outside by 2T/r.", variant => {
      const n = 2 + variant % 4;
      return [
        `A liquid drop of radius ${n} mm has surface tension 0.06 N/m.`,
        [`Find excess pressure in Pa.`, 120/n, `Use the radius in metres.`, `Δp = 0.12/(${n}/1000) = 120/${n} Pa.`],
        [`Find excess pressure in Pa if the radius triples.`, 40/n, `The pressure excess scales as 1/r.`, `The new excess is 40/${n} Pa.`]
      ];
    }],
    [19, "Compare a gas bubble in water and a soap bubble", "An air bubble immersed in liquid has one curved interface. A thin soap bubble in air has two.", variant => {
      const n = 2 + variant % 4;
      return [
        `Both bubbles have radius ${n} mm and each interface has tension 0.05 N/m.`,
        [`Find the excess pressure in Pa for the air bubble in water.`, 100/n, `Use 2T/r for the one interface.`, `Δp = 0.10/(${n}/1000) = 100/${n} Pa.`],
        [`Find the excess pressure in Pa for the soap bubble in air.`, 200/n, `For two interfaces use 4T/r.`, `Δp = 200/${n} Pa.`]
      ];
    }],
    [20, "Add hydrostatic pressure around a bubble", "The pressure inside an immersed air bubble equals the surrounding liquid pressure plus the curved-interface excess.", variant => {
      const n = 2 + variant % 4;
      return [
        `An air bubble of radius 0.5 mm is ${n} cm beneath an open water surface. Use ρ = 1000 kg/m³, g = 10 m/s², T = 0.05 N/m and atmospheric pressure 100000 Pa.`,
        [`Find surrounding water gauge pressure in Pa.`, 100*n, `Use ρgh, converting centimetres to metres.`, `The water gauge pressure is ${100*n} Pa.`],
        [`Find the absolute air pressure inside the bubble in Pa.`, 100200+100*n, `The air bubble has one interface, adding 2T/r = 200 Pa.`, `The air pressure is 100000 + ${100*n} + 200 = ${100200+100*n} Pa.`]
      ];
    }],
    [19, "Compare two connected soap bubbles", "At a common outside pressure, the smaller soap bubble has higher inside pressure and initially drives flow toward the larger one.", variant => {
      const n = 2 + variant % 4;
      return [
        `Soap bubbles with radii ${n} mm and ${2*n} mm are joined by a valve. Their shared surface tension is 0.05 N/m and external pressure is the same.`,
        [`Find the smaller bubble’s excess pressure in Pa.`, 200/n, `Use 4T/r with the smaller radius.`, `pSmall − pout = 200/${n} Pa.`],
        [`Find the difference pSmall − pLarge in Pa.`, 100/n, `The larger radius doubles, so its excess pressure halves.`, `pSmall − pLarge = 100/${n} Pa. Air initially flows from small to large.`]
      ];
    }],
    [21, "Read the sign of contact angle", "Measure contact angle through the liquid. The sign of cos θ determines whether the liquid rises or falls in a capillary.", variant => {
      const n = 2 + variant % 4;
      return [
        `A reference liquid with complete wetting would rise ${2*n} mm in a tube. Keep density and surface tension fixed when considering other contact angles.`,
        [`Find the signed change in height from the reservoir level in mm when cos θ = 0.5.`, n, `The capillary height is proportional to cos θ.`, `The height is +${2*n} × 0.5 = ${n} mm.`],
        [`Find the signed change in mm when cos θ = −0.5.`, -n, `A negative cosine gives depression.`, `The meniscus is ${n} mm below the reservoir surface.`]
      ];
    }],
    [22, "Balance surface pull with column weight", "The vertical tension around a tube’s rim, 2πrT cos θ, supports the raised column.", variant => {
      const n = 2 + variant % 4;
      return [
        `A clean capillary has radius ${n} mm. A perfectly wetting liquid has T = 0.05 N/m and density 1000 kg/m³. Use g = 10 m/s² and neglect meniscus volume.`,
        [`Give the vertical tension force as a multiple of π mN.`, 0.1*n, `The vertical component is the full tension because cos θ = 1.`, `F = 2π × ${n}/1000 × 50 mN.`],
        [`Find the capillary rise in mm.`, 10/n, `Use h = 2T/(ρgr) with r in metres.`, `h = 10/${n} mm.`]
      ];
    }],
    [23, "Recompute rise after changing tube radius", "For fixed liquid and contact angle, the capillary height scales inversely with tube radius.", variant => {
      const n = 2 + variant % 4;
      return [
        `A tube with bore radius r gives equilibrium rise ${6*n} mm. Compare tubes of radius 2r and r/3.`,
        [`Find the rise in the tube of radius 2r in mm.`, 3*n, `Doubling radius halves the height.`, `h = ${6*n}/2 = ${3*n} mm.`],
        [`Find the rise in the tube of radius r/3 in mm.`, 18*n, `One third the radius gives triple the height.`, `h = 3 × ${6*n} = ${18*n} mm.`]
      ];
    }],
    [23, "Tilt a capillary tube", "The equilibrium vertical height remains fixed. The liquid length along a tilted tube changes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform capillary gives a vertical rise of ${4*n} mm. Now the tube is tilted by 60° from vertical, with the reservoir and contact angle unchanged.`,
        [`Find the new vertical height above the reservoir in mm.`, 4*n, `The hydrostatic pressure balance depends on vertical height.`, `The vertical rise is still ${4*n} mm.`],
        [`Find the raised length measured along the tube in mm.`, 8*n, `Divide the vertical height by cos 60°.`, `The length along the tube is ${4*n}/0.5 = ${8*n} mm.`]
      ];
    }],
    [23, "Compare capillary columns in weaker gravity", "All else equal, capillary rise is inversely proportional to effective gravity. Assume the tube is long enough.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wetting liquid rises by ${3*n} mm in a stationary tube at g = 10 m/s². Compare an identical tube at g = 2.5 m/s².`,
        [`Find the ratio of the new rise to the original.`, 4, `The new gravity is one quarter of the original.`, `The rise is four times larger.`],
        [`Find the new rise in mm.`, 12*n, `Multiply the original height by the ratio.`, `hnew = 4 × ${3*n} = ${12*n} mm.`]
      ];
    }],
    [48, "Start with a velocity gradient", "For a Newtonian fluid, neighbouring layers exchange a shear stress proportional to the normal gradient of their tangential velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A layer between parallel plates is ${n} mm thick. The lower plate is stationary and the upper one moves at 0.2 m/s. Assume a linear profile and no slip. The fluid’s viscosity is 0.1 Pa·s.`,
        [`Find the gradient magnitude in s⁻¹.`, 200/n, `Divide the speed difference by the gap in metres.`, `dv/dy = 0.2/(${n}/1000) = 200/${n} s⁻¹.`],
        [`Find the shear stress magnitude in Pa.`, 20/n, `Multiply the gradient by dynamic viscosity.`, `τ = 0.1 × 200/${n} = 20/${n} Pa.`]
      ];
    }],
    [49, "Find the force to slide a plate", "For a uniform Newtonian film between plates, F = ηAv/d when one plate is stationary.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plate of area ${n/10} m² slides at 0.3 m/s over a stationary surface through a 3 mm film. The fluid viscosity is 0.2 Pa·s.`,
        [`Find the gradient magnitude in s⁻¹.`, 100, `Divide 0.3 m/s by the gap 0.003 m.`, `The gradient is 100 s⁻¹.`],
        [`Find the force needed in N to maintain the motion.`, 2*n, `Multiply the shear stress, 0.2 × 100 Pa, by the plate area.`, `F = 20 × ${n/10} = ${2*n} N.`]
      ];
    }],
    [48, "Use the speed difference between moving plates", "A common translation of both plates does not change the velocity gradient. Opposite motions increase the difference.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two parallel plates ${n} mm apart move at 0.3 m/s right and 0.1 m/s left. A Newtonian liquid of viscosity 0.1 Pa·s fills the gap with a linear profile.`,
        [`Find their relative speed in m/s.`, 0.4, `The velocities have opposite signs.`, `The relative speed is 0.3 − (−0.1) = 0.4 m/s.`],
        [`Find the magnitude of shear stress in Pa.`, 40/n, `Use the relative speed divided by the gap in metres, then multiply by viscosity.`, `τ = 0.1 × 0.4/(${n}/1000) = 40/${n} Pa.`]
      ];
    }],
    [49, "Compute power spent against viscous shear", "At steady speed, external power equals plate drag times speed; doubling speed quadruples that power for a linear viscous film.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plate is dragged at 2 m/s through a fixed-gap Newtonian film. It needs ${n} N of force at that speed.`,
        [`Find the input power in W.`, 2*n, `Multiply force by speed.`, `P = ${n} × 2 = ${2*n} W.`],
        [`Find the new power in W if the speed is doubled.`, 8*n, `Both force and speed double.`, `Pnew = 4 × ${2*n} = ${8*n} W.`]
      ];
    }],
    [48, "Convert viscosity units", "One poise equals 0.1 Pa·s. Convert before using the Newtonian shear relation.", variant => {
      const n = 2 + variant % 4;
      return [
        `A fluid has dynamic viscosity ${2*n} poise. It experiences a uniform shear rate of 5 s⁻¹.`,
        [`Find the viscosity in Pa·s.`, 0.2*n, `Multiply the poise reading by 0.1.`, `η = ${n}/5 Pa·s.`],
        [`Find the shear stress magnitude in Pa.`, n, `Multiply viscosity in Pa·s by 5 s⁻¹.`, `τ = ${n} Pa.`]
      ];
    }],
    [50, "Apply Stokes drag in slow sphere flow", "For a small sphere moving slowly relative to a fluid at low Reynolds number, drag magnitude is 6πηrv.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sphere of radius ${n} mm moves relative to a viscous fluid at 0.01 m/s. Dynamic viscosity is 1 Pa·s. Assume Stokes flow.`,
        [`Give the drag magnitude as a multiple of π μN.`, 60*n, `Convert radius to metres and apply 6πηrv.`, `F = 6π × 1 × ${n}/1000 × 0.01 = ${60*n}π μN.`],
        [`Give the drag as a multiple of π μN after doubling relative speed, still in Stokes flow.`, 120*n, `Stokes drag is linear in relative speed.`, `The force doubles to ${120*n}π μN.`]
      ];
    }],
    [50, "Include buoyancy at terminal speed", "At terminal speed, buoyancy and drag together balance the sphere’s weight.", variant => {
      const n = 2 + variant % 4;
      return [
        `A small sphere falls through liquid in the Stokes regime. Its weight is ${5*n} μN and the displaced liquid weighs ${2*n} μN. At terminal speed the drag is 3 μN per mm/s of motion.`,
        [`Find the drag magnitude at terminal speed in μN.`, 3*n, `Subtract buoyancy from the sphere’s weight.`, `D = ${5*n} − ${2*n} = ${3*n} μN.`],
        [`Find the terminal speed in mm/s.`, n, `Divide the terminal drag by the given drag per unit speed.`, `vt = ${3*n}/3 = ${n} mm/s.`]
      ];
    }],
    [50, "Compare terminal speeds for different radii", "For equal density contrast in Stokes flow, effective weight scales as r³ and drag per speed scales as r. Thus vt scales as r².", variant => {
      const n = 2 + variant % 4;
      return [
        `A sphere falls at terminal speed ${n} mm/s. Compare a sphere of the same density with twice its radius in the same liquid. Both are in Stokes flow.`,
        [`Find the ratio of their downward forces after subtracting buoyancy, larger sphere to smaller.`, 8, `The effective force scales with sphere volume.`, `The ratio is 2³ = 8.`],
        [`Find the larger sphere’s terminal speed in mm/s.`, 4*n, `The larger sphere has twice the drag per speed.`, `Its terminal speed is 8/2 × ${n} = ${4*n} mm/s.`]
      ];
    }],
    [50, "Find the speed from density contrast", "For a falling sphere in Stokes flow, vt = 2r²(ρsphere − ρfluid)g/(9η).", variant => {
      const n = 2 + variant % 4;
      return [
        `A sphere of radius 0.5 mm falls through fluid of density 1000 kg/m³ and viscosity 1 Pa·s. The sphere’s density is ${1000+900*n} kg/m³. Use g = 10 m/s².`,
        [`Find the density contrast in kg/m³.`, 900*n, `Subtract the displaced-fluid density from the sphere density.`, `The contrast is ${900*n} kg/m³.`],
        [`Find its downward terminal speed in mm/s.`, 0.5*n, `Use r = 0.0005 m and convert the resulting m/s to mm/s.`, `vt = 2 × (0.0005)² × ${900*n} × 10 × 1000/9 = ${n}/2 mm/s.`]
      ];
    }],
    [50, "Track a coalesced drop’s terminal speed", "When identical droplets coalesce, conserve volume before applying the radius-squared scaling of Stokes speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `An isolated small drop has terminal speed ${n} mm/s in a viscous fluid. Eight identical drops coalesce. Density contrast is unchanged and both sizes remain in the Stokes regime.`,
        [`Find the merged radius divided by the original radius.`, 2, `Take the cube root of 8.`, `The radius doubles.`],
        [`Find the new terminal speed in mm/s.`, 4*n, `Square the radius ratio and multiply by the original speed.`, `vt,new = 4 × ${n} = ${4*n} mm/s.`]
      ];
    }],
    [50, "Recognise a rising terminal speed", "If the sphere is less dense than the fluid, buoyancy exceeds weight and the terminal velocity points up.", variant => {
      const n = 2 + variant % 4;
      return [
        `A light sphere in a viscous liquid has weight ${3*n} μN and buoyancy ${6*n} μN. Its drag coefficient is 6 μN per mm/s. Take upward as positive.`,
        [`Find the signed force before drag in μN.`, 3*n, `Subtract weight from buoyancy.`, `The remaining force is +${3*n} μN.`],
        [`Find the signed terminal velocity in mm/s.`, n/2, `Drag points down and balances the positive remaining force at terminal speed.`, `vt = +${3*n}/6 = +${n}/2 mm/s.`]
      ];
    }],
    [51, "Calculate Reynolds number in a pipe", "Reynolds number compares inertia to viscous effects and is ρvD/η for pipe flow.", variant => {
      const n = 2 + variant % 4;
      return [
        `A liquid of density 1000 kg/m³ and viscosity 0.1 Pa·s moves at mean speed ${n/10} m/s in a pipe of diameter 2 cm.`,
        [`Find the Reynolds number.`, 20*n, `Convert diameter to metres and substitute all quantities in SI.`, `Re = 1000 × ${n}/10 × 0.02/0.1 = ${20*n}.`],
        [`Find the new Reynolds number if viscosity doubles with all other quantities fixed.`, 10*n, `Re is inversely proportional to viscosity.`, `The new value is ${20*n}/2 = ${10*n}.`]
      ];
    }],
    [51, "Check whether Stokes flow is a reasonable approximation", "For flow past a small sphere, use its diameter as the characteristic length. Stokes drag is most reliable when Re is much less than 1.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sphere of diameter 0.5 mm moves at ${n} mm/s through a liquid of density 1000 kg/m³ and viscosity 0.5 Pa·s.`,
        [`Find the sphere’s Reynolds number.`, 0.001*n, `Use 0.0005 m and speed ${n}/1000 m/s.`, `Re = ${n}/1000, which is much less than 1.`],
        [`Find the speed in mm/s that would give Re = 1 with the other quantities unchanged.`, 1000, `Solve v = η/(ρD) and convert to mm/s.`, `v = 0.5/(1000 × 0.0005) = 1 m/s = 1000 mm/s.`]
      ];
    }],
    [51, "Compare dynamic similarity in two pipes", "At equal Reynolds numbers with the same liquid, mean speed times diameter must be the same.", variant => {
      const n = 2 + variant % 4;
      return [
        `The first pipe has diameter ${n} cm and mean speed 0.4 m/s. The second has three times the diameter and carries the same liquid at the same Reynolds number.`,
        [`Find the mean speed in the second pipe in m/s.`, 2/15, `Divide the original speed by the diameter ratio of three.`, `v₂ = 0.4/3 = 2/15 m/s.`],
        [`Find the ratio of the second pipe’s volume flow rate to the first’s.`, 3, `The flow rate scales with vD². Speed falls by three while area increases ninefold.`, `Q₂/Q₁ = 9/3 = 3.`]
      ];
    }]
  ]
};
