// OCR Gateway Combined Science A (J250) specification points, from Nadia's confidence map.
export type SpecPoint = { code: string; practical: boolean; text: string };
export type SpecSection = { id: string; title: string; points: SpecPoint[] };
export type SpecSubject = { id: string; name: string; badge: string; sections: SpecSection[] };

export const OCR_GATEWAY_SPEC: SpecSubject[] = [
 {
  "id": "bio",
  "name": "Biology (Topics B1-B6)",
  "badge": "Biology",
  "sections": [
   {
    "id": "bio_b1",
    "title": "Topic B1: Cell level systems",
    "points": [
     {
      "code": "B1.1a",
      "practical": true,
      "text": "Describe how light microscopes and staining can be used to view cells, and calculate magnification. (PAG B1)"
     },
     {
      "code": "B1.1b",
      "practical": false,
      "text": "Explain how the main sub-cellular structures of eukaryotic (plant & animal) and prokaryotic cells are related to their functions (nucleus, mitochondria, chloroplasts, ribosomes, cell membrane, plasmids)."
     },
     {
      "code": "B1.1c",
      "practical": false,
      "text": "Explain how electron microscopy has increased our understanding of sub-cellular structures through higher magnification and resolution."
     },
     {
      "code": "B1.2a-b",
      "practical": false,
      "text": "Describe DNA as a polymer made up of two strands forming a double helix."
     },
     {
      "code": "B1.2c",
      "practical": true,
      "text": "Describe experiments that can be used to investigate enzymatic reactions. (PAG B3)"
     },
     {
      "code": "B1.2d",
      "practical": false,
      "text": "Explain the mechanism of enzyme action including the active site, enzyme specificity (lock and key), and factors affecting rate (pH, temperature, substrate concentration)."
     },
     {
      "code": "B1.3a-c",
      "practical": true,
      "text": "Describe cellular respiration as an exothermic reaction that continuously supplies ATP in cells; compare aerobic and anaerobic respiration in plants, fungi, and animals. (PAG B3)"
     },
     {
      "code": "B1.3d-f",
      "practical": true,
      "text": "Explain the importance of sugars, amino acids, fatty acids and glycerol in the synthesis and breakdown of carbohydrates, proteins and lipids. (PAG B2)"
     },
     {
      "code": "B1.4a-d",
      "practical": true,
      "text": "Describe photosynthetic organisms as biomass producers; explain photosynthesis as an endothermic reaction and describe experiments to investigate it. (PAG B4)"
     },
     {
      "code": "B1.4e-f",
      "practical": false,
      "text": "Explain the effect and interactions of temperature, light intensity, and carbon dioxide concentration on limiting the rate of photosynthesis (including the inverse square law)."
     }
    ]
   },
   {
    "id": "bio_b2",
    "title": "Topic B2: Scaling up",
    "points": [
     {
      "code": "B2.1a",
      "practical": true,
      "text": "Explain how substances are transported into and out of cells through diffusion, osmosis (water potential), and active transport. (PAG B4, PAG B5)"
     },
     {
      "code": "B2.1b",
      "practical": false,
      "text": "Describe the process of mitosis in growth, including the cell cycle (growth, DNA replication, chromosome movement)."
     },
     {
      "code": "B2.1c-f",
      "practical": false,
      "text": "Explain cell differentiation and describe the roles of embryonic and adult stem cells in animals, and meristems in plants."
     },
     {
      "code": "B2.2a-b",
      "practical": false,
      "text": "Explain the need for exchange surfaces and transport systems in multicellular organisms in terms of surface area to volume ratio."
     },
     {
      "code": "B2.2c-e",
      "practical": false,
      "text": "Describe the human double circulatory system; explain how the heart structure, blood vessels (arteries, veins, capillaries), red blood cells, and plasma are adapted for their functions."
     },
     {
      "code": "B2.2f-h",
      "practical": true,
      "text": "Explain uptake of water and mineral ions by root hair cells; describe transpiration and translocation; explain adaptations of xylem and phloem. (PAG B1, PAG B4)"
     },
     {
      "code": "B2.2i-j",
      "practical": true,
      "text": "Explain factors affecting the rate of water uptake by plants (light, air movement, temperature) and describe how a potometer is used to measure transpiration. (PAG B4)"
     }
    ]
   },
   {
    "id": "bio_b3",
    "title": "Topic B3: Organism level systems",
    "points": [
     {
      "code": "B3.1a-b",
      "practical": true,
      "text": "Describe the structure of the nervous system (CNS, sensory, motor, and relay neurones, synapses, effectors) and coordinated responses. (PAG B5)"
     },
     {
      "code": "B3.1c",
      "practical": false,
      "text": "Explain how the structure and functioning of a simple reflex arc is related to its rapid, protective function."
     },
     {
      "code": "B3.2a-b",
      "practical": false,
      "text": "Describe principles of hormonal coordination by the human endocrine system and explain the roles of thyroxine (negative feedback) and adrenaline."
     },
     {
      "code": "B3.2c-d",
      "practical": false,
      "text": "Describe the role of hormones in human reproduction (testosterone, oestrogen) and explain the interactions of FSH, LH, oestrogen, and progesterone in the menstrual cycle."
     },
     {
      "code": "B3.2e-f",
      "practical": false,
      "text": "Evaluate hormonal and non-hormonal contraception methods and explain the use of hormones in modern fertility treatments."
     },
     {
      "code": "B3.3a-d",
      "practical": true,
      "text": "Explain the importance of homeostasis and how insulin and glucagon interact to control blood sugar levels; compare type 1 and type 2 diabetes. (PAG B5)"
     }
    ]
   },
   {
    "id": "bio_b4",
    "title": "Topic B4: Community level systems",
    "points": [
     {
      "code": "B4.1a-c",
      "practical": false,
      "text": "Recall material cycles through ecosystems (carbon and water cycles); explain the role of microorganisms in decomposition and nutrient cycling."
     },
     {
      "code": "B4.1d-e",
      "practical": true,
      "text": "Describe ecological levels of organisation and explain how abiotic and biotic factors affect the abundance and distribution of organisms. (PAG B2)"
     },
     {
      "code": "B4.1f",
      "practical": false,
      "text": "Describe the importance of interdependence and competition in communities (predation, mutualism, parasitism)."
     }
    ]
   },
   {
    "id": "bio_b5",
    "title": "Topic B5: Genes, inheritance and selection",
    "points": [
     {
      "code": "B5.1a-c",
      "practical": false,
      "text": "Define gamete, chromosome, gene, allele, dominant, recessive, homozygous, heterozygous, genotype, phenotype, genome, and environmental influences on phenotype."
     },
     {
      "code": "B5.1d-f",
      "practical": false,
      "text": "Recall that variants arise from mutations; explain haploid vs diploid cells and the role of meiosis in producing genetically different gametes."
     },
     {
      "code": "B5.1g-j",
      "practical": false,
      "text": "Explain single gene inheritance using Punnett squares; predict probabilities; describe sex determination (XX vs XY); recognise polygenic inheritance."
     },
     {
      "code": "B5.2a-d",
      "practical": false,
      "text": "State that genetic variation exists in populations; describe evolution by natural selection and how it leads to new species."
     },
     {
      "code": "B5.2e",
      "practical": false,
      "text": "Describe the evidence for evolution, including fossils and the development of antibiotic resistance in bacterial populations."
     }
    ]
   },
   {
    "id": "bio_b6",
    "title": "Topic B6: Global challenges (Biology)",
    "points": [
     {
      "code": "B6.1a",
      "practical": true,
      "text": "Explain how to carry out field investigations into the distribution and abundance of organisms using quadrats, transects, and capture-recapture. (PAG B2)"
     },
     {
      "code": "B6.1b-c",
      "practical": false,
      "text": "Describe positive and negative human interactions in ecosystems (conservation, pollution, land use) and evaluate maintaining global biodiversity."
     },
     {
      "code": "B6.2a-d",
      "practical": false,
      "text": "Explain the impact of selective breeding in agriculture; describe genetic engineering (restriction enzymes, ligase, plasmids) and its benefits/risks."
     },
     {
      "code": "B6.3a-e",
      "practical": false,
      "text": "Describe health vs disease; distinguish communicable and non-communicable diseases; explain how pathogens spread and methods to prevent spread."
     },
     {
      "code": "B6.3g-i",
      "practical": false,
      "text": "Explain how white blood cells, platelets, non-specific body defences, and the immune system defend against pathogens."
     },
     {
      "code": "B6.3j-k",
      "practical": true,
      "text": "Explain the use of vaccines and medicines (antibiotics, antivirals); describe preclinical and clinical drug development. (PAG B1)"
     },
     {
      "code": "B6.3l-n",
      "practical": false,
      "text": "Recall risk factors for non-communicable diseases (cardiovascular disease, cancer, diabetes) and analyse lifestyle factors (diet, smoking, alcohol, exercise)."
     },
     {
      "code": "B6.3o-r",
      "practical": false,
      "text": "Describe cancer as uncontrolled cell division; evaluate the use of stem cells and our increasing understanding of the human genome in medicine."
     }
    ]
   }
  ]
 },
 {
  "id": "chem",
  "name": "Chemistry (Topics C1-C6)",
  "badge": "Chemistry",
  "sections": [
   {
    "id": "chem_c1",
    "title": "Topic C1: Particles",
    "points": [
     {
      "code": "C1.1a-c",
      "practical": false,
      "text": "Describe the particle model in terms of states of matter, physical vs chemical changes, and the limitations of particle spheres."
     },
     {
      "code": "C1.2a-c",
      "practical": false,
      "text": "Describe how the atomic model developed (Dalton, Thomson, Rutherford, Bohr) and recall the typical radius of atoms and small molecules (~10⁻¹⁰ m)."
     },
     {
      "code": "C1.2d-e",
      "practical": false,
      "text": "Recall relative charges and masses of subatomic particles; calculate numbers of protons, neutrons, and electrons in atoms and ions."
     }
    ]
   },
   {
    "id": "chem_c2",
    "title": "Topic C2: Elements, compounds and mixtures",
    "points": [
     {
      "code": "C2.1a-b",
      "practical": false,
      "text": "Distinguish between everyday and scientific definitions of purity; use melting and boiling points to distinguish pure from impure substances."
     },
     {
      "code": "C2.1c-d",
      "practical": false,
      "text": "Calculate relative formula masses (Mr) and deduce empirical formulae from experimental data or diagrams."
     },
     {
      "code": "C2.1e-g",
      "practical": true,
      "text": "Explain formulations; describe separation techniques: filtration, crystallisation, simple distillation, fractional distillation, and paper chromatography. (PAG C2, PAG C3, PAG C4)"
     },
     {
      "code": "C2.1h-k",
      "practical": true,
      "text": "Explain mobile and stationary phases in chromatography, calculate Rf values, and suggest purification methods. (PAG C2)"
     },
     {
      "code": "C2.2a-c",
      "practical": false,
      "text": "Compare metals and non-metals; explain how electron configuration relates to position in the Periodic Table and Mendeleev's arrangement."
     },
     {
      "code": "C2.2d-f",
      "practical": false,
      "text": "Describe ionic, simple molecular, giant covalent, polymer, and metallic bonding; draw dot-and-cross diagrams for simple covalent and binary ionic substances."
     },
     {
      "code": "C2.2g-i",
      "practical": false,
      "text": "Evaluate limitations of bonding representations and explain how elemental reactivity relates to atomic electron arrangements."
     },
     {
      "code": "C2.3a-c",
      "practical": false,
      "text": "Recall that carbon forms four covalent bonds; explain structures and properties of diamond, graphite, graphene, and fullerenes."
     },
     {
      "code": "C2.3d-f",
      "practical": false,
      "text": "Relate bulk properties of materials (melting points, conductivity, hardness) to intermolecular forces and chemical bonding types."
     }
    ]
   },
   {
    "id": "chem_c3",
    "title": "Topic C3: Chemical reactions",
    "points": [
     {
      "code": "C3.1a-e",
      "practical": false,
      "text": "Write balanced chemical equations, state symbols, and ionic equations using conservation of mass; deduce compound formulae from ions."
     },
     {
      "code": "C3.1g",
      "practical": false,
      "text": "Describe chemical tests to identify selected gases: oxygen (glowing splint), hydrogen (squeaky pop), carbon dioxide (limewater), and chlorine (bleaches litmus)."
     },
     {
      "code": "C3.1h-k",
      "practical": false,
      "text": "Recall the mole and Avogadro constant; calculate moles from mass (n = m/Mr), solution concentrations, and apply the law of conservation of mass."
     },
     {
      "code": "C3.1l-n",
      "practical": false,
      "text": "Explain apparent mass changes in open systems; deduce stoichiometry and calculate reacting masses using balanced equations and limiting reactants."
     },
     {
      "code": "C3.2a-d",
      "practical": true,
      "text": "Distinguish exothermic and endothermic reactions; draw reaction profiles with activation energy; calculate energy changes from bond energies. (PAG C5)"
     },
     {
      "code": "C3.3a-c",
      "practical": false,
      "text": "Explain oxidation and reduction in terms of oxygen transfer and electron transfer (OIL RIG); recall that acids produce H⁺ and alkalis produce OH⁻."
     },
     {
      "code": "C3.3d-f",
      "practical": true,
      "text": "Describe neutralisation (H⁺ + OH⁻ → H₂O); describe reactions of acids with metals, bases, and carbonates to produce salts. (PAG C4)"
     },
     {
      "code": "C3.3g-k",
      "practical": false,
      "text": "Distinguish dilute vs concentrated and weak vs strong acids; explain pH scale, logarithmic H⁺ changes, and pH measurement techniques."
     },
     {
      "code": "C3.4a-e",
      "practical": true,
      "text": "Recall rules of electrolysis; predict products at anode and cathode for molten ionic compounds and aqueous solutions (e.g. NaCl, CuSO₄); write electrode half-equations. (PAG C1)"
     }
    ]
   },
   {
    "id": "chem_c4",
    "title": "Topic C4: Predicting and identifying reactions and products",
    "points": [
     {
      "code": "C4.1a-c",
      "practical": false,
      "text": "Recall properties and trends in Group 1 (alkali metals), Group 7 (halogens), and Group 0 (noble gases); explain trends using electron arrangements."
     },
     {
      "code": "C4.1d-e",
      "practical": true,
      "text": "Explain metal reactivity with water and dilute acids based on positive ion formation; deduce reactivity order from displacement experiments. (PAG C4, PAG C5)"
     }
    ]
   },
   {
    "id": "chem_c5",
    "title": "Topic C5: Monitoring and controlling chemical reactions",
    "points": [
     {
      "code": "C5.1a-b",
      "practical": true,
      "text": "Suggest methods to determine reaction rates (gas collection, mass loss, precipitation); interpret rate curves and tangents. (PAG C5)"
     },
     {
      "code": "C5.1c-e",
      "practical": true,
      "text": "Explain effects of temperature, concentration, pressure, and surface area on collision frequency and energy. (PAG C5)"
     },
     {
      "code": "C5.1f-i",
      "practical": true,
      "text": "Describe catalysts; explain catalytic action as providing alternative pathways with lower activation energy; recall enzymes as biological catalysts. (PAG C5)"
     },
     {
      "code": "C5.2a-c",
      "practical": false,
      "text": "Recall reversible reactions and dynamic equilibrium in closed systems; predict shifts using Le Chatelier's principle (temperature, concentration, pressure)."
     }
    ]
   },
   {
    "id": "chem_c6",
    "title": "Topic C6: Global challenges (Chemistry)",
    "points": [
     {
      "code": "C6.1a-c",
      "practical": true,
      "text": "Explain metal extraction principles using carbon reduction (reactivity series) and electrolysis; evaluate biological extraction (phytoextraction, bioleaching). (PAG C1)"
     },
     {
      "code": "C6.1d-g",
      "practical": false,
      "text": "Describe Life Cycle Assessments (raw materials, manufacturing, use, disposal); evaluate benefits and viability of recycling."
     },
     {
      "code": "C6.1h-m",
      "practical": true,
      "text": "Describe fractional distillation of crude oil into alkane fractions; explain cracking of long-chain hydrocarbons into useful shorter alkanes and alkenes. (PAG C2)"
     },
     {
      "code": "C6.2a-c",
      "practical": false,
      "text": "Interpret evidence for the evolution of the Earth's atmosphere (early volcanic release, development of oxygen); describe the greenhouse effect."
     },
     {
      "code": "C6.2d-f",
      "practical": false,
      "text": "Evaluate evidence for human-induced climate change; describe atmospheric pollutants (CO, SO₂, NOx, particulates) and their consequences (acid rain, health)."
     },
     {
      "code": "C6.2g",
      "practical": false,
      "text": "Describe principal methods of producing potable water (sedimentation, filtration, chlorination, and desalination of sea water)."
     }
    ]
   }
  ]
 },
 {
  "id": "phys",
  "name": "Physics (Topics P1-P6)",
  "badge": "Physics",
  "sections": [
   {
    "id": "phys_p1",
    "title": "Topic P1: Matter",
    "points": [
     {
      "code": "P1.1a-c",
      "practical": false,
      "text": "Describe the historic evolution of atomic models (Thomson, Rutherford, Bohr); recall that atomic mass is concentrated in the small positive nucleus."
     },
     {
      "code": "P1.1d-f",
      "practical": true,
      "text": "Define density (ρ = m/V); explain density differences between states of matter; calculate density for regular and irregular objects using displacement. (PAG P1)"
     },
     {
      "code": "P1.2a-c",
      "practical": true,
      "text": "Describe mass conservation during state changes; distinguish physical from chemical changes; explain internal energy changes during heating. (PAG P1, PAG P5)"
     },
     {
      "code": "P1.2d-f",
      "practical": true,
      "text": "Define specific heat capacity (ΔE = mcΔθ) and specific latent heat of fusion/vaporisation (E = ml); perform energy calculations. (PAG P5)"
     },
     {
      "code": "P1.2g-h",
      "practical": true,
      "text": "Explain gas pressure in terms of random particle motion and collisions; describe the qualitative link between gas temperature and pressure at constant volume. (PAG P1)"
     }
    ]
   },
   {
    "id": "phys_p2",
    "title": "Topic P2: Forces",
    "points": [
     {
      "code": "P2.1a-c",
      "practical": true,
      "text": "Describe methods to measure distance and time to determine speed; use standard units and conversions. (PAG P3)"
     },
     {
      "code": "P2.1d-f",
      "practical": true,
      "text": "Explain vector vs scalar quantities (displacement/distance, velocity/speed); interpret distance-time and velocity-time graphs (gradient = acceleration, area = distance). (PAG P3)"
     },
     {
      "code": "P2.1g-h",
      "practical": true,
      "text": "Apply kinematic formulas: v = s/t, a = (v - u)/t, and v² - u² = 2as for uniform acceleration. (PAG P3)"
     },
     {
      "code": "P2.2a-c",
      "practical": true,
      "text": "Recall contact and non-contact interactions; represent forces as vectors using free body diagrams. (PAG P3)"
     },
     {
      "code": "P2.2d-h",
      "practical": false,
      "text": "Apply Newton's First Law (balanced forces, resultant force = 0); describe terminal velocity of falling objects with air resistance."
     },
     {
      "code": "P2.2i-j",
      "practical": true,
      "text": "Apply Newton's Second Law: F = ma; define inertial mass as force divided by acceleration. (PAG P2)"
     },
     {
      "code": "P2.2k-m",
      "practical": true,
      "text": "Define momentum (p = mv) and conservation in collisions; calculate work done (W = Fs) and power (P = W/t). (PAG P3, PAG P5)"
     },
     {
      "code": "P2.2o-p",
      "practical": false,
      "text": "Apply Newton's Third Law (equal and opposite forces); explain why circular motion with constant speed involves changing velocity."
     },
     {
      "code": "P2.3a-c",
      "practical": true,
      "text": "Explain that stretching, bending, or compressing requires multiple forces; distinguish elastic from plastic deformation; describe Hooke's law. (PAG P2)"
     },
     {
      "code": "P2.3d-f",
      "practical": true,
      "text": "Calculate spring constant (F = kx) and elastic potential energy stored in a stretched spring (E = ½kx²). (PAG P2)"
     },
     {
      "code": "P2.3g-i",
      "practical": false,
      "text": "Describe gravitational fields; calculate weight using W = mg (where g = 10 N/kg on Earth); recall free-fall acceleration."
     }
    ]
   },
   {
    "id": "phys_p3",
    "title": "Topic P3: Electricity and magnetism",
    "points": [
     {
      "code": "P3.1a-c",
      "practical": false,
      "text": "Describe positive and negative electric charge; explain static electricity and electron transfer between insulating materials."
     },
     {
      "code": "P3.1d-f",
      "practical": false,
      "text": "Recall that electric current is rate of flow of charge (electrons); apply charge equation Q = It in closed loops."
     },
     {
      "code": "P3.2a-c",
      "practical": true,
      "text": "Describe differences between series and parallel circuits; use standard circuit symbols; recall that current depends on resistance and potential difference. (PAG P6)"
     },
     {
      "code": "P3.2d-h",
      "practical": true,
      "text": "Apply Ohm's law (V = IR); investigate I-V characteristics for ohmic resistors, filament lamps, diodes, LDRs, and thermistors. (PAG P6)"
     },
     {
      "code": "P3.2i-j",
      "practical": true,
      "text": "Explain resistance combinations (series adds, parallel reduces); calculate currents, voltages, and resistances in d.c. circuits. (PAG P6)"
     },
     {
      "code": "P3.2l-m",
      "practical": false,
      "text": "Apply power equations: P = VI, P = I²R, and energy transfer equations: E = Pt, E = QV."
     },
     {
      "code": "P3.3a-d",
      "practical": true,
      "text": "Describe attraction and repulsion of magnets; distinguish permanent vs induced magnets; plot magnetic fields and explain Earth's magnetic core. (PAG P6)"
     },
     {
      "code": "P3.3e-g",
      "practical": true,
      "text": "Describe magnetic fields around current-carrying wires and solenoids; explain how field strength depends on current and coils. (PAG P6)"
     },
     {
      "code": "P3.3h-k",
      "practical": true,
      "text": "Explain the motor effect; apply Fleming's left-hand rule; apply F = BIl to calculate force on a current-carrying conductor. (PAG P6)"
     }
    ]
   },
   {
    "id": "phys_p4",
    "title": "Topic P4: Waves and radioactivity",
    "points": [
     {
      "code": "P4.1a-d",
      "practical": true,
      "text": "Describe wave motion using amplitude, wavelength (λ), frequency (f), and period (T); apply the wave equation v = fλ. (PAG P4)"
     },
     {
      "code": "P4.1e-g",
      "practical": true,
      "text": "Distinguish transverse from longitudinal waves; show that waves transfer energy and information without transferring matter. (PAG P4)"
     },
     {
      "code": "P4.2a-c",
      "practical": true,
      "text": "Recall that all electromagnetic waves are transverse and travel at the same speed in free space; apply frequency-wavelength relationships. (PAG P4)"
     },
     {
      "code": "P4.2d-g",
      "practical": true,
      "text": "Describe the EM spectrum from radio to gamma; give practical uses of radio, microwave, infrared, visible, UV, X-ray, and gamma rays. (PAG P4)"
     },
     {
      "code": "P4.2h-k",
      "practical": false,
      "text": "Describe hazards of UV, X-rays, and gamma rays; explain refraction and differences in wave velocities across different media."
     },
     {
      "code": "P4.3a-e",
      "practical": true,
      "text": "Recall nuclear structure and isotope notation; describe emission of alpha, beta, gamma, and neutron radiation; link emission to changes in mass/charge. (PAG P4)"
     },
     {
      "code": "P4.3f-g",
      "practical": false,
      "text": "Write balanced nuclear decay equations for alpha, beta, and gamma emissions in terms of mass number and atomic number."
     },
     {
      "code": "P4.3h-i",
      "practical": false,
      "text": "Explain electron energy levels, excitation by radiation absorption, and ionisation by loss of outer electrons."
     },
     {
      "code": "P4.3j-k",
      "practical": true,
      "text": "Explain the concept of half-life and random decay; calculate net decline ratios from half-life decay curves. (PAG P4)"
     },
     {
      "code": "P4.3l-m",
      "practical": true,
      "text": "Recall penetrating powers and ionising abilities of alpha, beta, and gamma; distinguish irradiation from contamination and compare hazards. (PAG P4)"
     }
    ]
   },
   {
    "id": "phys_p5",
    "title": "Topic P5: Energy",
    "points": [
     {
      "code": "P5.1a-c",
      "practical": true,
      "text": "Describe the law of conservation of energy in closed systems; describe energy stores (kinetic, GPE, chemical, thermal, elastic) and transfers. (PAG P5)"
     },
     {
      "code": "P5.1d-e",
      "practical": true,
      "text": "Calculate kinetic energy (KE = ½mv²) and gravitational potential energy (GPE = mgh); calculate energy redistributed in systems. (PAG P5)"
     },
     {
      "code": "P5.2a-c",
      "practical": true,
      "text": "Describe energy dissipation and wasted energy; link power ratings of domestic electrical appliances to energy transfers over time. (PAG P5)"
     },
     {
      "code": "P5.2d-f",
      "practical": true,
      "text": "Calculate efficiency = (useful output energy / total input energy); explain ways of reducing unwanted energy transfer (lubrication, insulation). (PAG P5)"
     },
     {
      "code": "P5.2g",
      "practical": true,
      "text": "Describe how the rate of cooling is affected by the thickness and thermal conductivity of walls. (PAG P5)"
     }
    ]
   },
   {
    "id": "phys_p6",
    "title": "Topic P6: Global challenges (Physics)",
    "points": [
     {
      "code": "P6.1a-c",
      "practical": false,
      "text": "Recall typical everyday speeds (walking, running, cycling, wind, sound) and estimate everyday accelerations."
     },
     {
      "code": "P6.1d-f",
      "practical": true,
      "text": "Explain human reaction time measurement (ruler drop); explain factors affecting vehicle thinking, braking, and stopping distance; explain dangers of large decelerations. (PAG P3)"
     },
     {
      "code": "P6.2a-b",
      "practical": false,
      "text": "Describe renewable (wind, solar, hydro, tidal, biofuel) and non-renewable (fossil fuels, nuclear) energy sources; evaluate environmental impacts and trends."
     },
     {
      "code": "P6.2c-e",
      "practical": false,
      "text": "Recall the National Grid; explain why step-up and step-down transformers make electrical power transmission at high voltages efficient."
     },
     {
      "code": "P6.2f-g",
      "practical": true,
      "text": "Recall UK mains electricity supply (230 V a.c., 50 Hz); explain differences between direct (d.c.) and alternating (a.c.) voltages. (PAG P6)"
     },
     {
      "code": "P6.2h-i",
      "practical": false,
      "text": "Recall wire functions in domestic 3-core cables (live, neutral, earth); explain electrical safety hazards (open switches, live-to-earth faults, double insulation)."
     }
    ]
   }
  ]
 }
];
