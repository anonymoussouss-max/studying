// Original guided problems based on ALLEN’s Ray Optics module.
(window.KgPhysicalCourses ||= {})['p-ray-optics'] = {
  name: "Ray Optics",
  source: "ALLEN · Ray Optics",
  lessons: [
    [1, "Measure reflection from the normal", "Angles of incidence and reflection are measured from the line perpendicular to the surface.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ray approaches a plane mirror at ${10*n}° to the mirror’s surface.`,
        [`Find the angle of incidence in degrees.`, 90-10*n, `The surface and its normal make a right angle.`, `i = 90° − ${10*n}° = ${90-10*n}°.`],
        [`Find the smaller angle in degrees between the reflected ray and the incident ray extended backward from the mirror.`, 180-20*n, `The two rays away from the point of reflection each make angle i with the normal.`, `The angle between them is 2i = ${180-20*n}°.`]
      ];
    }],
    [2, "Place a virtual image behind a plane mirror", "A plane mirror places the image the same perpendicular distance behind the mirror as the object is in front.", variant => {
      const n = 2 + variant % 4;
      return [
        `A point object is ${6*n} cm in front of a stationary plane mirror.`,
        [`Find the perpendicular separation between object and image in cm.`, 12*n, `The separation crosses both equal distances to the mirror.`, `The separation is 2 × ${6*n} = ${12*n} cm.`],
        [`Find the new separation in cm after the object moves ${n} cm toward the mirror.`, 10*n, `Each arm of the separation becomes ${5*n} cm.`, `The new separation is 2 × ${5*n} = ${10*n} cm.`]
      ];
    }],
    [3, "Rotate a mirror with a fixed incoming ray", "For a fixed incident direction, rotating the reflecting surface through θ rotates the outgoing reflected direction through 2θ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A plane mirror rotates clockwise by ${3*n}° in the plane of incidence, with the incoming ray fixed.`,
        [`Find the magnitude of the reflected direction’s rotation in degrees.`, 6*n, `Both the mirror normal’s orientation and the reflected direction relative to the normal contribute.`, `The reflected ray turns through ${6*n}°.`],
        [`Find the separation in degrees between the outgoing directions for mirror rotations of ${3*n}° clockwise and ${3*n}° counterclockwise from the starting position.`, 12*n, `Each outgoing direction turns through twice its mirror angle on opposite sides of the original direction.`, `The two reflected directions differ by ${12*n}°.`]
      ];
    }],
    [3, "Find the minimum mirror for a full-length view", "A ray from a body point reaches the eye via a point on the mirror halfway between their heights.", variant => {
      const n = 2 + variant % 4;
      return [
        `A person’s head is ${36*n} cm high, and their eyes are ${32*n} cm above the floor. They stand upright in front of a vertical plane mirror.`,
        [`Find the minimum mirror height in cm for viewing from feet to head.`, 18*n, `The lowest and highest required hit points span half the body height.`, `The mirror must be at least ${18*n} cm tall.`],
        [`Find the required height in cm above the floor of the bottom edge of this minimum mirror.`, 16*n, `The bottom hit point is halfway between the floor and eyes.`, `Its bottom edge must be at ${16*n} cm.`]
      ];
    }],
    [3, "Count images between two plane mirrors", "When 360° divided by the opening angle is an even integer, the ideal two-mirror image count is this integer minus one.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two large plane mirrors meet at 180/${n} degrees and an object sits between them.`,
        [`Find the number of images from repeated reflection.`, 2*n-1, `The quotient 360 divided by the opening angle is 2n.`, `The count is ${2*n} − 1 = ${2*n-1}.`],
        [`Find the count if the opening angle is halved.`, 4*n-1, `Halving the angle doubles the quotient, which stays even.`, `The new count is ${4*n} − 1 = ${4*n-1}.`]
      ];
    }],
    [8, "Find a concave mirror’s real image", "Use Cartesian signs measured from the mirror, with incident light traveling to the right. For mirrors, 1/f = 1/v + 1/u and m = −v/u.", variant => {
      const n = 2 + variant % 4;
      return [
        `A concave spherical mirror has f = −${4*n} cm. A real object is at u = −${12*n} cm on the axis.`,
        [`Find signed v in cm.`, -6*n, `Subtract 1/u from 1/f.`, `1/v = −1/${4*n} + 1/${12*n} = −1/${6*n}, so v = −${6*n} cm.`],
        [`Find the signed lateral magnification.`, -0.5, `A real inverted image has negative magnification.`, `m = −(−${6*n})/(−${12*n}) = −0.5.`]
      ];
    }],
    [10, "Find a concave mirror’s virtual image", "A concave mirror forms an upright virtual image when the real object is closer than its focal distance.", variant => {
      const n = 2 + variant % 4;
      return [
        `A concave mirror has f = −${6*n} cm. A real object is at u = −${3*n} cm.`,
        [`Find signed v in cm.`, 6*n, `Use 1/v = 1/f − 1/u with both f and u negative.`, `1/v = −1/${6*n} + 1/${3*n} = 1/${6*n}.`],
        [`Find its signed magnification.`, 2, `Use m = −v/u, with the image behind the mirror.`, `m = −${6*n}/(−${3*n}) = +2.`]
      ];
    }],
    [13, "Find a convex mirror’s diminished image", "For a convex mirror with light incident from the left, focal length is positive. A real object produces a virtual image in this setup.", variant => {
      const n = 2 + variant % 4;
      return [
        `A convex mirror has radius magnitude ${8*n} cm and a real object at u = −${4*n} cm.`,
        [`Find signed mirror focal length in cm.`, 4*n, `For paraxial rays, f = R/2 with positive R for a convex mirror.`, `f = +${4*n} cm.`],
        [`Find signed image distance v in cm.`, 2*n, `Use 1/v = 1/f − 1/u.`, `Both reciprocal terms add, giving v = +${2*n} cm.`]
      ];
    }],
    [14, "Relate refractive index to speed and bending", "A refractive index n gives speed c/n, and Snell’s law gives n₁ sin i = n₂ sin r.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ray in air enters a transparent material with refractive index ${10+n}/10. Use c = 3 × 10⁸ m/s and an incident angle of 30°.`,
        [`Find the speed in the material as a fraction of c.`, 10/(10+n), `The refractive index is c divided by the speed.`, `v/c = 10/${10+n}.`],
        [`Find sin r at the boundary.`, 5/(10+n), `In air n₁ ≈ 1 and sin 30° = 1/2.`, `sin r = 5/${10+n}.`]
      ];
    }],
    [15, "Find apparent depth from near-normal rays", "For near-normal viewing through a plane boundary, apparent depth is real depth multiplied by the viewer-to-object index ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mark is ${12*n} cm below a water surface. View it from air, using water index 4/3 and air index 1.`,
        [`Find apparent depth in cm.`, 9*n, `Multiply by 3/4.`, `The apparent depth is ${12*n} × 3/4 = ${9*n} cm.`],
        [`Find the apparent upward shift in cm.`, 3*n, `Subtract apparent depth from real depth.`, `The mark appears ${12*n} − ${9*n} = ${3*n} cm higher.`]
      ];
    }],
    [15, "Track lateral shift through a slab", "A plane-parallel slab in air sends the emergent ray parallel to the incident ray. The perpendicular offset is t sin(i − r)/cos r.", variant => {
      const n = 2 + variant % 4;
      return [
        `A parallel slab of thickness ${3*n} cm in air gives i = 60° and r = 30° for a ray that reaches both faces.`,
        [`Find the lateral shift in cm as the coefficient of √3.`, n, `Use sin 30° = 1/2 and cos 30° = √3/2.`, `The offset is ${3*n}/√3 = ${n}√3 cm.`],
        [`Find the angle between the original direction and emergent direction in degrees.`, 0, `Refraction at the parallel second surface restores the original direction.`, `The emergent ray is parallel to the incident ray, giving 0°.`]
      ];
    }],
    [16, "Add apparent depths across flat layers", "For near-normal viewing from air, each plane-parallel layer’s apparent contribution is its actual thickness divided by index.", variant => {
      const n = 2 + variant % 4;
      return [
        `A mark lies below a layer of glass ${6*n} cm thick with index 1.5 and a water layer ${4*n} cm thick with index 4/3. Ignore reflections.`,
        [`Find the total apparent depth in cm below the outer surface.`, 7*n, `Compute each thickness divided by its own index, then add.`, `Apparent depth is ${4*n} + ${3*n} = ${7*n} cm.`],
        [`Find the upward shift in cm from the mark’s true depth.`, 3*n, `The actual total depth is ${10*n} cm.`, `The apparent shift is ${10*n} − ${7*n} = ${3*n} cm.`]
      ];
    }],
    [18, "Decide when total internal reflection starts", "For passage from a higher index to a lower one, sin θc = nlow/nhigh. Total internal reflection requires incidence greater than θc.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ray inside index 2 material approaches an air boundary. Its initial angle to the normal is ${10*n}°.`,
        [`Find the critical angle in degrees.`, 30, `The critical transmitted ray would make 90° with the normal.`, `sin θc = 1/2, so θc = 30°.`],
        [`Increase incidence to ${10*n+15}°. Enter 1 for total internal reflection or 0 for no total internal reflection.`, 1, `Compare the new incidence with 30°.`, `The new angle exceeds the critical angle, so the code is 1.`]
      ];
    }],
    [19, "Find the cone of rays that can escape a liquid", "Rays from a submerged point that reach the surface at angles up to the critical angle fall within a circular patch of radius d tan θc.", variant => {
      const n = 2 + variant % 4;
      return [
        `A source lies ${8*n} cm beneath a flat surface. The outside is air, and the liquid has index 1.25.`,
        [`Find sin θc for rays from liquid to air.`, 0.8, `Take the ratio of low to high index.`, `sin θc = 1/1.25 = 0.8.`],
        [`Find the radius in cm of the escape patch.`, 32*n/3, `The critical-angle sine and cosine are 4/5 and 3/5. Multiply depth by their ratio.`, `r = ${8*n} × 4/3 = ${32*n}/3 cm.`]
      ];
    }],
    [20, "Refract at one spherical surface", "With the Cartesian convention for light traveling right, n₂/v − n₁/u = (n₂ − n₁)/R. R is positive for a centre of curvature to the right.", variant => {
      const n = 2 + variant % 4;
      return [
        `Light travels from air into glass of index 1.5 across a surface with radius R = +${4*n} cm. An object is at u = −${24*n} cm.`,
        [`Find the right-side focal distance in cm for parallel input rays.`, 12*n, `Set 1/u to zero and solve for v.`, `The focus is at 1.5 × ${4*n}/0.5 = ${12*n} cm.`],
        [`Find signed v in cm for the stated finite object distance.`, 18*n, `Compute n₂/v = 0.5/${4*n} − 1/${24*n}.`, `This gives n₂/v = 1/${12*n}, so v = +${18*n} cm.`]
      ];
    }],
    [23, "Focus a real image with a converging lens", "For a thin lens with light traveling to the right, 1/f = 1/v − 1/u and m = v/u.", variant => {
      const n = 2 + variant % 4;
      return [
        `A converging thin lens in air has f = +${4*n} cm and object distance u = −${6*n} cm.`,
        [`Find signed image distance v in cm.`, 12*n, `Use 1/v = 1/f + 1/u.`, `1/v = 1/${4*n} − 1/${6*n} = 1/${12*n}, so v = +${12*n} cm.`],
        [`Find the signed lateral magnification.`, -2, `Divide the signed image distance by the signed object distance.`, `m = ${12*n}/(−${6*n}) = −2.`]
      ];
    }],
    [24, "Use a converging lens as a magnifier", "When a real object is inside the positive focal distance of a converging lens, its image has negative v and positive magnification.", variant => {
      const n = 2 + variant % 4;
      return [
        `A converging lens has f = +${6*n} cm. A real object is at u = −${4*n} cm.`,
        [`Find signed v in cm.`, -12*n, `In 1/v = 1/f + 1/u the negative reciprocal is larger in magnitude.`, `1/v = 1/${6*n} − 1/${4*n} = −1/${12*n}.`],
        [`Find the signed magnification.`, 3, `Divide two negative distances.`, `m = (−${12*n})/(−${4*n}) = +3.`]
      ];
    }],
    [24, "Locate a diverging lens’s image", "For a diverging thin lens f is negative. For a real object its image appears on the object side.", variant => {
      const n = 2 + variant % 4;
      return [
        `A diverging lens has f = −${6*n} cm. A real object lies at u = −${3*n} cm.`,
        [`Find signed v in cm.`, -2*n, `Both terms in 1/v = 1/f + 1/u are negative.`, `1/v = −1/${6*n} − 1/${3*n} = −1/${2*n}.`],
        [`Find the ratio of image height to object height using signed heights.`, 2/3, `Image and object distances have the same sign.`, `m = (−${2*n})/(−${3*n}) = 2/3.`]
      ];
    }],
    [23, "Use the lensmaker equation in a different medium", "For a thin lens surrounded by one material, 1/f = (n_lens/n_medium − 1)(1/R₁ − 1/R₂).", variant => {
      const n = 2 + variant % 4;
      return [
        `A thin equiconvex lens of index 1.50 has radii R₁ = +${4*n} cm and R₂ = −${4*n} cm. Compare immersion in air and in a liquid of index 1.25.`,
        [`Find the focal length in cm in air.`, 4*n, `The curvature factor is 2/${4*n} and the index factor is 0.50.`, `Their product is 1/${4*n}, so f = ${4*n} cm.`],
        [`Find the focal length in cm in the liquid.`, 10*n, `The new index factor is 1.50/1.25 − 1 = 0.20.`, `The inverse focal length decreases by 0.20/0.50, giving f = ${10*n} cm.`]
      ];
    }],
    [25, "Add lens powers in contact", "Use focal length in metres for power in dioptres. Thin lenses in contact have algebraically additive powers.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two lenses in air are in contact with powers +${3*n} D and −${n} D.`,
        [`Find the combined power in dioptres.`, 2*n, `Add the signed powers.`, `Ptotal = ${3*n} − ${n} = ${2*n} D.`],
        [`Find the equivalent focal length in cm.`, 50/n, `Invert the total power to obtain metres, then convert to cm.`, `f = 100/${2*n} cm = 50/${n} cm.`]
      ];
    }],
    [25, "Track an intermediate image through spaced lenses", "Use the first image as the second lens’s object, with its distance measured from the second lens. A converging incident bundle has a virtual object if its crossing would be beyond the lens.", variant => {
      const n = 2 + variant % 4;
      return [
        `A converging lens has f₁ = ${6*n} cm and views a distant on-axis object. A second converging lens with f₂ = ${2*n} cm is placed ${4*n} cm to its right.`,
        [`Find the second lens’s signed object coordinate in cm.`, 2*n, `The first lens’s would-be focus lies ${6*n} cm from it, beyond the second lens.`, `The converging bundle points to u₂ = +${2*n} cm.`],
        [`Find the final image’s signed coordinate in cm relative to the second lens.`, n, `Add the two positive reciprocals in 1/v₂ = 1/f₂ + 1/u₂.`, `Both reciprocals equal 1/${2*n}, producing v₂ = +${n} cm.`]
      ];
    }],
    [29, "Measure focal length by lens displacement", "When object and screen are fixed at separation D, two focused lens positions separated by d give f = (D² − d²)/(4D).", variant => {
      const n = 2 + variant % 4;
      return [
        `An object and screen are ${16*n} cm apart. The two focused positions of a thin lens are separated by ${8*n} cm.`,
        [`Find the distance in cm from the object to the nearer lens position.`, 4*n, `The two object distances sum to D and differ by d.`, `The nearer position is (D − d)/2 = ${4*n} cm.`],
        [`Find the lens focal length in cm.`, 3*n, `Use the two object distances, or substitute D and d in the displacement formula.`, `f = ((${16*n})² − (${8*n})²)/(4 × ${16*n}) = ${3*n} cm.`]
      ];
    }],
    [33, "Track a ray through a prism", "The internal angles satisfy r₁ + r₂ = A. Total deviation equals the two external angles added minus the prism angle.", variant => {
      const n = 2 + variant % 4;
      return [
        `A ray crosses a prism of apex angle ${12*n}°. Its first internal angle is ${5*n}°, and its incidence and emergence angles are ${8*n}° and ${11*n}°, respectively. The two exterior media need not be the same.`,
        [`Find the second internal angle in degrees.`, 7*n, `The apex angle is the sum of the two internal angles.`, `r₂ = ${12*n}° − ${5*n}° = ${7*n}°.`],
        [`Find the total deviation in degrees.`, 7*n, `Subtract the apex angle from incidence plus emergence.`, `δ = ${8*n}° + ${11*n}° − ${12*n}° = ${7*n}°.`]
      ];
    }],
    [34, "Use prism symmetry at minimum deviation", "At minimum deviation in the same exterior medium, the two internal angles are each A/2 and the two external angles are equal.", variant => {
      const n = 2 + variant % 4;
      return [
        `A prism in air with apex angle ${12*n}° is adjusted to minimum deviation. Its angle of incidence then is ${9*n}°.`,
        [`Find the second internal angle in degrees.`, 6*n, `A symmetric path bisects the sum of the two internal angles.`, `The second internal angle equals ${6*n}°.`],
        [`Find the minimum deviation in degrees.`, 6*n, `Use δmin = 2i − A.`, `δmin = ${18*n}° − ${12*n}° = ${6*n}°.`]
      ];
    }],
    [35, "Separate mean deviation from dispersion", "For a thin prism in air, deviation in radians is approximately (n − 1)A, and the color spread is approximately (n_violet − n_red)A.", variant => {
      const n = 2 + variant % 4;
      return [
        `A thin prism has apex angle ${n}°. For red light its index is 1.50, and for violet it is 1.54. Use the small-angle formula with angles in degrees throughout.`,
        [`Find the deviation of the red ray in degrees.`, n/2, `Multiply the apex angle by 1.50 − 1.`, `The red deviation is 0.50 × ${n}° = ${n/2}°.`],
        [`Find the angular separation of the two colors in degrees.`, 4*n/100, `Subtract the two deviation expressions so their −1 terms cancel.`, `The separation is 0.04 × ${n}° = ${4*n/100}°.`]
      ];
    }],
    [38, "Compare the two settings of a simple magnifier", "With a near point D, a simple magnifier gives angular magnification D/f for a relaxed eye and 1 + D/f for a final image at the near point.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model viewer has near point D = 24 cm and uses a magnifying lens of focal length ${n} cm.`,
        [`Find the relaxed-eye angular magnification.`, 24/n, `Relaxed viewing makes the final image effectively infinitely distant.`, `The magnification is 24/${n}.`],
        [`Find the angular magnification for the final virtual image at the near point.`, 1+24/n, `Add one to the relaxed-eye expression.`, `The near-point magnification is 1 + 24/${n}.`]
      ];
    }],
    [39, "Combine objective and eyepiece in a microscope", "A microscope combines objective lateral magnification with eyepiece angular magnification.", variant => {
      const n = 2 + variant % 4;
      return [
        `A compound microscope’s objective gives signed lateral magnification −${2*n}. Its eyepiece has focal length 6 cm, and the near point used for comparison is 24 cm.`,
        [`Find the magnitude of eyepiece angular magnification for a final image at infinity.`, 4, `For relaxed viewing the eyepiece contributes D/fₑ.`, `The optical factor is 24/6 = 4.`],
        [`Find the magnitude of the instrument’s total angular magnification.`, 8*n, `Multiply the eyepiece factor by the objective’s magnification magnitude.`, `The total magnitude is 4 × ${2*n} = ${8*n}.`]
      ];
    }],
    [41, "Build a telescope for relaxed viewing", "In an astronomical refracting telescope at normal adjustment, the focal planes coincide. The separation is fₒ + fₑ and magnification is −fₒ/fₑ.", variant => {
      const n = 2 + variant % 4;
      return [
        `A telescope objective has focal length ${20*n} cm, and the eyepiece has focal length 5 cm.`,
        [`Find the lens separation in cm for a final image at infinity.`, 20*n+5, `Place the eyepiece one focal length beyond the objective’s intermediate image.`, `The separation is ${20*n} + 5 = ${20*n+5} cm.`],
        [`Find the signed angular magnification with negative denoting inversion.`, -4*n, `Divide objective focal length by eyepiece focal length, with a minus sign.`, `The signed result is −${20*n}/5 = −${4*n}.`]
      ];
    }],
    [42, "Relate the aperture to photographic exposure", "For a fixed focal length and scene brightness, light admitted scales with aperture area. Equal exposure then requires time inversely proportional to diameter squared.", variant => {
      const n = 2 + variant % 4;
      return [
        `A camera lens of focal length ${12*n} mm starts with f-number 4. The f-number is focal length divided by aperture diameter.`,
        [`Find the initial aperture diameter in mm.`, 3*n, `Divide focal length by f-number.`, `Diameter is ${12*n}/4 = ${3*n} mm.`],
        [`Find the required exposure time divided by the original if the f-number is increased to 8.`, 4, `Doubling f-number halves the diameter and quarters the area.`, `The exposure time must be four times longer.`]
      ];
    }],
    [44, "Model a diverging lens for a finite far point", "For a distant object, a thin diverging lens produces a virtual image at its negative focal coordinate. Its power is 1/f in metre units.", variant => {
      const n = 2 + variant % 4;
      return [
        `In an idealized eye model, an object farther than ${n} m must be imaged by an external lens at the model’s far point. Treat the lens as adjacent to the eye.`,
        [`Find the lens’s signed focal length in metres for an effectively infinite object.`, -n, `Place the virtual image at the far point on the incident side.`, `The focal coordinate is −${n} m.`],
        [`Find the signed optical power in dioptres.`, -1/n, `Take the reciprocal of the signed focal length in metres.`, `Power is −1/${n} D.`]
      ];
    }]
  ]
};
