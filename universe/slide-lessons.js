// Original exercises adapted from visually checked pages. Page numbers count from 1.
window.KgSlideLessons = {
  'p-circular-motion': {
    source:'Class 11 · Circular motion · p. 5', title:'From turns to radians',
    idea:'A radian compares the distance along a circle with its radius. The circumference is 2π times the radius, so one full turn sweeps 2π radians.',
    steps:[
      ['One turn is 360°. How many degrees are in half a turn?',180,'Halve 360.','360 ÷ 2 = 180°, which is π radians.'],
      ['30° is what fraction of 180°? Enter the denominator in 1/n.',6,'How many 30° wedges fit?','180 ÷ 30 = 6. So 30° is π/6 radians.'],
      ['A wheel turns through 12π radians in one direction. How many turns?',6,'Count packets of 2π.','12π ÷ 2π = 6 turns.'],
      ['A wheel turns through 540° in one direction. How many radians, as a multiple of π? Enter just the multiplier.',3,'Each 180° contributes one π.','540 ÷ 180 = 3, giving 3π radians.']
    ]
  },
  'm-sets-relations-functions': {
    source:'Class 11 · Sets, Numbers and Intervals 05 · pp. 5, 8',title:'Count pairs, then subsets',
    idea:'An ordered pair has two slots. In A × B the first comes from A and the second from B. Try A = {red, blue} and B = {1, 2, 3}.',
    steps:[
      ['If the first slot is red, how many choices remain for the second?',3,'Look only at B.','Red can pair with 1, 2 or 3.'],
      ['How many pairs are there with either colour?',6,'Both colours have the same three choices.','2 × 3 = 6 different pairs.'],
      ['A subset can include or leave out each pair. How many subsets of these six pairs exist?',64,'Start at 1 and double six times.','2⁶ = 64, including the empty subset.'],
      ['New sets have 2 and 4 elements. How many subsets does their Cartesian product have?',256,'Count the pairs before raising 2 to a power.','There are 8 pairs. Two choices per pair gives 2⁸ = 256.']
    ]
  },
  'c-periodic-table-periodicity': {
    source:'Class 11 · Periodic Table 05 · p. 5',title:'Track the sign of electron gain',
    idea:'Imagine following a gaseous atom as it accepts one electron. Energy leaving the system gives a negative enthalpy change. Here electron affinity means the energy released.',
    steps:[
      ['An initially neutral atom accepts one electron. What is the signed charge in units of e?',-1,'An electron carries one negative charge.','0 − 1 = −1. The particle is now an anion.'],
      ['The process releases 80 kJ per mole. Enter its signed electron gain enthalpy in kJ/mol.',-80,'The system lost energy.','The enthalpy change is −80 kJ/mol.'],
      ['Using the release convention, what is the electron affinity in kJ/mol?',80,'Reverse the sign of the enthalpy change.','−(−80) = 80 kJ/mol.'],
      ['A different species absorbs 35 kJ/mol on electron gain. Find its electron affinity in the same convention.',-35,'Absorption gives positive enthalpy change.','ΔH = +35, so the release value is −35 kJ/mol.']
    ]
  },
  'c-isomerism': {
    source:'Class 11 · Structural Isomerism 02 · p. 10',title:'Find the α-hydrogens',
    idea:'First find C=O, the carbonyl. Carbons directly bonded to its carbon are called α-carbons. A hydrogen on one of them can move in ordinary keto–enol tautomerism.',
    steps:[
      ['In CH₃–CHO how many carbons sit directly beside the carbonyl carbon?',1,'The final CHO contains the carbonyl itself.','Only the carbon of CH₃ is adjacent.'],
      ['How many α-hydrogens does CH₃–CHO have?',3,'Count only H atoms on the adjacent carbon.','The three H atoms on CH₃ count. The aldehyde H does not.'],
      ['Count the α-hydrogens in CH₃–CO–CH₃.',6,'There are methyl groups on both sides.','3 + 3 = 6.'],
      ['Now count them in (CH₃)₃C–CHO.',0,'Inspect only the C immediately left of CHO.','That carbon has four carbon neighbours and no H. The methyl groups are one carbon too far away.']
    ]
  },
  'p-electrostatics': {
    source:'Class 12 · Electrostatics 01 · p. 5',title:'Follow the electrons',
    idea:'Charge is a signed count in units of e. Each proton contributes +1 and each electron −1. Moving electrons between two objects leaves their combined charge unchanged.',
    steps:[
      ['A has 8 protons and 8 electrons. What is its charge in units of e?',0,'Subtract the electron count.','8 − 8 = 0.'],
      ['A gives 2 electrons to neutral B. What is A’s new signed charge in units of e?',2,'A now has only 6 electrons.','8 − 6 = +2.'],
      ['What is B’s new charge in units of e?',-2,'B gained two negative charges.','0 − 2 = −2. The two charges sum to zero.'],
      ['A new pair starts with total charge +3e. After a transfer one object has −2e. What is the other charge in units of e?',5,'Which number plus −2 gives 3?','3 − (−2) = +5.']
    ]
  },
  'm-differential-equations': {
    source:'Class 12 · Differential Equations 06 · p. 5', title:'Replace y with vx',
    idea:'When the slope depends only on y/x, call that ratio v. Then y = vx for x ≠ 0. Both x and v can change, so differentiating the product gives dy/dx = v + x dv/dx.',
    steps:[
      ['At x = 3 and y = 6, find v.',2,'Divide y by x.','6 ÷ 3 = 2.'],
      ['At that point dv/dx = 4 in a practice example. Find dy/dx.',14,'Use both terms of the product rule.','2 + 3 × 4 = 14.'],
      ['For the equation dy/dx = (y² − x²)/(2xy), substitute y = vx. What power of x cancels from top and bottom?',2,'Expand (vx)² and 2x(vx).','Both terms contain x². With x and y nonzero the slope becomes (v² − 1)/(2v).'],
      ['On that equation at x = 2 and v = 1, find dv/dx.',-0.5,'The equation gives slope zero. Solve 0 = 1 + 2 dv/dx.','2 dv/dx = −1. Therefore dv/dx = −0.5.']
    ]
  },
  'c-coordination-compounds': {
    source:'Class 12 · Coordination Compounds 09 · p. 5',title:'Back donation in metal carbonyls',
    idea:'CO gives an electron pair to a metal. The metal can also send electron density back into a CO antibonding orbital. That second interaction strengthens M–C while weakening C–O.',
    steps:[
      ['Which partner supplies the electrons in back donation?', 'Metal','Follow the return direction.','The metal supplies electrons to the ligand.',['CO','Metal']],
      ['In an otherwise comparable series, which metal centre usually back-donates more?', 'More electron-rich','Which has more electron density available?','More metal electron density generally favours back donation.',['More electron-rich','Less electron-rich']],
      ['With more back donation, what happens to the M–C bond length?', 'Shortens','Its bond order increases.','Greater M–C bond strength generally brings the atoms closer.',['Lengthens','Shortens']],
      ['Which bond weakens as metal-to-CO back donation increases?', 'C–O','The receiving orbital is antibonding inside CO.','Populating that orbital weakens C–O even as M–C strengthens.',['C–O','M–C']]
    ]
  },
  'c-biomolecules': {
    source:'Class 12 · Biomolecules 04 · p. 30',title:'Hormones as chemical messages',
    idea:'A hormone carries a signal from one group of cells to another. A target cell responds because it has a matching receptor. Different molecules can carry messages.',
    steps:[
      ['Which system secretes hormones directly into the blood?', 'Endocrine','These glands release their messages without ducts.','Endocrine glands release hormones into circulation.',['Endocrine','Exocrine']],
      ['What lets a cell recognise a particular hormone?', 'Matching receptor','Think of a lock that fits a particular key.','The receptor binds the signal and starts a response.',['Cell size','Matching receptor']],
      ['Insulin consists of chains of amino acids. Which class fits it?', 'Peptide','Amino acids join by peptide bonds.','Insulin is a peptide hormone.',['Steroid','Peptide']],
      ['Two cells encounter the same hormone. Only A has its receptor. Which can recognise the signal directly?', 'A only','Delivery and recognition are separate steps.','Both encounter the molecule, but only A has the matching receptor.',['Both','A only','B only']]
    ]
  }
};
