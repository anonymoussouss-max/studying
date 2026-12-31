// Original guided problems based on ALLEN’s Properties of Matter module.
(window.KgPhysicalCourses ||= {})['p-fluid-mechanics'] = {
  name: 'Fluid Mechanics',
  source: 'ALLEN · Properties of Matter',
  lessons: [
    [25, "Start with mass per volume", "Density compares mass to the volume it occupies. One litre is 0.001 m³.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample of liquid fills ${2*n} L and has mass ${(1.6*n).toFixed(1)} kg.`,
        [`Find the volume in m³.`, 0.002*n, `Divide litres by 1000.`, `V = ${2*n}/1000 m³.`],
        [`Find the density in kg/m³.`, 800, `Divide the mass by volume in cubic metres.`, `ρ = 800 kg/m³.`]
      ];
    }],
    [27, "Spread a force over an area", "Pressure is the force perpendicular to a surface divided by the area.", variant => {
      const n = 2 + variant % 4;
      return [
        `A piston of area 0.02 m² is pushed normally with ${40*n} N. Assume uniform pressure.`,
        [`Find the pressure from the push in kPa.`, 2*n, `Find F/A in Pa, then divide by 1000.`, `The pressure is ${40*n}/0.02 Pa = ${2*n} kPa.`],
        [`Find the force in N needed for the same pressure on a piston with three times the area.`, 120*n, `At fixed pressure, force is proportional to area.`, `The force triples to ${120*n} N.`]
      ];
    }],
    [28, "Add atmospheric pressure", "Absolute pressure equals gauge pressure plus atmospheric pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `An open tank contains water of density 1000 kg/m³. A sensor sits ${n} m below the surface. Use g = 10 m/s² and atmospheric pressure 100 kPa.`,
        [`Find gauge pressure in kPa.`, 10*n, `Multiply density by gravity and depth.`, `pg = 1000 × 10 × ${n} Pa = ${10*n} kPa.`],
        [`Find absolute pressure in kPa.`, 100+10*n, `Add the air pressure acting at the free surface.`, `pabs = 100 + ${10*n} = ${100+10*n} kPa.`]
      ];
    }],
    [28, "Compare pressure in connected vessels", "Inside the same connected static liquid, points on the same horizontal level have equal pressure.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two connected tanks contain stationary water open to the same atmosphere. A point in the narrow tank is ${n} m below the surface. A point in the wide tank is at the same elevation. Use g = 10 m/s² and water density 1000 kg/m³.`,
        [`Find the gauge pressure in the narrow tank in kPa.`, 10*n, `Use the depth below the common surface.`, `pg = ${10*n} kPa.`],
        [`Find the gauge pressure at the equal-elevation point in the wide tank in kPa.`, 10*n, `The shape of the tank does not enter the pressure balance.`, `The pressure remains ${10*n} kPa.`]
      ];
    }],
    [34, "Add the pressure of liquid layers", "Each layer adds its own ρgh. Pressure is continuous across a flat interface if surface tension is negligible.", variant => {
      const n = 2 + variant % 4;
      return [
        `An open vessel has ${n} m of oil of density 800 kg/m³ above 2 m of water of density 1000 kg/m³. Use g = 10 m/s².`,
        [`Find gauge pressure at the interface in kPa.`, 8*n, `Only the oil lies above the interface.`, `pinterface = 800 × 10 × ${n} Pa = ${8*n} kPa.`],
        [`Find gauge pressure at the bottom in kPa.`, 8*n+20, `Add the pressure increase through 2 m of water.`, `pbottom = ${8*n} + 20 = ${8*n+20} kPa.`]
      ];
    }],
    [31, "Read an open manometer", "The pressure difference is ρg times the vertical level difference when the gas density is negligible.", variant => {
      const n = 2 + variant % 4;
      return [
        `One arm of a water manometer connects to a gas vessel and the other is open to air. The water level on the gas side is ${2*n} cm lower. Use water density 1000 kg/m³, g = 10 m/s² and atmospheric pressure 100 kPa.`,
        [`Find the vessel’s gauge pressure in Pa.`, 200*n, `The gas depresses the liquid, so its pressure exceeds atmospheric pressure.`, `pg = 1000 × 10 × (${2*n}/100) = ${200*n} Pa.`],
        [`Find its absolute pressure in Pa.`, 100000+200*n, `Add atmospheric pressure in Pa.`, `pabs = 100000 + ${200*n} = ${100000+200*n} Pa.`]
      ];
    }],
    [36, "Balance two liquids in communicating arms", "Match pressures at identical heights within the same connected liquid.", variant => {
      const n = 2 + variant % 4;
      return [
        `A U-tube holds water of density 1000 kg/m³. In one arm, oil of density 800 kg/m³ forms a column ${5*n} cm high above the oil–water interface. Both arms are open to air.`,
        [`Find the water surface height above the interface level in the other arm, in cm.`, 4*n, `Set the oil’s ρgh equal to the water’s ρgh above the same level.`, `hwater = 0.8 × ${5*n} = ${4*n} cm.`],
        [`Find the amount by which the oil surface stands above the water surface in cm.`, n, `Both heights were measured from the same interface level.`, `Their difference is ${5*n} − ${4*n} = ${n} cm.`]
      ];
    }],
    [35, "Transfer pressure through a hydraulic lift", "Equal-height pistons in an ideal hydraulic lift experience the same pressure increment.", variant => {
      const n = 2 + variant % 4;
      return [
        `A small piston of area 20 cm² is pushed with ${10*n} N. A larger piston at the same level has area 100 cm².`,
        [`Find the pressure increment in kPa.`, 5*n, `Convert 20 cm² to 0.002 m².`, `Δp = ${10*n}/0.002 Pa = ${5*n} kPa.`],
        [`Find the increase in force on the larger piston in N.`, 50*n, `The large piston has five times the area.`, `The force is 5 × ${10*n} = ${50*n} N.`]
      ];
    }],
    [35, "Trade force for displacement", "Incompressible fluid transfers equal volume between pistons. The larger piston moves a shorter distance.", variant => {
      const n = 2 + variant % 4;
      return [
        `An ideal lift has piston areas 10 and 50 cm². The small piston moves inward ${5*n} cm under a force of 20 N.`,
        [`Find the rise of the large piston in cm.`, n, `Divide the displaced small-piston volume by the large-piston area.`, `10 × ${5*n} = 50h gives h = ${n} cm.`],
        [`Find the useful work in J in this ideal motion.`, n, `The output force is 100 N and the rise is ${n}/100 m.`, `Wout = 100 × ${n}/100 = ${n} J.`]
      ];
    }],
    [29, "Use effective gravity in a lift", "In a tank accelerating upward, the pressure increases with depth as if gravity were g + a.", variant => {
      const n = 2 + variant % 4;
      return [
        `An open container of water sits in a lift accelerating upward at 2 m/s². A gauge is ${n} m below the still surface in the lift frame. Take g = 10 m/s² and water density 1000 kg/m³.`,
        [`Find the effective downward acceleration in m/s².`, 12, `In the lift frame the pseudo acceleration is downward.`, `geff = 10 + 2 = 12 m/s².`],
        [`Find gauge pressure at the sensor in kPa.`, 12*n, `Use ρgeffh.`, `pg = 1000 × 12 × ${n} Pa = ${12*n} kPa.`]
      ];
    }],
    [29, "Tilt a free surface under horizontal acceleration", "The free surface is perpendicular to effective gravity. It rises opposite the container’s acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `An open water tank of length ${n} m accelerates to the right at 2 m/s². No water spills. Use g = 10 m/s².`,
        [`Find the magnitude of the surface slope, expressed as rise divided by horizontal run.`, 0.2, `Use the horizontal pseudo acceleration divided by vertical gravity.`, `The magnitude is 2/10 = 0.2.`],
        [`Find how much higher the left surface is than the right surface in m.`, 0.2*n, `Multiply the slope magnitude by the tank length.`, `The left surface is 0.2 × ${n} m higher.`]
      ];
    }],
    [29, "Find the surface rise in a rotating container", "In steady rigid-body rotation, the free-surface height increases by ω²r²/(2g) from the axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `An open cylindrical tank spins with the liquid at angular speed 2 rad/s. Its radius is ${n} m and g = 10 m/s². The base stays covered and there is no spilling.`,
        [`Find the height of the surface at the rim above the centre in m.`, 0.2*n*n, `Use the free-surface equation at the rim and the axis.`, `Δz = 4 × ${n}²/20 = ${n*n}/5 m.`],
        [`Find the height rise at half that radius above the centre in m.`, 0.05*n*n, `Half the radius gives one quarter of the rise.`, `Δzhalf = ${n*n}/20 m.`]
      ];
    }],
    [33, "Integrate the load on a side wall", "For a vertical wall from the free surface to depth h, gauge pressure rises from zero to ρgh. Its average is ρgh/2.", variant => {
      const n = 2 + variant % 4;
      return [
        `A tank holds water to depth 2 m against a vertical wall of width ${n} m. The other side is exposed to the same atmosphere. Use ρ = 1000 kg/m³ and g = 10 m/s².`,
        [`Find the average net pressure in kPa.`, 10, `The bottom gauge pressure is 20 kPa, with linear variation.`, `The average is 10 kPa.`],
        [`Find the total horizontal force in kN.`, 20*n, `Multiply average pressure by the wetted area of ${2*n} m².`, `F = 10 × ${2*n} = ${20*n} kN.`]
      ];
    }],
    [34, "Locate the line of action of the side load", "For a rectangular wall starting at the free surface, the triangular pressure distribution acts at two thirds of the depth.", variant => {
      const n = 2 + variant % 4;
      return [
        `Water reaches a depth of 3 m against a vertical gate of width ${n} m. The other side is open to the atmosphere. Use ρ = 1000 kg/m³ and g = 10 m/s².`,
        [`Find the centre-of-pressure depth in m.`, 2, `The pressure triangle is narrowest at the surface and widest at the bottom.`, `The resultant is at 2h/3 = 2 m below the surface.`],
        [`Find the torque magnitude about the bottom edge in kN·m.`, 45*n, `The total force is average gauge pressure 15 kPa times area ${3*n} m². Its line of action is 1 m above the bottom.`, `τ = ${45*n} × 1 = ${45*n} kN·m.`]
      ];
    }],
    [36, "Count displaced fluid", "Buoyant force equals the weight of the displaced liquid.", variant => {
      const n = 2 + variant % 4;
      return [
        `A block of volume ${n} L is fully submerged in a liquid of density 800 kg/m³. Use g = 10 m/s².`,
        [`Find the mass of displaced liquid in kg.`, 0.8*n, `Multiply fluid density by the displaced volume in m³.`, `mdisplaced = 800 × ${n}/1000 = ${4*n}/5 kg.`],
        [`Find the upward buoyant force in N.`, 8*n, `Multiply displaced mass by gravity.`, `B = ${8*n} N.`]
      ];
    }],
    [36, "Calculate apparent weight", "For a fully submerged body held by a vertical scale, buoyancy reduces the support force needed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A block weighs ${18*n} N in air and has volume ${n} L. It is suspended fully underwater. Ignore air buoyancy and use water density 1000 kg/m³ and g = 10 m/s².`,
        [`Find the buoyant force in N.`, 10*n, `Water displaced by ${n} L has mass ${n} kg.`, `B = ${10*n} N.`],
        [`Find the tension in the scale in N.`, 8*n, `The upward tension plus buoyancy balance weight.`, `T = ${18*n} − ${10*n} = ${8*n} N.`]
      ];
    }],
    [39, "Infer density from two scale readings", "The weight difference gives the buoyant force, which reveals the body’s volume when fully submerged.", variant => {
      const n = 2 + variant % 4;
      return [
        `A metal part weighs ${24*n} N in air and ${16*n} N while fully suspended in water. Take water density 1000 kg/m³ and g = 10 m/s². Ignore air buoyancy.`,
        [`Find the displaced volume in L.`, 0.8*n, `Each litre of water weighs 10 N. The weight loss is ${8*n} N.`, `V = ${8*n}/10 L.`],
        [`Find the part’s average density in kg/m³.`, 3000, `Its weight is three times the buoyant force, so its density is three times the liquid’s.`, `ρpart = 3000 kg/m³.`]
      ];
    }],
    [37, "Find how much of a floating block is under water", "For floating equilibrium, displaced-fluid weight equals the block’s weight.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wooden block of volume ${5*n} L and density 600 kg/m³ floats in water of density 1000 kg/m³.`,
        [`Find the fraction of its volume submerged.`, 0.6, `Set ρwater Vsub = ρwood Vtotal.`, `Vsub/Vtotal = 600/1000 = 0.6.`],
        [`Find the volume above water in L.`, 2*n, `Multiply total volume by the fraction above water, 0.4.`, `Vabove = 0.4 × ${5*n} = ${2*n} L.`]
      ];
    }],
    [37, "Load a floating platform", "An added load requires additional displaced liquid weight equal to the load.", variant => {
      const n = 2 + variant % 4;
      return [
        `A platform of constant horizontal cross-sectional area ${n} m² floats in water. A load adds ${100*n} kg without tilting the platform. Take ρwater = 1000 kg/m³.`,
        [`Find the additional displaced volume in m³.`, 0.1*n, `Divide the added mass by water density.`, `ΔV = ${100*n}/1000 m³.`],
        [`Find the additional draft in cm.`, 10, `Divide ΔV by the cross-sectional area.`, `The platform sinks an additional 0.1 m = 10 cm.`]
      ];
    }],
    [36, "Hold a buoyant body fully submerged", "A body lighter than the displaced water needs a downward force to stay below the surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sealed float of volume ${2*n} L and mass ${n} kg is fully submerged and held by a vertical cord attached below it. Use water density 1000 kg/m³ and g = 10 m/s².`,
        [`Find the buoyant force in N.`, 20*n, `The float displaces ${2*n} kg of water.`, `B = ${20*n} N.`],
        [`Find the cord tension in N.`, 10*n, `The cord and weight act down while buoyancy acts up.`, `T = ${20*n} − ${10*n} = ${10*n} N.`]
      ];
    }],
    [40, "Use conservation of volume flow", "For steady incompressible flow in one unbranched pipe, the product of area and speed stays fixed.", variant => {
      const n = 2 + variant % 4;
      return [
        `Water passes through a 6 cm² pipe section at ${n} m/s and then through a 2 cm² section.`,
        [`Find the volume flow rate in mL/s.`, 600*n, `Convert 6 cm² to 0.0006 m² and multiply by speed.`, `Q = 0.0006 × ${n} m³/s = ${600*n} mL/s.`],
        [`Find the speed in the smaller section in m/s.`, 3*n, `The area is one third as large.`, `The speed triples to ${3*n} m/s.`]
      ];
    }],
    [40, "Split a flow at a junction", "For steady flow with constant density, flow rate in equals the sum of the outgoing rates.", variant => {
      const n = 2 + variant % 4;
      return [
        `A main pipe delivers ${6*n} L/s. One branch carries ${2*n} L/s and the other has cross-section 20 cm².`,
        [`Find the flow into the second branch in L/s.`, 4*n, `Subtract the first branch’s rate from the incoming flow.`, `Q₂ = ${6*n} − ${2*n} = ${4*n} L/s.`],
        [`Find the flow speed in the second branch in m/s.`, 2*n, `Convert flow to m³/s and area to m² before using v = Q/A.`, `v = (${4*n}/1000)/0.002 = ${2*n} m/s.`]
      ];
    }],
    [42, "Find the pressure drop in a level pipe", "For ideal steady flow at equal height, an increase in speed requires a decrease in static pressure along the same streamline.", variant => {
      const n = 2 + variant % 4;
      return [
        `Water of density 1000 kg/m³ flows ideally through a level pipe. Its speed rises from 2 to 4 m/s, and the upstream gauge pressure is ${10*n} kPa.`,
        [`Find the pressure drop in kPa.`, 6, `Use ½ρ(v₂² − v₁²).`, `Δpdrop = 500 × (16 − 4) Pa = 6 kPa.`],
        [`Find the downstream gauge pressure in kPa.`, 10*n-6, `Subtract the drop from the given upstream pressure.`, `p₂ = ${10*n} − 6 = ${10*n-6} kPa.`]
      ];
    }],
    [42, "Count both elevation and speed changes", "Bernoulli’s equation keeps pressure, gravitational energy per volume and kinetic energy per volume in one balance.", variant => {
      const n = 2 + variant % 4;
      return [
        `Ideal water flow follows a streamline to a point 1 m higher, where speed is 4 m/s instead of 2 m/s. Initial gauge pressure is ${20*n} kPa. Use ρ = 1000 kg/m³ and g = 10 m/s².`,
        [`Find the pressure decrease due to the height term in kPa.`, 10, `Use ρgΔz.`, `The height term costs 10000 Pa = 10 kPa.`],
        [`Find final gauge pressure in kPa, including both changes.`, 20*n-16, `Add the kinetic pressure cost ½ρ(16 − 4) = 6 kPa to the height cost.`, `Final gauge pressure is ${20*n} − 16 = ${20*n-16} kPa.`]
      ];
    }],
    [42, "Use a Venturi reading to infer speed", "Combine continuity and the pressure difference between the wide section and the throat.", variant => {
      const n = 2 + variant % 4;
      return [
        `In a horizontal Venturi tube the upstream area is twice the throat area. Steady ideal water of density 1000 kg/m³ gives a pressure drop of ${6*n*n} kPa to the throat.`,
        [`Find the upstream speed in m/s.`, 2*n, `At the throat speed is 2v, so the pressure drop is ½ρ(4v² − v²).`, `${6000*n*n} = 1500v² gives v = ${2*n} m/s.`],
        [`Find the throat speed in m/s.`, 4*n, `Use the area ratio from continuity.`, `The throat speed is 2v = ${4*n} m/s.`]
      ];
    }],
    [43, "Get the speed of efflux", "With a large open tank and a small opening, the ideal exit speed is √(2gh).", variant => {
      const n = 2 + variant % 4;
      return [
        `A small opening in a large open tank lies 0.8 m below the liquid surface. The opening area is ${n} cm². Use g = 10 m/s² and neglect losses.`,
        [`Find the speed of efflux in m/s.`, 4, `Use the height between the free surface and the opening.`, `v = √(2 × 10 × 0.8) = 4 m/s.`],
        [`Find the initial volume flow in L/s.`, 0.4*n, `Multiply exit speed by area in m² and convert to litres per second.`, `Q = 4 × ${n} × 10⁻⁴ × 1000 = ${2*n}/5 L/s.`]
      ];
    }],
    [52, "Use pressure and gravity together at an outlet", "A pressurised free surface adds pressure energy per volume to the gravitational head.", variant => {
      const n = 2 + variant % 4;
      return [
        `Water of density 1000 kg/m³ in a large tank has gas pressure ${2*n} kPa above atmosphere at its free surface. The water exits a small opening 1 m below that surface into air. Use g = 10 m/s².`,
        [`Find the extra water head from the gas pressure in m.`, 0.2*n, `Divide gauge pressure in Pa by ρg.`, `hpressure = ${2000*n}/10000 = ${n}/5 m.`],
        [`Find the ideal exit speed squared in m²/s².`, 20+4*n, `Use 2g times the sum of pressure head and elevation head.`, `v² = 20 × (1 + ${n}/5) = ${20+4*n} m²/s².`]
      ];
    }],
    [43, "Follow the jet after it leaves the tank", "The head above the opening sets horizontal launch speed. The height below it sets flight time.", variant => {
      const n = 2 + variant % 4;
      return [
        `An open tank’s small side opening is ${(n*n/5).toFixed(1)} m above the floor and equally far below the liquid surface. The jet leaves horizontally. Use g = 10 m/s² and neglect air resistance.`,
        [`Find the horizontal exit speed in m/s.`, 2*n, `Use √(2g times the head above the hole).`, `v = √${4*n*n} = ${2*n} m/s.`],
        [`Find the initial jet’s horizontal range in m.`, 0.4*n*n, `Fall time is √(2 times the hole’s height above the floor divided by g), which here is ${n}/5 s.`, `Range = ${2*n} × ${n}/5 = ${2*n*n}/5 m.`]
      ];
    }],
    [44, "Compare tank drain times", "With a small bottom hole and constant tank area, efflux falls as √h, so total drain time scales as √h₀.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wide open tank with a small bottom outlet drains from initial head H in ${n} minutes. The outlet and vessel are unchanged. Neglect losses.`,
        [`Find the drain time in minutes when initial head is 4H.`, 2*n, `Integrating dh/√h gives a square root dependence on initial head.`, `The time doubles to ${2*n} minutes.`],
        [`Starting at 4H, find the time in minutes required for the head to fall to H.`, n, `The remaining time at H is the original drain time.`, `Elapsed time is ${2*n} − ${n} = ${n} minutes.`]
      ];
    }],
    [55, "Find a force from a stopped jet component", "For steady flow, the force from changing a velocity component equals mass flow rate times the change of that component.", variant => {
      const n = 2 + variant % 4;
      return [
        `A horizontal water jet moving at 5 m/s delivers ${2*n} L/s to a flat plate normal to the jet. The water leaves sideways with zero velocity component along the original jet. Take ρ = 1000 kg/m³.`,
        [`Find the mass flow rate in kg/s.`, 2*n, `Each litre of this water has mass 1 kg.`, `The mass flow rate is ${2*n} kg/s.`],
        [`Find the force of the jet on the plate in N.`, 10*n, `The plate removes 5 m/s of forward motion from each kg of water. Use the equal reaction on the plate.`, `F = ${2*n} × 5 = ${10*n} N.`]
      ];
    }]
  ]
};
