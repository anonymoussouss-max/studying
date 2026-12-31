// Original guided problems based on the ALLEN Rotational Motion module.
(window.KgPhysicalCourses ||= {})['p-rotational-motion'] = {
  name: 'Rotational Motion',
  source: 'ALLEN · Rotational Motion',
  lessons: [
    [4, "Assign a direction to rotation", "Use one sign convention for angular displacement and angular velocity.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rigid disc turns clockwise through ${3*n} rad in 3 s at a constant rate. Take counterclockwise as positive.`,
        [`Find signed angular displacement in rad.`, -3*n, `Clockwise carries the negative sign.`, `Δθ = −${3*n} rad.`],
        [`Find signed angular velocity in rad/s.`, -n, `Divide the signed angle by 3 s.`, `ω = −${3*n}/3 = −${n} rad/s.`]
      ];
    }],
    [8, "Compare points on one rigid body", "Every point shares the angular velocity, while its linear speed depends on radius.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two marks on a rotating plate are ${n} m and ${2*n} m from the fixed axis. The plate rotates at 3 rad/s.`,
        [`Find the inner mark’s speed in m/s.`, 3*n, `Use v = rω.`, `vinner = ${n} × 3 = ${3*n} m/s.`],
        [`Find the outer mark’s speed in m/s.`, 6*n, `Use the same ω and the larger radius.`, `vouter = ${2*n} × 3 = ${6*n} m/s.`]
      ];
    }],
    [8, "Find linear acceleration on a rigid disc", "Tangential acceleration follows α. Radial acceleration follows ω².", variant => {
      const n = 2 + variant % 4;
      return [
        `A point ${n} m from the disc axis has ω = 2 rad/s and α = 3 rad/s² in the same sense as rotation.`,
        [`Find the tangential acceleration magnitude in m/s².`, 3*n, `Multiply radius by angular acceleration.`, `at = ${3*n} m/s².`],
        [`Find the total acceleration magnitude in m/s².`, 5*n, `The inward acceleration ${4*n} m/s² is perpendicular to at.`, `Combine them using the 3–4–5 ratio to get ${5*n} m/s².`]
      ];
    }],
    [9, "Link two pulleys with a belt", "A belt without slipping matches the tangential motion of each pulley rim.", variant => {
      const n = 2 + variant % 4;
      return [
        `An open belt runs around pulleys of radii ${n/10} m and ${n/5} m. The small pulley turns at 8 rad/s and speeds up at 6 rad/s².`,
        [`Find the large pulley’s angular speed in rad/s.`, 4, `The larger radius is twice as great at the same rim speed.`, `ωlarge = 8/2 = 4 rad/s.`],
        [`Find the large pulley’s angular acceleration in rad/s².`, 3, `Equate tangential accelerations rα at both rims.`, `αlarge = 6/2 = 3 rad/s².`]
      ];
    }],
    [19, "Start with a perpendicular force", "Torque magnitude equals perpendicular force times the lever arm.", variant => {
      const n = 2 + variant % 4;
      return [
        `A horizontal handle extends ${n/5} m right of its pivot. An upward force of 15 N acts at the tip. Counterclockwise is positive.`,
        [`Find the signed torque in N·m.`, 3*n, `The force tends to turn the handle counterclockwise.`, `τ = +15 × ${n/5} = ${3*n} N·m.`],
        [`Find the torque if the force instead points directly away from the pivot in N·m.`, 0, `A radial force has no perpendicular component.`, `The line of action passes through the pivot, so τ = 0.`]
      ];
    }],
    [19, "Resolve a slanted force", "Only the perpendicular component of the force turns the body about the pivot.", variant => {
      const n = 2 + variant % 4;
      return [
        `A force of ${5*n} N acts on the tip of a 2 m handle. The sine of the angle between the handle and force is 0.6.`,
        [`Find the perpendicular force magnitude in N.`, 3*n, `Use F sin θ.`, `Fperp = ${5*n} × 0.6 = ${3*n} N.`],
        [`Find the torque magnitude in N·m.`, 6*n, `Multiply the perpendicular force by the handle length.`, `τ = 2 × ${3*n} = ${6*n} N·m.`]
      ];
    }],
    [20, "Add signed torques", "Opposing turning effects subtract in the net torque.", variant => {
      const n = 2 + variant % 4;
      return [
        `A bar extends 2 m right and 1 m left of a pivot. Upward forces of ${3*n} N act at both ends. Counterclockwise is positive.`,
        [`Find the left force’s signed torque in N·m.`, -3*n, `An upward force left of the pivot tends to turn clockwise.`, `τleft = −1 × ${3*n} = −${3*n} N·m.`],
        [`Find the signed net torque in N·m.`, 3*n, `The right force gives +${6*n} N·m.`, `τnet = ${6*n} − ${3*n} = ${3*n} N·m.`]
      ];
    }],
    [20, "Recognise a couple", "Equal opposite forces with separated lines of action have zero resultant force and a net turning effect.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two opposite parallel forces each have magnitude ${4*n} N. Their lines of action are 0.5 m apart.`,
        [`Find the net force magnitude in N.`, 0, `The force vectors cancel.`, `The resultant force is 0 N.`],
        [`Find the torque magnitude of the couple in N·m.`, 2*n, `Use either line of action as the moment axis reference.`, `The couple gives ${4*n} × 0.5 = ${2*n} N·m.`]
      ];
    }],
    [22, "Solve for two supports", "A beam in equilibrium has zero net torque and zero net force.", variant => {
      const n = 2 + variant % 4;
      return [
        `A horizontal uniform beam weighs ${12*n} N. Supports act upward at each end, 4 m apart. A ${4*n} N load sits 1 m from the left support.`,
        [`Find the right reaction in N.`, 7*n, `Take torques about the left support so its reaction drops out.`, `4Rright = 2 × ${12*n} + 1 × ${4*n}, so Rright = ${7*n} N.`],
        [`Find the left reaction in N.`, 9*n, `The two reactions must support the full load.`, `Rleft = ${16*n} − ${7*n} = ${9*n} N.`]
      ];
    }],
    [23, "Compare sliding with toppling", "Before toppling, the normal force shifts toward an edge. Compare its tipping threshold to the sliding threshold.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform block weighs ${12*n} N. Its base is 1 m wide and its top is 2 m high. A horizontal push is applied at the top, and μs = 0.5.`,
        [`Find the push at the tipping threshold in N.`, 3*n, `Take moments about the edge in the direction of the push.`, `2F = 0.5 × ${12*n}, giving Ftip = ${3*n} N.`],
        [`Find the sliding threshold in N if tipping is prevented.`, 6*n, `Use μs times the normal force.`, `Fslide = 0.5 × ${12*n} = ${6*n} N. This block tips first if unrestrained.`]
      ];
    }],
    [24, "Build rotational inertia from point masses", "Each point mass contributes mr² about the chosen axis.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg point mass lies 1 m from a fixed axis and a ${2*n} kg point mass lies 2 m from it. Their link is massless.`,
        [`Find the contribution of the outer mass in kg·m².`, 8*n, `Square its 2 m radius before multiplying by mass.`, `Iouter = ${2*n} × 4 = ${8*n} kg·m².`],
        [`Find the total moment of inertia in kg·m².`, 9*n, `Add the inner contribution of ${n} kg·m².`, `Itotal = ${9*n} kg·m².`]
      ];
    }],
    [25, "Compare a hoop and a disc", "For the same mass and radius, a hoop’s mass lies farther from the axis on average.", variant => {
      const n = 2 + variant % 4;
      return [
        `A thin hoop and a uniform disc each have mass ${2*n} kg and radius 2 m. Each spins about its central axis perpendicular to its plane.`,
        [`Find the hoop’s inertia in kg·m².`, 8*n, `All its mass is at radius R, so use I = MR².`, `Ihoop = ${2*n} × 4 = ${8*n} kg·m².`],
        [`Find the disc’s inertia in kg·m².`, 4*n, `For the disc use I = MR²/2.`, `Idisc = ${4*n} kg·m².`]
      ];
    }],
    [26, "Move an axis with the parallel-axis theorem", "Starting at the centre of mass, moving the axis a perpendicular distance d adds Md².", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform rod of mass ${3*n} kg is 2 m long. The central and end axes are both perpendicular to the rod.`,
        [`Find its central moment of inertia in kg·m².`, n, `Use ML²/12.`, `Icm = ${3*n} × 4/12 = ${n} kg·m².`],
        [`Find its moment of inertia about the end in kg·m².`, 4*n, `The separation of the axes is L/2 = 1 m.`, `Iend = ${n} + ${3*n} × 1² = ${4*n} kg·m².`]
      ];
    }],
    [26, "Use perpendicular axes for a thin plate", "The normal-axis inertia equals the sum about two perpendicular in-plane axes through the same point.", variant => {
      const n = 2 + variant % 4;
      return [
        `A planar lamina has Ix = ${3*n} kg·m² and Iy = ${4*n} kg·m² about perpendicular axes through its centre.`,
        [`Find Iz through that point in kg·m².`, 7*n, `Add the two in-plane values.`, `Iz = ${3*n} + ${4*n} = ${7*n} kg·m².`],
        [`Find the radius of gyration about z in m if its mass is ${7*n} kg.`, 1, `Radius of gyration satisfies I = Mk².`, `k = √(I/M) = 1 m.`]
      ];
    }],
    [27, "Combine a rotor and attached masses", "Add all inertia contributions about the same axis before solving motion.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform disc of mass ${2*n} kg and radius 1 m has two ${n} kg point masses attached on opposite ends of a diameter. It spins about its normal centre axis.`,
        [`Find the total axial inertia in kg·m².`, 3*n, `The disc contributes ½MR², and each mass contributes mR².`, `I = ${n} + 2 × ${n} = ${3*n} kg·m².`],
        [`Find the angular acceleration in rad/s² under net torque ${12*n} N·m.`, 4, `Use net torque divided by total axial inertia.`, `α = ${12*n}/${3*n} = 4 rad/s².`]
      ];
    }],
    [29, "Turn net torque into angular acceleration", "For rotation about a fixed axis, the net axial torque equals Iα.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rotor’s inertia is ${2*n} kg·m². It starts from rest with a steady motor torque of ${10*n} N·m and an opposing torque of ${4*n} N·m.`,
        [`Find its angular acceleration in rad/s².`, 3, `Subtract the opposing torque before dividing by inertia.`, `α = (${10*n} − ${4*n})/${2*n} = 3 rad/s².`],
        [`Find the angular speed after 2 s in rad/s.`, 6, `From rest, multiply constant α by elapsed time.`, `ω = 3 × 2 = 6 rad/s.`]
      ];
    }],
    [37, "Track energy added by a torque", "Constant axial torque does work τΔθ. Rotational kinetic energy is ½Iω².", variant => {
      const n = 2 + variant % 4;
      return [
        `A flywheel with I = ${2*n} kg·m² starts from rest. Net torque of ${4*n} N·m acts through 4 rad.`,
        [`Find the net rotational work in J.`, 16*n, `Multiply the torque by the angle in radians.`, `W = ${4*n} × 4 = ${16*n} J.`],
        [`Find the resulting angular speed in rad/s.`, 4, `Set net work equal to the increase in rotational kinetic energy.`, `½ × ${2*n} × ω² = ${16*n}, so ω = 4 rad/s.`]
      ];
    }],
    [42, "Find angular momentum of a moving particle", "About a chosen origin, angular momentum is position crossed with linear momentum.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg puck at (2, 0) m has velocity (3, 4) m/s. Viewed from +z, counterclockwise is positive.`,
        [`Find the puck’s y momentum in kg·m/s.`, 4*n, `Multiply mass by the y velocity component.`, `py = ${4*n} kg·m/s.`],
        [`Find its signed angular momentum about the origin in kg·m²/s.`, 8*n, `Use Lz = xpy − ypx.`, `Lz = 2 × ${4*n} = +${8*n} kg·m²/s.`]
      ];
    }],
    [42, "Use angular impulse to stop a rotor", "A constant net torque changes angular momentum by torque times duration.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rotor with I = ${2*n} kg·m² spins at +6 rad/s and experiences net torque −${3*n} N·m.`,
        [`Find its initial signed angular momentum in kg·m²/s.`, 12*n, `Use Lz = Iω.`, `Linitial = ${2*n} × 6 = ${12*n} kg·m²/s.`],
        [`Find the time in s until it first stops.`, 4, `Angular impulse must cancel the initial momentum.`, `0 = ${12*n} − ${3*n}t gives t = 4 s.`]
      ];
    }],
    [49, "Conserve momentum as inertia changes", "With zero external axial torque, angular momentum stays fixed even if rotational kinetic energy changes.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rotating platform and rider have initial I = ${4*n} kg·m² and ω = 3 rad/s. The rider moves inward, reducing the total inertia to ${2*n} kg·m².`,
        [`Find the final angular speed in rad/s.`, 6, `Keep the product Iω fixed.`, `ωfinal = ${12*n}/${2*n} = 6 rad/s.`],
        [`Find the increase in rotational kinetic energy in J.`, 18*n, `Compare ½Iω² before and after. Internal work supplies the difference.`, `K increases from ${18*n} to ${36*n} J.`]
      ];
    }],
    [49, "Join two coaxial rotors", "Friction between the rotors exchanges angular momentum internally. Once they stick, they share a speed.", variant => {
      const n = 2 + variant % 4;
      return [
        `A rotor with I = ${n} kg·m² spins at +12 rad/s. A second rotor with I = ${3*n} kg·m² is initially still and contacts it on the same axis. External axial torque is negligible.`,
        [`Find their common signed angular speed in rad/s.`, 3, `Divide initial angular momentum by total inertia.`, `ω = ${12*n}/${4*n} = 3 rad/s.`],
        [`Find the rotational kinetic energy lost in J.`, 54*n, `Only the first rotor initially has kinetic energy. Both rotate afterward.`, `The loss is ${72*n} − ${18*n} = ${54*n} J.`]
      ];
    }],
    [14, "Read the velocity of a rolling rim", "For pure rolling, the bottom point is instantaneously at rest and the top moves twice as fast as the axle.", variant => {
      const n = 2 + variant % 4;
      return [
        `A wheel of radius ${n/10} m rolls right without slipping. Its axle moves right at ${2*n} m/s.`,
        [`Find the angular speed in rad/s.`, 20, `Use vcm = Rω.`, `ω = ${2*n}/${n/10} = 20 rad/s.`],
        [`Find the uppermost rim point’s speed relative to the ground in m/s.`, 4*n, `At the top, the rotation and translation velocities point right.`, `vtop = 2vcm = ${4*n} m/s.`]
      ];
    }],
    [38, "Split rolling kinetic energy", "A rolling rigid body has both centre-of-mass translation and spin about its centre.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solid cylinder of mass ${n} kg rolls without slipping at a centre speed of 4 m/s. Its axial inertia is MR²/2.`,
        [`Find its translational kinetic energy in J.`, 8*n, `Use ½Mvcm².`, `Ktranslation = ½ × ${n} × 16 = ${8*n} J.`],
        [`Find its total kinetic energy in J.`, 12*n, `The rotational term is ½ × (MR²/2) × (vcm/R)².`, `Krotation = ${4*n} J. The sum is ${12*n} J.`]
      ];
    }],
    [41, "Roll down a slope from rest", "Gravity feeds both translation and rotation, reducing the centre acceleration relative to free sliding.", variant => {
      const n = 2 + variant % 4;
      return [
        `A hoop of mass ${n} kg rolls from rest down a fixed slope without slipping. The slope has sin θ = 0.6 and g = 10 m/s².`,
        [`Find its centre acceleration downhill in m/s².`, 3, `Use g sin θ/(1 + I/(MR²)), with I = MR² for a hoop.`, `a = 6/(1 + 1) = 3 m/s².`],
        [`Find the uphill static friction magnitude in N.`, 3*n, `The force balance is Mg sin θ − f = Ma.`, `f = ${6*n} − ${3*n} = ${3*n} N.`]
      ];
    }],
    [41, "Compare rolling speeds after a height drop", "The ratio I/(MR²) determines how much of the released potential energy goes into spin.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform disc and a hoop each roll from rest through a vertical drop of ${n} m without slipping. Use g = 10 m/s².`,
        [`Find the hoop’s final speed squared in m²/s².`, 10*n, `A hoop has equal translation and spin energy.`, `Using Mgh = Mv² gives v² = ${10*n} m²/s².`],
        [`Find the ratio of the disc’s speed squared to the hoop’s.`, 4/3, `For the disc, the total kinetic energy is ¾Mv².`, `The ratio is 1/(3/4) = 4/3.`]
      ];
    }],
    [38, "Follow a hinged rod through a swing", "For a fixed frictionless hinge, the centre’s loss of potential energy becomes rotation about the hinge.", variant => {
      const n = 2 + variant % 4;
      return [
        `A uniform rod of mass ${n} kg and length 3 m is released from rest horizontally about an end hinge. Take g = 10 m/s².`,
        [`Find the potential energy lost when it becomes vertical and hangs below the hinge in J.`, 15*n, `Its centre drops by half the rod length.`, `The loss is ${n} × 10 × 1.5 = ${15*n} J.`],
        [`Find its angular speed squared at the bottom in (rad/s)².`, 10, `Use Iend = ML²/3 and ½Iendω² = MgL/2.`, `Iend = ${3*n} kg·m², so ω² = ${30*n}/${3*n} = 10.`]
      ];
    }],
    [57, "Account for the inertia of a pulley", "The tension in a hanging cord accelerates the load and supplies torque to the pulley.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ${n} kg load falls as a light cord unwinds without slipping from a fixed solid disc of mass ${2*n} kg. The axle is frictionless. Use g = 10 m/s².`,
        [`Find the load’s downward acceleration in m/s².`, 5, `The disc gives T = Ia/R² = Ma/2. Insert this in mg − T = ma.`, `a = ${10*n}/(${n} + ${n}) = 5 m/s².`],
        [`Find the cord tension in N.`, 5*n, `Use T = m(g − a) for the load.`, `T = ${n} × (10 − 5) = ${5*n} N.`]
      ];
    }],
    [60, "Find two tensions on a massive Atwood pulley", "A massive pulley needs a tension difference to produce angular acceleration.", variant => {
      const n = 2 + variant % 4;
      return [
        `Hanging masses ${n} kg and ${4*n} kg are linked by a light taut cord over a solid disc pulley of mass ${2*n} kg. The cord does not slip. The axle is frictionless and g = 10 m/s².`,
        [`Find the heavier mass’s downward acceleration in m/s².`, 5, `The driving weight difference is ${30*n} N. The effective mass is the sum of loads plus I/R².`, `a = ${30*n}/${6*n} = 5 m/s².`],
        [`Find the tension difference, heavy side minus light side, in N.`, 5*n, `Use T_heavy − T_light = I(a/R)/R.`, `I/R² = ${n} kg, so the difference is ${5*n} N.`]
      ];
    }],
    [45, "Follow sliding into pure rolling", "Kinetic friction can reduce forward speed while generating spin. The transition occurs when vcm = Rω in magnitude.", variant => {
      const n = 2 + variant % 4;
      return [
        `A solid sphere of mass ${n} kg initially slides right at 7 m/s with zero spin. It moves on a stationary level floor with μk = 0.2 and g = 10 m/s².`,
        [`Find the time in s when rolling without slipping begins.`, 1, `Translation gives v = 7 − 2t. Spin gives Rω = (5/2)μkgt = 5t.`, `Equate 7 − 2t to 5t, giving t = 1 s.`],
        [`Find the centre speed at that instant in m/s.`, 5, `Use the translational speed at t = 1 s.`, `v = 7 − 2 = 5 m/s.`]
      ];
    }],
    [61, "Combine a tangential landing with a rotating disc", "During a short sticking impact, conserve angular momentum about the axle. Use the final total inertia for the common rotation.", variant => {
      const n = 2 + variant % 4;
      return [
        `A stationary disc has axial inertia ${3*n} kg·m². A puck of mass ${n} kg arrives tangentially at 8 m/s and sticks 1 m from the axis. External axial torque is negligible.`,
        [`Find the initial angular momentum magnitude about the axle in kg·m²/s.`, 8*n, `The puck’s velocity is perpendicular to its radius, so L = rmv.`, `L = 1 × ${n} × 8 = ${8*n} kg·m²/s.`],
        [`Find the common final angular speed in rad/s.`, 2, `The puck adds mr² to the disc’s original inertia.`, `ω = ${8*n}/(${3*n} + ${n}) = 2 rad/s.`]
      ];
    }]
  ]
};
