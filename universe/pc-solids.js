// Original exercises based on the visually checked ALLEN Solid State module.
(window.KgPhysicalCourses ||= {})['c-solid-state'] = {
  name: 'Solid State',
  source: 'ALLEN · The Solid State',
  lessons: [
    [7, "Corners", "A corner is shared by eight cells.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} occupied corner sites. Ignore the other sites.`,
        [`Cells sharing each site?`, 8, `Picture cubes meeting in front of and behind the corner.`, `Eight cube corners meet at a point. Answer ${Number((8).toPrecision(6))}.`],
        [`Contribution to this cell?`, n/8, `Multiply the number of sites by the share from one site.`, `Count one eighth per occupied corner. Answer ${Number((n/8).toPrecision(6))}.`]
      ];
    }],
    [7, "Edges", "Four cubes share an edge.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${2*n} occupied edge centres.`,
        [`Contribution per site?`, 0.25, `Look at a cross-section through the edge.`, `One of four cells owns one quarter. Answer ${Number((0.25).toPrecision(6))}.`],
        [`Total effective atoms from these sites?`, n/2, `Use the same contribution for each occupied edge.`, `Divide the edge site count by four. Answer ${Number((n/2).toPrecision(6))}.`]
      ];
    }],
    [7, "Faces", "A face centre is shared by the two cells on its sides.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${n} populated face centres.`,
        [`Contribution of one face centre?`, 0.5, `How many cubes touch the two sides?`, `One atom is shared evenly by two cells. Answer ${Number((0.5).toPrecision(6))}.`],
        [`Total effective atom count from those faces?`, n/2, `Add the shares from all marked sites.`, `Multiply by one half. Answer ${Number((n/2).toPrecision(6))}.`]
      ];
    }],
    [8, "Face diagonal", "The diagonal of a square forms a right triangle with its two sides.", variant => {
      const n = 2 + variant % 4;
      return [
        `A unit cell has edge ${n} nm.`,
        [`Find the squared face diagonal in nm².`, 2*n*n, `Use the Pythagorean theorem.`, `The squares of two equal edges add. Answer ${Number((2*n*n).toPrecision(6))}.`],
        [`Find the coefficient of √2 in the diagonal length in nm.`, n, `Factor the square of the edge out of the square root.`, `The diagonal is the square root of two edge squares. Answer ${Number((n).toPrecision(6))}.`]
      ];
    }],
    [8, "Body diagonal", "The body diagonal forms a right triangle with the face diagonal and the remaining edge.", variant => {
      const n = 2 + variant % 4;
      return [
        `The cube has edge ${n} nm.`,
        [`Find the squared face diagonal in nm².`, 2*n*n, `Start with a single square face.`, `Add the squares of two edges first. Answer ${Number((2*n*n).toPrecision(6))}.`],
        [`Find the coefficient of √3 in the body diagonal in nm.`, n, `Use one more edge perpendicular to the face.`, `Add one more edge squared before taking the square root. Answer ${Number((n).toPrecision(6))}.`]
      ];
    }],
    [9, "Simple cubic count", "Eight corners contribute one atom in a simple cubic cell.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample contains ${10*n} bulk-equivalent cells.`,
        [`Find effective atoms per cell.`, 1, `Combine all eight fractional contributions.`, `Each of the eight corners contributes one eighth. Answer ${Number((1).toPrecision(6))}.`],
        [`Find the total effective atom count.`, 10*n, `How many cells contain that contribution?`, `Multiply by the number of cells. Answer ${Number((10*n).toPrecision(6))}.`]
      ];
    }],
    [10, "BCC count", "A body-centred cubic cell contains an entire atom at its centre.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${10*n} bulk-equivalent BCC cells.`,
        [`Find effective atoms per cell.`, 2, `Count the centre and then the corners.`, `Add one whole central atom to the eight shared corner contributions. Answer ${Number((2).toPrecision(6))}.`],
        [`Find the sample's effective atom count.`, 20*n, `Scale the result for the stated number of cells.`, `Multiply by two atoms per cell. Answer ${Number((20*n).toPrecision(6))}.`]
      ];
    }],
    [11, "FCC count", "Six shared face centres and eight shared corners make up FCC.", variant => {
      const n = 2 + variant % 4;
      return [
        `There are ${10*n} bulk-equivalent FCC cells.`,
        [`Find the effective atoms from faces in one cell.`, 3, `A single face is shared by neighbouring cells.`, `Six face atoms contribute a half each. Answer ${Number((3).toPrecision(6))}.`],
        [`Find the sample's total effective atom count.`, 40*n, `The corner shares add one more atom per cell.`, `With the corner contributions, each cell accounts for four. Answer ${Number((40*n).toPrecision(6))}.`]
      ];
    }],
    [9, "Simple cubic contacts", "A simple cubic atom touches its nearest neighbours along the axes.", variant => {
      const n = 2 + variant % 4;
      return [
        `The contact distance between identical atoms is ${10*n} pm.`,
        [`How many nearest neighbours surround one interior atom?`, 6, `Think left and right, front and back, up and down.`, `Count one in each direction along three axes. Answer ${Number((6).toPrecision(6))}.`],
        [`Find the atomic radius in pm.`, 5*n, `A nearest neighbour touches at the surfaces.`, `Touching identical atoms are separated by two radii. Answer ${Number((5*n).toPrecision(6))}.`]
      ];
    }],
    [10, "BCC contact geometry", "In BCC the corner and body-centred spheres touch along a body diagonal.", variant => {
      const n = 2 + variant % 4;
      return [
        `The body diagonal is ${40*n} pm.`,
        [`How many radii fit along the body diagonal?`, 4, `Trace the line through all three centres.`, `Count one radius at each end and two across the central sphere. Answer ${Number((4).toPrecision(6))}.`],
        [`Find the radius in pm.`, 10*n, `Relate the answer to the four radii you counted.`, `Divide the diagonal by four. Answer ${Number((10*n).toPrecision(6))}.`]
      ];
    }],
    [11, "FCC contact geometry", "In FCC touching spheres lie along a face diagonal.", variant => {
      const n = 2 + variant % 4;
      return [
        `A face diagonal is ${40*n} pm.`,
        [`Find the spacing from one corner to the face centre in pm.`, 20*n, `Trace the diagonal of the square face.`, `The face centre is halfway along that diagonal. Answer ${Number((20*n).toPrecision(6))}.`],
        [`Find the radius in pm.`, 10*n, `Use half the nearest centre spacing.`, `The spacing is a touching pair's combined radii. Answer ${Number((10*n).toPrecision(6))}.`]
      ];
    }],
    [10, "Recover the BCC edge", "For BCC, a√3 = 4r, where a is the cube edge.", variant => {
      const n = 2 + variant % 4;
      return [
        `A BCC sample has radius ${30*n} pm.`,
        [`Find the body diagonal in pm.`, 120*n, `Follow the corner–centre–corner line.`, `It spans four radii. Answer ${Number((120*n).toPrecision(6))}.`],
        [`Find the coefficient of √3 in the edge length in pm.`, 40*n, `Use the body diagonal relation given above.`, `Divide by √3 and rationalise the denominator. Answer ${Number((40*n).toPrecision(6))}.`]
      ];
    }],
    [11, "Recover the FCC edge", "For FCC, a√2 = 4r because touching occurs along a face diagonal.", variant => {
      const n = 2 + variant % 4;
      return [
        `An FCC sample has atomic radius ${20*n} pm.`,
        [`Find the face diagonal in pm.`, 80*n, `Count radii on the face diagonal.`, `It spans four radii. Answer ${Number((80*n).toPrecision(6))}.`],
        [`Find the coefficient of √2 in the edge length in pm.`, 40*n, `Use the square-face diagonal relation.`, `Divide by √2 and rationalise. Answer ${Number((40*n).toPrecision(6))}.`]
      ];
    }],
    [9, "Simple cubic packing fraction", "One effective sphere occupies a cube of edge 2r.", variant => {
      const n = 2 + variant % 4;
      return [
        `Set r = ${n} length units.`,
        [`Find the cubed edge length.`, 8*n*n*n, `Use the diameter as the edge.`, `The volume is (2r)³. Answer ${Number((8*n*n*n).toPrecision(6))}.`],
        [`Find the packing fraction divided by π.`, 1/6, `Use one sphere per cell and divide by the volume.`, `Divide (4/3)πr³ by 8r³. Answer ${Number((1/6).toPrecision(6))}.`]
      ];
    }],
    [10, "BCC packing fraction", "Two effective spheres occupy a cube of edge 4r/√3.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take atomic radius ${n} units.`,
        [`Find the occupied volume coefficient multiplying πr³.`, 8/3, `Use two effective spheres.`, `Each sphere contributes (4/3)πr³. Answer ${Number((8/3).toPrecision(6))}.`],
        [`Find the packing fraction to four decimal places.`, Math.PI*Math.sqrt(3)/8, `Work in units of r³ to cancel the radius.`, `Divide (8/3)πr³ by (4r/√3)³. The fraction is π√3/8. Answer ${Number((Math.PI*Math.sqrt(3)/8).toPrecision(6))}.`]
      ];
    }],
    [11, "FCC packing fraction", "Four effective spheres occupy a cube of edge 2√2r.", variant => {
      const n = 2 + variant % 4;
      return [
        `Take atomic radius ${n} units.`,
        [`Find the occupied volume coefficient multiplying πr³.`, 16/3, `Use the FCC atom count.`, `Multiply the one-sphere coefficient by four. Answer ${Number((16/3).toPrecision(6))}.`],
        [`Find the packing fraction to four decimal places.`, Math.PI/(3*Math.sqrt(2)), `Cancel the common factor r³.`, `Divide by (2√2r)³. The fraction is π/(3√2). Answer ${Number((Math.PI/(3*Math.sqrt(2))).toPrecision(6))}.`]
      ];
    }],
    [12, "Calculate density", "Cell mass is ZM/Nₐ. Divide by cell volume to get density.", variant => {
      const n = 2 + variant % 4;
      return [
        `An FCC solid has molar mass ${6*n} g/mol. Use Nₐ = 6 × 10²³ mol⁻¹ and cell volume 8 × 10⁻²³ cm³.`,
        [`Find cell mass in units of 10⁻²³ g.`, 4*n, `Find the mass of one atom first.`, `Multiply the mass of one atom by four. Answer ${Number((4*n).toPrecision(6))}.`],
        [`Find density in g/cm³.`, n/2, `Use mass divided by volume.`, `Divide the mass coefficient by the volume coefficient, 8. Answer ${Number((n/2).toPrecision(6))}.`]
      ];
    }],
    [12, "Infer the atoms per cell", "A cell's mass is its density times its volume.", variant => {
      const n = 2 + variant % 4;
      return [
        `Molar mass is ${6*n} g/mol. Use Nₐ = 6 × 10²³ mol⁻¹. Density is ${n/2} g/cm³ and cell volume is 4 × 10⁻²³ cm³.`,
        [`Find the cell mass coefficient in 10⁻²³ g.`, 2*n, `Multiply the known cell density by its volume.`, `Multiply ${n/2} by 4. Answer ${Number((2*n).toPrecision(6))}.`],
        [`How many effective atoms are in the unit cell?`, 2, `Compare with the mass of one atom.`, `One atom weighs ${n} × 10⁻²³ g. Divide the cell mass by that atomic mass. Answer ${Number((2).toPrecision(6))}.`]
      ];
    }],
    [13, "Cube the unit conversion", "A picometre is 10⁻¹⁰ cm. Convert the edge before cubing.", variant => {
      const n = 2 + variant % 4;
      return [
        `The cell edge is ${100*n} pm.`,
        [`Find the edge coefficient in 10⁻⁸ cm.`, n, `First ask how many picometres are in a centimetre.`, `100 pm is 10⁻⁸ cm. Answer ${Number((n).toPrecision(6))}.`],
        [`Find the volume coefficient in 10⁻²⁴ cm³.`, n*n*n, `The power of ten must be cubed too.`, `Cube the length, including its power of ten. Answer ${Number((n*n*n).toPrecision(6))}.`]
      ];
    }],
    [14, "Count contacts within a layer", "Six spheres surround one sphere in a triangular layer.", variant => {
      const n = 2 + variant % 4;
      return [
        `A periodic triangular layer has ${10*n} spheres with no free edges.`,
        [`Find the number of neighbours of one sphere.`, 6, `Draw one sphere with a ring of touching spheres.`, `A ring of six fits around each sphere. Answer ${Number((6).toPrecision(6))}.`],
        [`Find the number of distinct touching pairs.`, 30*n, `A contact counted from each end shows up twice.`, `Multiply sphere count by six, then divide by two to remove double counting. Answer ${Number((30*n).toPrecision(6))}.`]
      ];
    }],
    [15, "Follow stacking repeats", "Hexagonal close packing repeats AB. Cubic close packing repeats ABC.", variant => {
      const n = 2 + variant % 4;
      return [
        `Two stacks each have ${6*n} layers, starting with A.`,
        [`How many A layers are in the AB stack?`, 3*n, `Mark the A positions from the first layer.`, `Every second layer has A's position. Answer ${Number((3*n).toPrecision(6))}.`],
        [`How many A layers are in the ABC stack?`, 2*n, `Now use the longer repeat.`, `Every third layer returns to A. Answer ${Number((2*n).toPrecision(6))}.`]
      ];
    }],
    [15, "Count neighbours across layers", "In a close-packed solid, a sphere touches six in its plane plus three above and three below.", variant => {
      const n = 2 + variant % 4;
      return [
        `Count neighbour incidences for ${n} marked interior spheres, separately for each sphere.`,
        [`How many neighbours of one sphere are in adjacent layers?`, 6, `Count the neighbours immediately over and under the marked sphere.`, `Add the three above and three below. Answer ${Number((6).toPrecision(6))}.`],
        [`How many neighbour incidences are counted for all marked spheres?`, 12*n, `Remember the six neighbours in the same layer.`, `Include the six in the plane for each sphere. Answer ${Number((12*n).toPrecision(6))}.`]
      ];
    }],
    [17, "Count tetrahedral holes", "There are two tetrahedral holes per host atom in close packing.", variant => {
      const n = 2 + variant % 4;
      return [
        `A host sample has ${4*n} atoms.`,
        [`Find its tetrahedral hole count.`, 8*n, `Use the two-to-one rule for tetrahedral holes.`, `Double the host count. Answer ${Number((8*n).toPrecision(6))}.`],
        [`Find how many guests fit if a quarter of the holes are filled.`, 2*n, `Only one quarter are occupied.`, `Count one guest for each occupied hole. Answer ${Number((2*n).toPrecision(6))}.`]
      ];
    }],
    [18, "Count octahedral holes", "FCC has octahedral holes centred on the edges and one at the centre.", variant => {
      const n = 2 + variant % 4;
      return [
        `Count octahedral holes in ${n} bulk-equivalent FCC cells.`,
        [`Find effective edge-centred holes per cell.`, 3, `Consider how many cubes touch an edge.`, `Twelve edges contribute a quarter of a hole each. Answer ${Number((3).toPrecision(6))}.`],
        [`Find all octahedral holes in the sample.`, 4*n, `Add the single unshared interior hole.`, `Add one interior hole per cell, then multiply. Answer ${Number((4*n).toPrecision(6))}.`]
      ];
    }],
    [19, "Infer a formula from holes", "Count occupied holes before reducing the atomic ratio.", variant => {
      const n = 2 + variant % 4;
      return [
        `Close-packed A has ${4*n} atoms. B occupies one quarter of all tetrahedral holes.`,
        [`How many B atoms are present?`, 2*n, `Start by counting all tetrahedral holes.`, `Close packing has ${8*n} tetrahedral holes for these hosts. Answer ${Number((2*n).toPrecision(6))}.`],
        [`Find A's subscript in the simplest formula when B's subscript is 1.`, 2, `Reduce the A:B ratio by the B count.`, `Divide the ${4*n} A atoms by the ${2*n} B atoms. Answer ${Number((2).toPrecision(6))}.`]
      ];
    }],
    [20, "Estimate octahedral fit", "The geometric limiting guest-to-host radius ratio for touching hosts is √2 − 1, about 0.414.", variant => {
      const n = 2 + variant % 4;
      return [
        `The host radius is ${100*n} pm.`,
        [`Find one host diameter in pm.`, 200*n, `Use the distance straight across a host sphere.`, `Double the host radius. Answer ${Number((200*n).toPrecision(6))}.`],
        [`Find the limiting guest radius in pm using 0.414.`, 41.4*n, `The radius ratio multiplies the host radius.`, `Multiply the host radius by the limiting ratio. Answer ${Number((41.4*n).toPrecision(6))}.`]
      ];
    }],
    [21, "Read contact distance in rock salt", "Nearest opposite ions lie half an edge apart along a cube edge.", variant => {
      const n = 2 + variant % 4;
      return [
        `A NaCl-type cell has edge ${20*n} pm and anion radius ${6*n} pm. Assume nearest opposite ions touch.`,
        [`Find opposite-ion spacing in pm.`, 10*n, `Look along the cube edge.`, `Divide the cube edge by two. Answer ${Number((10*n).toPrecision(6))}.`],
        [`Find the cation radius in pm.`, 4*n, `The contact distance is the sum of the two radii.`, `Subtract the anion radius from the contact spacing. Answer ${Number((4*n).toPrecision(6))}.`]
      ];
    }],
    [22, "Count ions in rock salt", "A conventional NaCl-type cell has four cations and four anions.", variant => {
      const n = 2 + variant % 4;
      return [
        `A sample has ${n} conventional cells.`,
        [`Count its anions.`, 4*n, `Start from the count in one cell.`, `Multiply by four anions in each cell. Answer ${Number((4*n).toPrecision(6))}.`],
        [`Count all ions in the sample.`, 8*n, `Count both species.`, `Add an equal number of cations. Answer ${Number((8*n).toPrecision(6))}.`]
      ];
    }],
    [23, "Count Schottky vacancies", "If a 1:1 lattice of singly charged ions loses a cation, a paired anion vacancy keeps it neutral.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model NaCl lattice develops ${n} Schottky pairs.`,
        [`Count the anion vacancies.`, n, `A missing cation needs a missing negative ion to balance charge.`, `There is one anion vacancy in each pair. Answer ${Number((n).toPrecision(6))}.`],
        [`Count all vacancies.`, 2*n, `Count both vacancy types.`, `Each pair creates one vacancy of each type. Answer ${Number((2*n).toPrecision(6))}.`]
      ];
    }],
    [24, "Track a Frenkel defect", "An ion moves off a normal site and into an interstitial site, remaining in the sample.", variant => {
      const n = 2 + variant % 4;
      return [
        `A model crystal has ${n} cations that each move to an empty interstitial site.`,
        [`Count the normal sites that become vacant.`, n, `An interstitial occupant left a regular site behind.`, `Every moved ion leaves one site. Answer ${Number((n).toPrecision(6))}.`],
        [`Count the net ions lost from the sample.`, 0, `Ask whether any ion crossed the sample boundary.`, `They moved within the crystal, so its ion count stays the same. Answer ${Number((0).toPrecision(6))}.`]
      ];
    }],
  ]
};
