/** KS3 confidence tracker: one point per bite-sized lesson, grouped by year and topic. Each point links to its lesson by slug. */
export type Ks3Point = { code: string; number: string; title: string; slug: string; objectives: string[] };
export type Ks3Year = { year: string; topics: { title: string; points: Ks3Point[] }[] };
export const KS3_SPEC: Ks3Year[] = [
 {
  "year": "Year 7",
  "topics": [
   {
    "title": "Cells & Organisation",
    "points": [
     {
      "code": "KS3-light-microscope-parts",
      "number": "1.1",
      "title": "The Light Microscope & Its Parts",
      "slug": "light-microscope-parts",
      "objectives": [
       "Identify the main optical and mechanical parts of a light microscope.",
       "Describe the function of the diaphragm, stage, and focus controls.",
       "Explain why we always begin observing on the lowest power lens."
      ]
     },
     {
      "code": "KS3-preparing-microscope-slide-focusing-safely",
      "number": "1.2",
      "title": "Preparing a Microscope Slide & Focusing Safely",
      "slug": "preparing-microscope-slide-focusing-safely",
      "objectives": [
       "Describe how to prepare an onion cell slide using an iodine stain",
       "Explain why coverslips must be lowered gently at an angle",
       "Outline the step-by-step method to focus a specimen safely without cracking the slide",
       "Identify air bubbles under a lens and explain how to avoid them"
      ]
     },
     {
      "code": "KS3-calculating-magnification-converting-units",
      "number": "1.3",
      "title": "Calculating Magnification & Converting Units",
      "slug": "calculating-magnification-converting-units",
      "objectives": [
       "State the magnification formula relating Image size, Actual size, and Magnification (the I-A-M triangle).",
       "Convert measurement units between millimetres (mm) and micrometres (µm).",
       "Calculate the actual size of a cell or the magnification of an image step-by-step."
      ]
     },
     {
      "code": "KS3-animal-cells",
      "number": "2.1",
      "title": "Animal Cells",
      "slug": "animal-cells",
      "objectives": [
       "Name the parts of an animal cell.",
       "Describe the job of the nucleus, cell membrane, cytoplasm and mitochondria."
      ]
     },
     {
      "code": "KS3-plant-cells",
      "number": "2.2",
      "title": "Plant Cells",
      "slug": "plant-cells",
      "objectives": [
       "Name the parts of a plant cell.",
       "Describe the job of the cell wall, vacuole and chloroplasts."
      ]
     },
     {
      "code": "KS3-comparing-plant-and-animal-cells",
      "number": "2.3",
      "title": "Comparing Plant & Animal Cells",
      "slug": "comparing-plant-and-animal-cells",
      "objectives": [
       "Identify which parts are found in both plant and animal cells.",
       "Explain why only plant cells have chloroplasts and a cell wall."
      ]
     },
     {
      "code": "KS3-specialised-cells",
      "number": "2.4",
      "title": "Specialised Cells",
      "slug": "specialised-cells",
      "objectives": [
       "Describe how sperm, red blood, nerve and root hair cells are adapted to their jobs.",
       "Link the shape of a cell to its function."
      ]
     },
     {
      "code": "KS3-levels-of-organisation",
      "number": "3.1",
      "title": "Levels of Organisation",
      "slug": "levels-of-organisation",
      "objectives": [
       "Put cells, tissues, organs, organ systems and organisms in order.",
       "Give an example of each level in the human body."
      ]
     },
     {
      "code": "KS3-organ-systems-working-together",
      "number": "3.2",
      "title": "Organ Systems Working Together",
      "slug": "organ-systems-working-together",
      "objectives": [
       "Name major human organ systems and their jobs.",
       "Explain how two organ systems work together."
      ]
     },
     {
      "code": "KS3-diffusion",
      "number": "4.1",
      "title": "Diffusion",
      "slug": "diffusion",
      "objectives": [
       "Describe diffusion as particles moving from high to low concentration.",
       "Give examples of substances that diffuse into and out of cells."
      ]
     },
     {
      "code": "KS3-unicellular-organisms",
      "number": "4.2",
      "title": "Unicellular Organisms",
      "slug": "unicellular-organisms",
      "objectives": [
       "Describe how amoeba and euglena carry out life processes in one cell.",
       "Explain how unicellular organisms survive without organ systems."
      ]
     }
    ]
   },
   {
    "title": "The Skeletal & Muscular Systems",
    "points": [
     {
      "code": "KS3-structure-of-the-skeleton",
      "number": "1.1",
      "title": "Structure of the Skeleton",
      "slug": "structure-of-the-skeleton",
      "objectives": [
       "Name the main bones of the human skeleton.",
       "Describe the four jobs of the skeleton."
      ]
     },
     {
      "code": "KS3-bones-and-blood-cells",
      "number": "1.2",
      "title": "Bones & Blood Cells",
      "slug": "bones-and-blood-cells",
      "objectives": [
       "Describe the structure of a bone, including bone marrow.",
       "Explain how bone marrow makes blood cells."
      ]
     },
     {
      "code": "KS3-joints",
      "number": "1.3",
      "title": "Joints",
      "slug": "joints",
      "objectives": [
       "Describe hinge, ball and socket and fixed joints.",
       "Explain how cartilage and ligaments protect a joint."
      ]
     },
     {
      "code": "KS3-antagonistic-muscles",
      "number": "2.1",
      "title": "Antagonistic Muscles",
      "slug": "antagonistic-muscles",
      "objectives": [
       "Explain how muscles work in pairs to move bones.",
       "Describe the biceps and triceps as an antagonistic pair."
      ]
     },
     {
      "code": "KS3-measuring-muscle-force",
      "number": "2.2",
      "title": "Measuring Muscle Force",
      "slug": "measuring-muscle-force",
      "objectives": [
       "Describe how to measure the force a muscle exerts.",
       "Explain how levers in the body increase movement."
      ]
     }
    ]
   },
   {
    "title": "Reproduction in Plants and Humans",
    "points": [
     {
      "code": "KS3-reproductive-systems",
      "number": "1.1",
      "title": "Reproductive Systems",
      "slug": "reproductive-systems",
      "objectives": [
       "Name the parts of the male and female reproductive systems.",
       "Describe the job of each part."
      ]
     },
     {
      "code": "KS3-the-menstrual-cycle",
      "number": "1.2",
      "title": "The Menstrual Cycle",
      "slug": "the-menstrual-cycle",
      "objectives": [
       "Describe the main stages of the menstrual cycle.",
       "Explain when fertilisation is most likely."
      ]
     },
     {
      "code": "KS3-fertilisation-and-gestation",
      "number": "1.3",
      "title": "Fertilisation & Gestation",
      "slug": "fertilisation-and-gestation",
      "objectives": [
       "Describe how fertilisation happens.",
       "Explain how the placenta supports a developing foetus."
      ]
     },
     {
      "code": "KS3-flower-structure",
      "number": "2.1",
      "title": "Flower Structure",
      "slug": "flower-structure",
      "objectives": [
       "Name the reproductive parts of a flower.",
       "Describe the job of the stamen and carpel."
      ]
     },
     {
      "code": "KS3-pollination-and-fertilisation",
      "number": "2.2",
      "title": "Pollination & Fertilisation",
      "slug": "pollination-and-fertilisation",
      "objectives": [
       "Describe insect and wind pollination.",
       "Explain how fertilisation happens in plants."
      ]
     },
     {
      "code": "KS3-seed-dispersal",
      "number": "2.3",
      "title": "Seed Dispersal",
      "slug": "seed-dispersal",
      "objectives": [
       "Describe ways seeds and fruits are dispersed.",
       "Explain why seed dispersal helps plants survive."
      ]
     }
    ]
   },
   {
    "title": "Ecosystems: Relationships & Feeding",
    "points": [
     {
      "code": "KS3-food-chains",
      "number": "1.1",
      "title": "Food Chains",
      "slug": "food-chains",
      "objectives": [
       "Build a food chain using producers and consumers.",
       "Explain what the arrows in a food chain show."
      ]
     },
     {
      "code": "KS3-food-webs",
      "number": "1.2",
      "title": "Food Webs",
      "slug": "food-webs",
      "objectives": [
       "Interpret a food web.",
       "Predict what happens when one population changes."
      ]
     },
     {
      "code": "KS3-toxins-in-food-chains",
      "number": "1.3",
      "title": "Toxins in Food Chains",
      "slug": "toxins-in-food-chains",
      "objectives": [
       "Describe how toxic materials build up in a food chain.",
       "Explain why top predators are most affected."
      ]
     },
     {
      "code": "KS3-organisms-depending-on-each-other",
      "number": "2.1",
      "title": "Organisms Depending on Each Other",
      "slug": "organisms-depending-on-each-other",
      "objectives": [
       "Describe how organisms depend on each other for food and shelter.",
       "Explain why changes to one species affect others."
      ]
     },
     {
      "code": "KS3-insect-pollinators",
      "number": "2.2",
      "title": "Insect Pollinators",
      "slug": "insect-pollinators",
      "objectives": [
       "Explain why insect pollinators matter for food security.",
       "Describe threats facing pollinators."
      ]
     }
    ]
   },
   {
    "title": "The Particulate Nature of Matter",
    "points": [
     {
      "code": "KS3-solids-liquids-and-gases",
      "number": "1.1",
      "title": "Solids, Liquids & Gases",
      "slug": "solids-liquids-and-gases",
      "objectives": [
       "Describe the arrangement and movement of particles in each state.",
       "Use the particle model to explain properties of each state."
      ]
     },
     {
      "code": "KS3-density",
      "number": "1.2",
      "title": "Density",
      "slug": "density",
      "objectives": [
       "Explain density using the particle model.",
       "Compare the density of solids, liquids and gases."
      ]
     },
     {
      "code": "KS3-melting-and-freezing",
      "number": "2.1",
      "title": "Melting & Freezing",
      "slug": "melting-and-freezing",
      "objectives": [
       "Describe melting and freezing using particles.",
       "Explain what a melting point is."
      ]
     },
     {
      "code": "KS3-boiling-evaporation-and-condensation",
      "number": "2.2",
      "title": "Boiling, Evaporation & Condensation",
      "slug": "boiling-evaporation-and-condensation",
      "objectives": [
       "Compare boiling and evaporation.",
       "Describe condensation and sublimation."
      ]
     },
     {
      "code": "KS3-conservation-of-mass-in-changes-of-state",
      "number": "2.3",
      "title": "Conservation of Mass in Changes of State",
      "slug": "conservation-of-mass-in-changes-of-state",
      "objectives": [
       "Explain why mass stays the same when a substance changes state.",
       "Recognise changes of state as physical changes."
      ]
     },
     {
      "code": "KS3-diffusion-in-liquids-and-gases",
      "number": "3.1",
      "title": "Diffusion in Liquids & Gases",
      "slug": "diffusion-in-liquids-and-gases",
      "objectives": [
       "Describe diffusion using the particle model.",
       "Explain why diffusion is faster when it is warmer."
      ]
     },
     {
      "code": "KS3-gas-pressure",
      "number": "3.2",
      "title": "Gas Pressure",
      "slug": "gas-pressure",
      "objectives": [
       "Explain gas pressure as particles colliding with surfaces.",
       "Describe how temperature changes gas pressure."
      ]
     }
    ]
   },
   {
    "title": "Pure & Impure Substances",
    "points": [
     {
      "code": "KS3-pure-substances",
      "number": "1.1",
      "title": "Pure Substances",
      "slug": "pure-substances",
      "objectives": [
       "Define a pure substance in science.",
       "Use melting and boiling points to identify pure substances."
      ]
     },
     {
      "code": "KS3-mixtures",
      "number": "1.2",
      "title": "Mixtures",
      "slug": "mixtures",
      "objectives": [
       "Describe what a mixture is.",
       "Tell apart pure substances and mixtures."
      ]
     },
     {
      "code": "KS3-dissolving",
      "number": "2.1",
      "title": "Dissolving",
      "slug": "dissolving",
      "objectives": [
       "Use the words solute, solvent and solution.",
       "Explain dissolving using the particle model."
      ]
     },
     {
      "code": "KS3-solubility",
      "number": "2.2",
      "title": "Solubility",
      "slug": "solubility",
      "objectives": [
       "Describe what solubility means.",
       "Explain how temperature affects solubility."
      ]
     },
     {
      "code": "KS3-filtration",
      "number": "3.1",
      "title": "Filtration",
      "slug": "filtration",
      "objectives": [
       "Describe how filtration separates an insoluble solid.",
       "Set up a filtration safely."
      ]
     },
     {
      "code": "KS3-evaporation-and-crystallisation",
      "number": "3.2",
      "title": "Evaporation & Crystallisation",
      "slug": "evaporation-and-crystallisation",
      "objectives": [
       "Describe how to get a solid from a solution.",
       "Compare evaporation and crystallisation."
      ]
     },
     {
      "code": "KS3-distillation",
      "number": "3.3",
      "title": "Distillation",
      "slug": "distillation",
      "objectives": [
       "Describe how simple distillation separates a liquid.",
       "Explain the job of the condenser."
      ]
     },
     {
      "code": "KS3-chromatography",
      "number": "3.4",
      "title": "Chromatography",
      "slug": "chromatography",
      "objectives": [
       "Describe how chromatography separates dyes.",
       "Interpret a chromatogram."
      ]
     }
    ]
   },
   {
    "title": "Acids, Alkalis & Neutralisation",
    "points": [
     {
      "code": "KS3-everyday-acids-and-alkalis",
      "number": "1.1",
      "title": "Everyday Acids & Alkalis",
      "slug": "everyday-acids-and-alkalis",
      "objectives": [
       "Name common acids and alkalis in the home and lab.",
       "Describe hazards and safety symbols for acids and alkalis."
      ]
     },
     {
      "code": "KS3-indicators-and-the-ph-scale",
      "number": "1.2",
      "title": "Indicators & the pH Scale",
      "slug": "indicators-and-the-ph-scale",
      "objectives": [
       "Use indicators to test whether a substance is acidic or alkaline.",
       "Read the pH scale from 0 to 14."
      ]
     },
     {
      "code": "KS3-neutralisation-reactions",
      "number": "2.1",
      "title": "Neutralisation Reactions",
      "slug": "neutralisation-reactions",
      "objectives": [
       "Describe what happens when an acid and an alkali react.",
       "Write a word equation for neutralisation."
      ]
     },
     {
      "code": "KS3-neutralisation-in-everyday-life",
      "number": "2.2",
      "title": "Neutralisation in Everyday Life",
      "slug": "neutralisation-in-everyday-life",
      "objectives": [
       "Give everyday uses of neutralisation.",
       "Explain how indigestion remedies work."
      ]
     }
    ]
   },
   {
    "title": "Introduction to Forces & Balanced Motion",
    "points": [
     {
      "code": "KS3-contact-and-non-contact-forces",
      "number": "1.1",
      "title": "Contact & Non-contact Forces",
      "slug": "contact-and-non-contact-forces",
      "objectives": [
       "Sort forces into contact and non-contact.",
       "Represent forces with arrows."
      ]
     },
     {
      "code": "KS3-friction-and-drag",
      "number": "1.2",
      "title": "Friction & Drag",
      "slug": "friction-and-drag",
      "objectives": [
       "Describe friction, air resistance and water resistance.",
       "Explain how friction can be useful or unhelpful."
      ]
     },
     {
      "code": "KS3-mass-and-weight",
      "number": "2.1",
      "title": "Mass & Weight",
      "slug": "mass-and-weight",
      "objectives": [
       "Explain the difference between mass and weight.",
       "Calculate weight using W = m × g."
      ]
     },
     {
      "code": "KS3-gravity-on-other-planets",
      "number": "2.2",
      "title": "Gravity on Other Planets",
      "slug": "gravity-on-other-planets",
      "objectives": [
       "Explain why weight changes on different planets.",
       "Compare gravitational field strengths."
      ]
     },
     {
      "code": "KS3-balanced-and-unbalanced-forces",
      "number": "3.1",
      "title": "Balanced & Unbalanced Forces",
      "slug": "balanced-and-unbalanced-forces",
      "objectives": [
       "Find the resultant force.",
       "Predict motion from balanced and unbalanced forces."
      ]
     }
    ]
   },
   {
    "title": "Describing Motion",
    "points": [
     {
      "code": "KS3-calculating-speed",
      "number": "1.1",
      "title": "Calculating Speed",
      "slug": "calculating-speed",
      "objectives": [
       "Use speed = distance ÷ time.",
       "Use the correct units for speed."
      ]
     },
     {
      "code": "KS3-relative-motion",
      "number": "1.2",
      "title": "Relative Motion",
      "slug": "relative-motion",
      "objectives": [
       "Describe relative motion of two objects.",
       "Calculate relative speed."
      ]
     },
     {
      "code": "KS3-distance-time-graphs",
      "number": "2.1",
      "title": "Distance-time Graphs",
      "slug": "distance-time-graphs",
      "objectives": [
       "Read a distance-time graph.",
       "Work out speed from the gradient."
      ]
     }
    ]
   },
   {
    "title": "Energy Stores, Fuel & Domestic Use",
    "points": [
     {
      "code": "KS3-energy-values",
      "number": "1.1",
      "title": "Energy Values",
      "slug": "energy-values",
      "objectives": [
       "Compare energy values of foods and fuels in kJ.",
       "Explain why we need energy from food."
      ]
     },
     {
      "code": "KS3-paying-for-energy",
      "number": "1.2",
      "title": "Paying for Energy",
      "slug": "paying-for-energy",
      "objectives": [
       "Calculate the cost of using appliances.",
       "Use power ratings in kW and time in hours."
      ]
     },
     {
      "code": "KS3-energy-stores",
      "number": "2.1",
      "title": "Energy Stores",
      "slug": "energy-stores",
      "objectives": [
       "Name the main energy stores.",
       "Describe energy moving between stores."
      ]
     },
     {
      "code": "KS3-energy-transfer-pathways",
      "number": "2.2",
      "title": "Energy Transfer Pathways",
      "slug": "energy-transfer-pathways",
      "objectives": [
       "Describe heating, electrical, mechanical and radiation pathways.",
       "Draw simple energy transfer diagrams."
      ]
     },
     {
      "code": "KS3-renewable-and-non-renewable-resources",
      "number": "3.1",
      "title": "Renewable & Non-renewable Resources",
      "slug": "renewable-and-non-renewable-resources",
      "objectives": [
       "Sort energy resources into renewable and non-renewable.",
       "Compare advantages and disadvantages of each."
      ]
     }
    ]
   },
   {
    "title": "Sound Waves",
    "points": [
     {
      "code": "KS3-sound-production",
      "number": "1.1",
      "title": "Sound Production",
      "slug": "sound-production",
      "objectives": [
       "Explain that sound is made by vibrations.",
       "Describe how sound travels as a longitudinal wave."
      ]
     },
     {
      "code": "KS3-sound-transmission",
      "number": "1.2",
      "title": "Sound Transmission",
      "slug": "sound-transmission",
      "objectives": [
       "Explain why sound needs a medium.",
       "Compare the speed of sound in solids, liquids and gases."
      ]
     },
     {
      "code": "KS3-frequency-pitch-and-amplitude",
      "number": "2.1",
      "title": "Frequency, Pitch & Amplitude",
      "slug": "frequency-pitch-and-amplitude",
      "objectives": [
       "Link frequency to pitch and amplitude to loudness.",
       "Interpret sound wave diagrams."
      ]
     },
     {
      "code": "KS3-hearing-and-ultrasound",
      "number": "2.2",
      "title": "Hearing & Ultrasound",
      "slug": "hearing-and-ultrasound",
      "objectives": [
       "Describe how the ear detects sound.",
       "Give uses of ultrasound."
      ]
     },
     {
      "code": "KS3-reflection-and-absorption-of-sound",
      "number": "2.3",
      "title": "Reflection & Absorption of Sound",
      "slug": "reflection-and-absorption-of-sound",
      "objectives": [
       "Explain echoes.",
       "Describe how materials absorb sound."
      ]
     }
    ]
   }
  ]
 },
 {
  "year": "Year 8",
  "topics": [
   {
    "title": "Nutrition & Digestion",
    "points": [
     {
      "code": "KS3-a-balanced-diet",
      "number": "1.1",
      "title": "A Balanced Diet",
      "slug": "a-balanced-diet",
      "objectives": [
       "Name the seven nutrients in a balanced diet.",
       "Describe the job of each nutrient."
      ]
     },
     {
      "code": "KS3-deficiency-and-energy-needs",
      "number": "1.2",
      "title": "Deficiency & Energy Needs",
      "slug": "deficiency-and-energy-needs",
      "objectives": [
       "Describe effects of nutrient deficiencies.",
       "Explain why energy needs differ between people."
      ]
     },
     {
      "code": "KS3-food-tests",
      "number": "1.3",
      "title": "Food Tests",
      "slug": "food-tests",
      "objectives": [
       "Test foods for starch, sugar, protein and fat.",
       "Record food test results clearly."
      ]
     },
     {
      "code": "KS3-the-digestive-system",
      "number": "2.1",
      "title": "The Digestive System",
      "slug": "the-digestive-system",
      "objectives": [
       "Name the organs of the digestive system in order.",
       "Describe what each organ does."
      ]
     },
     {
      "code": "KS3-enzymes",
      "number": "2.2",
      "title": "Enzymes",
      "slug": "enzymes",
      "objectives": [
       "Explain how enzymes break down large molecules.",
       "Match enzymes to the food they digest."
      ]
     },
     {
      "code": "KS3-gut-bacteria-and-absorption",
      "number": "2.3",
      "title": "Gut Bacteria & Absorption",
      "slug": "gut-bacteria-and-absorption",
      "objectives": [
       "Describe how villi absorb nutrients.",
       "Explain why gut bacteria are important."
      ]
     }
    ]
   },
   {
    "title": "Gas Exchange Systems",
    "points": [
     {
      "code": "KS3-the-respiratory-system",
      "number": "1.1",
      "title": "The Respiratory System",
      "slug": "the-respiratory-system",
      "objectives": [
       "Name the parts of the gas exchange system.",
       "Describe how alveoli are adapted for gas exchange."
      ]
     },
     {
      "code": "KS3-breathing-in-and-out",
      "number": "1.2",
      "title": "Breathing In & Out",
      "slug": "breathing-in-and-out",
      "objectives": [
       "Describe the movement of the ribs and diaphragm.",
       "Explain breathing using pressure changes."
      ]
     },
     {
      "code": "KS3-measuring-lung-volume",
      "number": "1.3",
      "title": "Measuring Lung Volume",
      "slug": "measuring-lung-volume",
      "objectives": [
       "Use a bell jar model to explain breathing.",
       "Describe how to measure lung volume."
      ]
     },
     {
      "code": "KS3-exercise-and-breathing",
      "number": "2.1",
      "title": "Exercise & Breathing",
      "slug": "exercise-and-breathing",
      "objectives": [
       "Describe how exercise affects breathing rate.",
       "Explain why muscles need more oxygen during exercise."
      ]
     },
     {
      "code": "KS3-smoking-and-asthma",
      "number": "2.2",
      "title": "Smoking & Asthma",
      "slug": "smoking-and-asthma",
      "objectives": [
       "Describe the effects of smoking on the lungs.",
       "Explain what happens during an asthma attack."
      ]
     }
    ]
   },
   {
    "title": "Bioenergetics: Respiration & Photosynthesis",
    "points": [
     {
      "code": "KS3-aerobic-respiration",
      "number": "1.1",
      "title": "Aerobic Respiration",
      "slug": "aerobic-respiration",
      "objectives": [
       "Write the word equation for aerobic respiration.",
       "Explain why living things respire."
      ]
     },
     {
      "code": "KS3-anaerobic-respiration",
      "number": "1.2",
      "title": "Anaerobic Respiration",
      "slug": "anaerobic-respiration",
      "objectives": [
       "Write word equations for anaerobic respiration in muscles.",
       "Compare aerobic and anaerobic respiration."
      ]
     },
     {
      "code": "KS3-fermentation",
      "number": "1.3",
      "title": "Fermentation",
      "slug": "fermentation",
      "objectives": [
       "Describe fermentation in yeast.",
       "Give uses of fermentation in bread and brewing."
      ]
     },
     {
      "code": "KS3-photosynthesis",
      "number": "2.1",
      "title": "Photosynthesis",
      "slug": "photosynthesis",
      "objectives": [
       "Write the word equation for photosynthesis.",
       "Explain why plants and algae are the base of food chains."
      ]
     },
     {
      "code": "KS3-leaf-structure",
      "number": "2.2",
      "title": "Leaf Structure",
      "slug": "leaf-structure",
      "objectives": [
       "Describe how a leaf is adapted for photosynthesis.",
       "Explain the role of stomata."
      ]
     },
     {
      "code": "KS3-plant-minerals-and-transport",
      "number": "2.3",
      "title": "Plant Minerals & Transport",
      "slug": "plant-minerals-and-transport",
      "objectives": [
       "Describe how plants take in water and minerals.",
       "Explain why plants need nitrates and magnesium."
      ]
     }
    ]
   },
   {
    "title": "Atoms, Elements & The Periodic Table",
    "points": [
     {
      "code": "KS3-atoms-and-elements",
      "number": "1.1",
      "title": "Atoms & Elements",
      "slug": "atoms-and-elements",
      "objectives": [
       "Describe an atom as the smallest part of an element.",
       "Use chemical symbols for common elements."
      ]
     },
     {
      "code": "KS3-compounds-and-formulae",
      "number": "1.2",
      "title": "Compounds & Formulae",
      "slug": "compounds-and-formulae",
      "objectives": [
       "Explain how compounds form from elements.",
       "Read simple chemical formulae."
      ]
     },
     {
      "code": "KS3-atomic-structure-dalton-to-today",
      "number": "1.3",
      "title": "Atomic Structure (Dalton to Today)",
      "slug": "atomic-structure-dalton-to-today",
      "objectives": [
       "Describe the Dalton model of the atom.",
       "Explain how models of the atom changed."
      ]
     },
     {
      "code": "KS3-organising-the-periodic-table",
      "number": "2.1",
      "title": "Organising the Periodic Table",
      "slug": "organising-the-periodic-table",
      "objectives": [
       "Describe groups and periods.",
       "Locate metals and non-metals."
      ]
     },
     {
      "code": "KS3-group-1",
      "number": "2.2",
      "title": "Group 1",
      "slug": "group-1",
      "objectives": [
       "Describe the properties of the alkali metals.",
       "Describe the trend in reactivity down group 1."
      ]
     },
     {
      "code": "KS3-group-7-and-group-0",
      "number": "2.3",
      "title": "Group 7 & Group 0",
      "slug": "group-7-and-group-0",
      "objectives": [
       "Describe the properties of the halogens.",
       "Explain why noble gases are unreactive."
      ]
     }
    ]
   },
   {
    "title": "Chemical Reactions",
    "points": [
     {
      "code": "KS3-properties-of-metals-and-non-metals",
      "number": "1.1",
      "title": "Properties of Metals & Non-metals",
      "slug": "properties-of-metals-and-non-metals",
      "objectives": [
       "Compare physical properties of metals and non-metals.",
       "Link properties to uses."
      ]
     },
     {
      "code": "KS3-metals-and-acids",
      "number": "1.2",
      "title": "Metals & Acids",
      "slug": "metals-and-acids",
      "objectives": [
       "Describe the reaction between metals and acids.",
       "Test for hydrogen gas."
      ]
     },
     {
      "code": "KS3-oxidation-and-combustion",
      "number": "2.1",
      "title": "Oxidation & Combustion",
      "slug": "oxidation-and-combustion",
      "objectives": [
       "Describe combustion and oxidation.",
       "Write word equations for burning metals and fuels."
      ]
     },
     {
      "code": "KS3-thermal-decomposition",
      "number": "2.2",
      "title": "Thermal Decomposition",
      "slug": "thermal-decomposition",
      "objectives": [
       "Describe thermal decomposition.",
       "Write a word equation for a decomposition reaction."
      ]
     },
     {
      "code": "KS3-polymers-ceramics-and-composites",
      "number": "3.1",
      "title": "Polymers, Ceramics & Composites",
      "slug": "polymers-ceramics-and-composites",
      "objectives": [
       "Describe properties of polymers, ceramics and composites.",
       "Choose a material for a job."
      ]
     }
    ]
   },
   {
    "title": "The Earth, Rocks & Atmosphere",
    "points": [
     {
      "code": "KS3-structure-of-the-earth",
      "number": "1.1",
      "title": "Structure of the Earth",
      "slug": "structure-of-the-earth",
      "objectives": [
       "Describe the crust, mantle and core.",
       "Name the gases in the atmosphere."
      ]
     },
     {
      "code": "KS3-rocks-and-the-rock-cycle",
      "number": "1.2",
      "title": "Rocks & the Rock Cycle",
      "slug": "rocks-and-the-rock-cycle",
      "objectives": [
       "Describe igneous, sedimentary and metamorphic rocks.",
       "Explain the rock cycle."
      ]
     },
     {
      "code": "KS3-the-carbon-cycle",
      "number": "2.1",
      "title": "The Carbon Cycle",
      "slug": "the-carbon-cycle",
      "objectives": [
       "Describe how carbon moves between stores.",
       "Explain the role of photosynthesis and respiration."
      ]
     },
     {
      "code": "KS3-climate-change",
      "number": "2.2",
      "title": "Climate Change",
      "slug": "climate-change",
      "objectives": [
       "Explain the greenhouse effect.",
       "Describe human causes of climate change."
      ]
     }
    ]
   },
   {
    "title": "Light Waves",
    "points": [
     {
      "code": "KS3-light-and-shadows",
      "number": "1.1",
      "title": "Light & Shadows",
      "slug": "light-and-shadows",
      "objectives": [
       "Describe light travelling in straight lines.",
       "Explain how shadows form."
      ]
     },
     {
      "code": "KS3-reflection",
      "number": "1.2",
      "title": "Reflection",
      "slug": "reflection",
      "objectives": [
       "Use the law of reflection.",
       "Draw ray diagrams for a plane mirror."
      ]
     },
     {
      "code": "KS3-refraction",
      "number": "2.1",
      "title": "Refraction",
      "slug": "refraction",
      "objectives": [
       "Describe refraction at a boundary.",
       "Draw ray diagrams for refraction."
      ]
     },
     {
      "code": "KS3-lenses-and-the-eye",
      "number": "2.2",
      "title": "Lenses & the Eye",
      "slug": "lenses-and-the-eye",
      "objectives": [
       "Describe how convex lenses focus light.",
       "Explain how the eye forms an image."
      ]
     },
     {
      "code": "KS3-colour",
      "number": "2.3",
      "title": "Colour",
      "slug": "colour",
      "objectives": [
       "Explain how white light splits into a spectrum.",
       "Describe how filters and coloured objects work."
      ]
     }
    ]
   },
   {
    "title": "Heating & Thermal Transfers",
    "points": [
     {
      "code": "KS3-energy-stores-and-conservation",
      "number": "1.1",
      "title": "Energy Stores & Conservation",
      "slug": "energy-stores-and-conservation",
      "objectives": [
       "State the law of conservation of energy.",
       "Describe useful and wasted energy."
      ]
     },
     {
      "code": "KS3-temperature-and-thermal-energy",
      "number": "1.2",
      "title": "Temperature & Thermal Energy",
      "slug": "temperature-and-thermal-energy",
      "objectives": [
       "Explain the difference between temperature and thermal energy.",
       "Describe thermal equilibrium."
      ]
     },
     {
      "code": "KS3-conduction",
      "number": "2.1",
      "title": "Conduction",
      "slug": "conduction",
      "objectives": [
       "Describe conduction using particles.",
       "Name good conductors and insulators."
      ]
     },
     {
      "code": "KS3-convection",
      "number": "2.2",
      "title": "Convection",
      "slug": "convection",
      "objectives": [
       "Describe convection currents.",
       "Explain convection using density."
      ]
     },
     {
      "code": "KS3-radiation",
      "number": "2.3",
      "title": "Radiation",
      "slug": "radiation",
      "objectives": [
       "Describe infrared radiation.",
       "Compare emitters and absorbers."
      ]
     }
    ]
   },
   {
    "title": "Electricity: Circuits & Components",
    "points": [
     {
      "code": "KS3-current",
      "number": "1.1",
      "title": "Current",
      "slug": "current",
      "objectives": [
       "Describe current as a flow of charge.",
       "Measure current with an ammeter."
      ]
     },
     {
      "code": "KS3-series-and-parallel-circuits",
      "number": "1.2",
      "title": "Series & Parallel Circuits",
      "slug": "series-and-parallel-circuits",
      "objectives": [
       "Compare current in series and parallel circuits.",
       "Draw circuit diagrams with standard symbols."
      ]
     },
     {
      "code": "KS3-potential-difference",
      "number": "2.1",
      "title": "Potential Difference",
      "slug": "potential-difference",
      "objectives": [
       "Measure potential difference with a voltmeter.",
       "Compare potential difference in series and parallel."
      ]
     },
     {
      "code": "KS3-resistance",
      "number": "2.2",
      "title": "Resistance",
      "slug": "resistance",
      "objectives": [
       "Calculate resistance using R = V ÷ I.",
       "Describe what affects the resistance of a wire."
      ]
     }
    ]
   },
   {
    "title": "Magnetism & Electromagnetism",
    "points": [
     {
      "code": "KS3-magnets-and-magnetic-fields",
      "number": "1.1",
      "title": "Magnets & Magnetic Fields",
      "slug": "magnets-and-magnetic-fields",
      "objectives": [
       "Describe attraction and repulsion between poles.",
       "Draw magnetic field lines."
      ]
     },
     {
      "code": "KS3-the-earth-s-magnetic-field",
      "number": "1.2",
      "title": "The Earth's Magnetic Field",
      "slug": "the-earth-s-magnetic-field",
      "objectives": [
       "Describe the Earth's magnetic field.",
       "Explain how a compass works."
      ]
     },
     {
      "code": "KS3-electromagnets",
      "number": "2.1",
      "title": "Electromagnets",
      "slug": "electromagnets",
      "objectives": [
       "Describe how to make an electromagnet.",
       "Explain how to make an electromagnet stronger."
      ]
     },
     {
      "code": "KS3-motors",
      "number": "2.2",
      "title": "Motors",
      "slug": "motors",
      "objectives": [
       "Describe how a simple motor works.",
       "Give uses of electromagnets and motors."
      ]
     }
    ]
   }
  ]
 },
 {
  "year": "Year 9",
  "topics": [
   {
    "title": "Genetics, DNA & Inheritance",
    "points": [
     {
      "code": "KS3-variation",
      "number": "1.1",
      "title": "Variation",
      "slug": "variation",
      "objectives": [
       "Describe continuous and discontinuous variation.",
       "Explain genetic and environmental causes of variation."
      ]
     },
     {
      "code": "KS3-chromosomes-genes-and-dna",
      "number": "2.1",
      "title": "Chromosomes, Genes & DNA",
      "slug": "chromosomes-genes-and-dna",
      "objectives": [
       "Describe the relationship between DNA, genes and chromosomes.",
       "Describe the work of Watson, Crick, Franklin and Wilkins."
      ]
     },
     {
      "code": "KS3-inheritance",
      "number": "2.2",
      "title": "Inheritance",
      "slug": "inheritance",
      "objectives": [
       "Explain how characteristics are inherited.",
       "Use a simple Punnett square."
      ]
     },
     {
      "code": "KS3-mutations-and-genetic-disorders",
      "number": "2.3",
      "title": "Mutations & Genetic Disorders",
      "slug": "mutations-and-genetic-disorders",
      "objectives": [
       "Describe what a mutation is.",
       "Give examples of inherited disorders."
      ]
     }
    ]
   },
   {
    "title": "Evolution & Natural Selection",
    "points": [
     {
      "code": "KS3-competition",
      "number": "1.1",
      "title": "Competition",
      "slug": "competition",
      "objectives": [
       "Describe what plants and animals compete for.",
       "Explain the effect of competition on populations."
      ]
     },
     {
      "code": "KS3-adaptation",
      "number": "1.2",
      "title": "Adaptation",
      "slug": "adaptation",
      "objectives": [
       "Describe how organisms are adapted to their environment.",
       "Give examples of structural and behavioural adaptations."
      ]
     },
     {
      "code": "KS3-natural-selection",
      "number": "2.1",
      "title": "Natural Selection",
      "slug": "natural-selection",
      "objectives": [
       "Describe the steps of natural selection.",
       "Explain how a species changes over time."
      ]
     },
     {
      "code": "KS3-extinction-and-biodiversity",
      "number": "2.2",
      "title": "Extinction & Biodiversity",
      "slug": "extinction-and-biodiversity",
      "objectives": [
       "Explain why species become extinct.",
       "Describe gene banks and conservation."
      ]
     }
    ]
   },
   {
    "title": "Human Impact & Health",
    "points": [
     {
      "code": "KS3-human-impact-on-ecosystems",
      "number": "1.1",
      "title": "Human Impact on Ecosystems",
      "slug": "human-impact-on-ecosystems",
      "objectives": [
       "Describe how humans affect habitats.",
       "Explain ways to protect biodiversity."
      ]
     },
     {
      "code": "KS3-drugs-and-health",
      "number": "2.1",
      "title": "Drugs & Health",
      "slug": "drugs-and-health",
      "objectives": [
       "Describe recreational and medicinal drugs.",
       "Explain effects of alcohol and smoking."
      ]
     },
     {
      "code": "KS3-lifestyle-and-pregnancy",
      "number": "2.2",
      "title": "Lifestyle & Pregnancy",
      "slug": "lifestyle-and-pregnancy",
      "objectives": [
       "Explain how lifestyle choices affect a developing baby.",
       "Describe the effects of smoking and alcohol in pregnancy."
      ]
     }
    ]
   },
   {
    "title": "The Reactivity Series & Extraction",
    "points": [
     {
      "code": "KS3-the-reactivity-series",
      "number": "1.1",
      "title": "The Reactivity Series",
      "slug": "the-reactivity-series",
      "objectives": [
       "Order metals by reactivity.",
       "Use observations to place a metal in the series."
      ]
     },
     {
      "code": "KS3-displacement-reactions",
      "number": "1.2",
      "title": "Displacement Reactions",
      "slug": "displacement-reactions",
      "objectives": [
       "Predict displacement reactions.",
       "Write word equations for displacement."
      ]
     },
     {
      "code": "KS3-extracting-metals-with-carbon",
      "number": "2.1",
      "title": "Extracting Metals with Carbon",
      "slug": "extracting-metals-with-carbon",
      "objectives": [
       "Describe how carbon extracts metals from ores.",
       "Explain why some metals need electrolysis."
      ]
     },
     {
      "code": "KS3-recycling-metals",
      "number": "2.2",
      "title": "Recycling Metals",
      "slug": "recycling-metals",
      "objectives": [
       "Explain why recycling metals matters.",
       "Compare recycling with extraction."
      ]
     }
    ]
   },
   {
    "title": "Energetics & Catalysts",
    "points": [
     {
      "code": "KS3-chemical-and-physical-changes",
      "number": "1.1",
      "title": "Chemical & Physical Changes",
      "slug": "chemical-and-physical-changes",
      "objectives": [
       "Tell apart chemical and physical changes.",
       "Give signs that a reaction has happened."
      ]
     },
     {
      "code": "KS3-conservation-of-mass",
      "number": "1.2",
      "title": "Conservation of Mass",
      "slug": "conservation-of-mass",
      "objectives": [
       "Explain why mass is conserved in reactions.",
       "Explain apparent mass changes when gases are made."
      ]
     },
     {
      "code": "KS3-exothermic-and-endothermic-reactions",
      "number": "2.1",
      "title": "Exothermic & Endothermic Reactions",
      "slug": "exothermic-and-endothermic-reactions",
      "objectives": [
       "Describe exothermic and endothermic reactions.",
       "Give everyday examples of each."
      ]
     },
     {
      "code": "KS3-catalysts",
      "number": "2.2",
      "title": "Catalysts",
      "slug": "catalysts",
      "objectives": [
       "Describe what a catalyst does.",
       "Explain why catalysts are useful in industry."
      ]
     }
    ]
   },
   {
    "title": "Earth Resources & Materials Science",
    "points": [
     {
      "code": "KS3-earth-s-limited-resources",
      "number": "1.1",
      "title": "Earth's Limited Resources",
      "slug": "earth-s-limited-resources",
      "objectives": [
       "Describe the Earth as a source of limited resources.",
       "Explain sustainable use of resources."
      ]
     },
     {
      "code": "KS3-life-cycle-assessment",
      "number": "1.2",
      "title": "Life Cycle Assessment",
      "slug": "life-cycle-assessment",
      "objectives": [
       "Describe the stages of a life cycle assessment.",
       "Compare two products using a life cycle assessment."
      ]
     },
     {
      "code": "KS3-choosing-materials",
      "number": "2.1",
      "title": "Choosing Materials",
      "slug": "choosing-materials",
      "objectives": [
       "Compare properties of materials.",
       "Justify a choice of material for a product."
      ]
     }
    ]
   },
   {
    "title": "Fluids & Turning Forces",
    "points": [
     {
      "code": "KS3-pressure-on-solids",
      "number": "1.1",
      "title": "Pressure on Solids",
      "slug": "pressure-on-solids",
      "objectives": [
       "Calculate pressure using P = F ÷ A.",
       "Explain why snowshoes and pins work."
      ]
     },
     {
      "code": "KS3-pressure-in-liquids-and-gases",
      "number": "1.2",
      "title": "Pressure in Liquids & Gases",
      "slug": "pressure-in-liquids-and-gases",
      "objectives": [
       "Explain why pressure increases with depth.",
       "Describe atmospheric pressure."
      ]
     },
     {
      "code": "KS3-floating-and-sinking",
      "number": "1.3",
      "title": "Floating & Sinking",
      "slug": "floating-and-sinking",
      "objectives": [
       "Explain upthrust.",
       "Predict whether an object floats or sinks."
      ]
     },
     {
      "code": "KS3-moments",
      "number": "2.1",
      "title": "Moments",
      "slug": "moments",
      "objectives": [
       "Calculate a moment using force × distance.",
       "Explain balanced moments."
      ]
     },
     {
      "code": "KS3-levers",
      "number": "2.2",
      "title": "Levers",
      "slug": "levers",
      "objectives": [
       "Describe how levers multiply force.",
       "Give everyday examples of levers."
      ]
     }
    ]
   },
   {
    "title": "Elasticity & Work Done",
    "points": [
     {
      "code": "KS3-forces-and-deformation",
      "number": "1.1",
      "title": "Forces & Deformation",
      "slug": "forces-and-deformation",
      "objectives": [
       "Describe stretching, squashing and bending.",
       "Explain elastic and plastic deformation."
      ]
     },
     {
      "code": "KS3-hooke-s-law",
      "number": "1.2",
      "title": "Hooke's Law",
      "slug": "hooke-s-law",
      "objectives": [
       "Describe Hooke's Law.",
       "Plot and interpret a force-extension graph."
      ]
     },
     {
      "code": "KS3-work-done",
      "number": "2.1",
      "title": "Work Done",
      "slug": "work-done",
      "objectives": [
       "Calculate work done using force × distance.",
       "Link work done to energy transferred."
      ]
     }
    ]
   },
   {
    "title": "Static Electricity & Electric Fields",
    "points": [
     {
      "code": "KS3-charging-by-friction",
      "number": "1.1",
      "title": "Charging by Friction",
      "slug": "charging-by-friction",
      "objectives": [
       "Explain how objects become charged by rubbing.",
       "Describe attraction and repulsion of charges."
      ]
     },
     {
      "code": "KS3-electric-fields",
      "number": "1.2",
      "title": "Electric Fields",
      "slug": "electric-fields",
      "objectives": [
       "Describe an electric field.",
       "Explain sparks and everyday static effects."
      ]
     }
    ]
   },
   {
    "title": "Space Physics",
    "points": [
     {
      "code": "KS3-the-solar-system",
      "number": "1.1",
      "title": "The Solar System",
      "slug": "the-solar-system",
      "objectives": [
       "Describe the order of the planets.",
       "Compare the sizes and distances of objects in space."
      ]
     },
     {
      "code": "KS3-day-night-and-seasons",
      "number": "1.2",
      "title": "Day, Night & Seasons",
      "slug": "day-night-and-seasons",
      "objectives": [
       "Explain day and night.",
       "Explain seasons using the tilt of the Earth."
      ]
     },
     {
      "code": "KS3-stars-galaxies-and-light-years",
      "number": "2.1",
      "title": "Stars, Galaxies & Light Years",
      "slug": "stars-galaxies-and-light-years",
      "objectives": [
       "Describe stars and galaxies.",
       "Explain what a light year is."
      ]
     }
    ]
   }
  ]
 }
];
