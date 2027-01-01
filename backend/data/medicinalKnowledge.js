// Focused real-world Indian Medicinal & Ayurvedic Plant Registry
// Aligned 1:1 with ml_model/herb_inference.py IDs

const MEDICINAL_PLANTS = [
  {
    id: 'ashwagandha',
    commonName: 'Ashwagandha (Indian Ginseng)',
    botanicalName: 'Withania somnifera',
    regionalNames: 'Hindi: Asgandh | Telugu: Pennerugadda | Tamil: Amukkira | Kannada: Angarberu',
    habit: 'Shrub (60–120 cm)',
    usefulPart: 'Dried Roots (primary), Leaves',
    freshPriceKg: { min: 70, max: 110 },
    driedPriceKg: { min: 240, max: 420 },
    activeCompounds: 'Withanolides (1.5%–3.5%), Withaferin-A',
    medicinesMade: [
      'Ashwagandha Churna & Stress-Relief Capsules',
      'Chyawanprash & Immunity Rasayanas',
      'Balashwagandhadi Thailam (Joint & Muscle Oil)',
      'Standardized Adaptogen Extracts (Pharma Export)'
    ],
    typicalBuyers: ['Ayurvedic Pharmacies (Dabur, Baidyanath, Himalaya, Patanjali)', 'Standardized Herbal Extract Labs', 'Neemuch & Mandsaur Medicinal Mandis'],
    harvestAndDrying: 'Uproot at 150–180 days when berries turn red-orange and leaves yellow. Wash roots, cut into 5–7 cm pieces, and shade-dry 7–10 days until brittle (<10% moisture). Sort starchy white thick roots separately for top Grade-A price.',
    nmpbSubsidy: '50% AYUSH/NMPB subsidy available for registered cultivation',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Do not confuse with wild Datura (Datura stramonium), which has large foul-smelling trumpet flowers and spiky seed capsules instead of smooth papery orange-red berry husks.',
    visualCues: ['Dull greyish-green hairy oval leaves', 'Orange-red berries inside papery lantern-like green husks', 'Earthy horse-like smell in fresh root'],
    emoji: '🌱'
  },
  {
    id: 'tulsi',
    commonName: 'Tulsi (Holy Basil)',
    botanicalName: 'Ocimum tenuiflorum',
    regionalNames: 'Hindi: Rama/Krishna Tulsi | Telugu: Tulasi | Tamil: Thulasi | Kannada: Tulasi',
    habit: 'Aromatic Herb (30–90 cm)',
    usefulPart: 'Shade-Dried Leaves, Flowering Tops, Seeds',
    freshPriceKg: { min: 22, max: 40 },
    driedPriceKg: { min: 85, max: 150 },
    activeCompounds: 'Eugenol (0.4%–0.8% essential oil), Ursolic Acid, Rosmarinic Acid',
    medicinesMade: [
      'Cough Syrups (Koflet, Tulsi Drops)',
      'Panch Tulsi Arka & Immunity Drops',
      'Herbal Tea Blends & Essential Oil Extracts',
      'Respiratory & Fever Ayurvedic Kadhas'
    ],
    typicalBuyers: ['Ayush Cough Syrup Manufacturers', 'Organic Herbal Tea Brands', 'Essential Oil Distillation Units'],
    harvestAndDrying: 'Cut top 15–20 cm flowering shoots every 60–75 days before seeds fully mature so plant regrows densely. Always shade-dry on clean tarpaulin or mesh racks; direct harsh sunlight turns leaves black and drops eugenol oil content.',
    nmpbSubsidy: '30%–50% NMPB cultivation assistance',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Safe culinary/medicinal herb; distinguish from ornamental Coleus or wild weeds by unmistakable sweet-clove Tulsi aroma when leaf is rubbed.',
    visualCues: ['Opposite serrated green or purple-tinted leaves', '4-sided square stems with fine hairs', 'Clove/peppery fragrance when crushed'],
    emoji: '🌿'
  },
  {
    id: 'giloy',
    commonName: 'Giloy / Guduchi (Amrita)',
    botanicalName: 'Tinospora cordifolia',
    regionalNames: 'Hindi: Giloy | Telugu: Tippa Teega | Tamil: Seendil | Kannada: Amrutaballi',
    habit: 'Woody Climber / Vine',
    usefulPart: 'Dried Finger-Thick Stems (Neem-grown preferred)',
    freshPriceKg: { min: 15, max: 28 },
    driedPriceKg: { min: 55, max: 110 },
    activeCompounds: 'Tinosporaside, Berberine, Giloin, Cordifolioside A',
    medicinesMade: [
      'Giloy Ghanvati & Guduchi Satva',
      'Dengue / Viral Fever Platelet Support Formulations',
      'Amritarishta & Immunity Syrups',
      'Chyawanprash Base Decoctions'
    ],
    typicalBuyers: ['Ayurvedic Tablet/Kadha Units', 'Raw Herb Wholesalers (Khari Baoli / Dhamtari)', 'Phyto-Extract Labs'],
    harvestAndDrying: 'Harvest mature pencil-to-finger-thick stems while leaving root crown intact so vine regenerates. Cut into 3–5 cm pieces or crush lightly and sun/shade-dry thoroughly so internal starch does not catch mold.',
    nmpbSubsidy: '30% NMPB forestry/agro-forestry climber support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Ensure it is true Tinospora cordifolia (heart-shaped leaves, papery peeling bark revealing bright green tissue underneath, wheel-like cross-section). Giloy growing on Neem trees commands higher buyer demand.',
    visualCues: ['Smooth heart-shaped green leaves', 'Succulent woody climbing stem with papery beige outer bark', 'Cross-section shows radial spoke-like ring'],
    emoji: '🪴'
  },
  {
    id: 'aloe_vera',
    commonName: 'Aloe Vera (Ghritkumari)',
    botanicalName: 'Aloe barbadensis miller',
    regionalNames: 'Hindi: Ghritkumari | Telugu: Kalabanda | Tamil: Katrazhai | Kannada: Lolesara',
    habit: 'Succulent Rosette',
    usefulPart: 'Fresh Fleshy Leaves (Sold Fresh) & Dried Gel/Powder',
    freshPriceKg: { min: 8, max: 18 },
    driedPriceKg: { min: 180, max: 350 },
    activeCompounds: 'Acemannan Polysaccharides, Aloin (outer sap), Glucomannan',
    medicinesMade: [
      'Aloe Vera Digestive & Liver Juices',
      'Kumariasava Ayurvedic Tonic',
      'Burn Healing Gels, Skin Creams & Cosmeceuticals',
      'Spray-Dried Aloe Extract (200:1 Pharma Powder)'
    ],
    typicalBuyers: ['Aloe Juice & Cosmetic Factories', 'Patna/Jodhpur/Hyderabad Aloe Processors', 'Contract Pulp Extraction Labs'],
    harvestAndDrying: 'Harvest outer 3–4 mature leaves (>350g each) flush at stem base from 12+ month plants. Drain yellow bitter latex vertically for 30 min, keep fresh leaves cool, and deliver within 24–48 hours (factories reject wilted leaves).',
    nmpbSubsidy: '30% NMPB arid/semi-arid crop subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'True Barbadensis has thick green/pale-speckled gel-filled leaves with soft marginal teeth; avoid ornamental Agave/Century plants whose sap causes skin rash.',
    visualCues: ['Thick triangular fleshy succulent leaves', 'Clear slimy gel inside cut leaf + yellow sap at base', 'Saw-tooth margins with white speckles on young leaves'],
    emoji: '🌵'
  },
  {
    id: 'kalmegh',
    commonName: 'Kalmegh (King of Bitters)',
    botanicalName: 'Andrographis paniculata',
    regionalNames: 'Hindi: Kalmegh | Telugu: Nelavemu | Tamil: Nilavembu | Kannada: Nelabevu',
    habit: 'Annual Herb (30–90 cm)',
    usefulPart: 'Whole Aerial Herb (Leaves + Stem harvested before fruiting)',
    freshPriceKg: { min: 18, max: 32 },
    driedPriceKg: { min: 65, max: 120 },
    activeCompounds: 'Andrographolide (1.5%–2.5% pharma assay grade)',
    medicinesMade: [
      'Nilavembu Kudineer & Kalmegh Drops',
      'Liver Protection Syrups (Liv-52 type formulations)',
      'Immunity, Malaria & Dengue Support Extracts',
      'Andrographolide Standardized Export Powder'
    ],
    typicalBuyers: ['Herbal Extract Labs (Indore, Bengaluru, Hyderabad)', 'Siddha & Ayurveda Pharmacies', 'Neemuch & Dhamtari Wholesale Traders'],
    harvestAndDrying: 'Harvest at early flowering stage (90–110 days) when Andrographolide % peaks. Cut 5 cm above soil, dry cleanly in partial shade for 4–5 days with zero soil/dust mixing.',
    nmpbSubsidy: '30% NMPB cultivation subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Leaves and stem are intensely, unmistakably bitter ("Bhuinimb"). Verify square stems and small white-purple lipped flowers.',
    visualCues: ['Dark glossy lance-shaped opposite leaves', '4-angled green stem', 'Intensely bitter taste even from a tiny leaf pinch'],
    emoji: '🍃'
  },
  {
    id: 'brahmi',
    commonName: 'Brahmi (Water Hyssop)',
    botanicalName: 'Bacopa monnieri',
    regionalNames: 'Hindi: Brahmi | Telugu: Sambrani Chettu | Tamil: Neerpirami | Kannada: Neerubrahmi',
    habit: 'Creeping Marsh Herb',
    usefulPart: 'Whole Plant (Shade-Dried)',
    freshPriceKg: { min: 28, max: 48 },
    driedPriceKg: { min: 110, max: 190 },
    activeCompounds: 'Bacoside A & B (standardized 20%–50% in labs)',
    medicinesMade: [
      'Brahmi Vati & Memory/Brain Tonics',
      'Saraswatarishta & Anxiety Relief Syrups',
      'Brahmi Hair Oils & Sleep Capsules',
      'Nootropic Standardized Extracts (Global Pharma)'
    ],
    typicalBuyers: ['Clinical Neuro/Nootropic Extract Companies', 'Ayurveda Brain Tonic Brands', 'Research Labs (CSIR / Pharmacognosy)'],
    harvestAndDrying: 'Cut creeping mats 4–5 cm above wet mud every 60 days. Wash thoroughly in clean water to remove silt, drain, and shade-dry indoors on mesh trays to retain bright green color and Bacoside potency.',
    nmpbSubsidy: '50% NMPB wetland medicinal crop support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Distinguish Bacopa monnieri (thick spoon-shaped leaves, white/pale-blue flowers) from Gotu Kola/Mandukaparni (round fan-shaped leaves) — both are medicinal but priced separately.',
    visualCues: ['Fleshy oblong/spoon-shaped tiny leaves', 'Creeping stems rooting at nodes in moist soil', 'Tiny white or pale-blue 5-petal flowers'],
    emoji: '🌿'
  },
  {
    id: 'shatavari',
    commonName: 'Shatavari (Asparagus Root)',
    botanicalName: 'Asparagus racemosus',
    regionalNames: 'Hindi: Shatavari | Telugu: Pilli Teegalu | Tamil: Thanneervittan | Kannada: Halavu Makkala Tayi',
    habit: 'Spiny Woody Climber',
    usefulPart: 'Peeled Dried Tuberous Roots',
    freshPriceKg: { min: 45, max: 75 },
    driedPriceKg: { min: 260, max: 440 },
    activeCompounds: 'Shatavarin I–IV (Steroidal Saponins)',
    medicinesMade: [
      'Shatavari Kalpa & Granules (Maternal / Lactation Tonic)',
      'Women Hormonal Wellness & Vitality Formulations',
      'Chyawanprash & Veterinary Milk-Booster Premixes',
      'Phala Ghrita & Restorative Tonics'
    ],
    typicalBuyers: ['Women Wellness & Ayurveda Companies', 'Veterinary Herbal Feed Makers', 'Major Crude Drug Mandis'],
    harvestAndDrying: 'Dig finger-like root cluster after 18–24 months. Boil/steam lightly or peel thin brown skin while fresh, split lengthwise, and dry completely in warm shade until snappy.',
    nmpbSubsidy: '50%–75% NMPB priority cultivation subsidy',
    legalStatus: 'Cultivation Proof Recommended',
    toxicLookalike: 'Ensure spiny climber with needle-like cladodes and clusters of white fleshy tuber roots; do not harvest wild forest stock without transit permit.',
    visualCues: ['Feathery pine-needle-like tiny green cladodes', 'Small fragrant white flowers', 'Bundle of 20–50 white/cream finger-like roots underground'],
    emoji: '🎋'
  },
  {
    id: 'safed_musli',
    commonName: 'Safed Musli',
    botanicalName: 'Chlorophytum borivilianum',
    regionalNames: 'Hindi: Safed Musli | Telugu: Swetha Musali | Marathi: Safed Musli',
    habit: 'Monocot Rosette Herb',
    usefulPart: 'Peeled & Dried White Fleshy Fingers',
    freshPriceKg: { min: 140, max: 220 },
    driedPriceKg: { min: 900, max: 1450 },
    activeCompounds: 'Hecogenin, Stigmasterol, Saponins (2%–17%)',
    medicinesMade: [
      'Musli Pak & Vitality Formulations',
      'Strength, Immunity & Sports Nutrition Extracts',
      'Postpartum Restorative Tonics',
      'High-Value Export Nutraceutical Powders'
    ],
    typicalBuyers: ['Premium Nutraceutical Extract Labs', 'Madhya Pradesh & Gujarat Herb Exporters', 'Ayurveda Rasayana Units'],
    harvestAndDrying: 'Harvest 8–9 month dormant tubers after leaves dry up cleanly. Hand-peel outer skin immediately with stainless/plastic knife, wash clean, and shade/solar-tunnel dry into bright ivory-white fingers.',
    nmpbSubsidy: '50%–75% NMPB high-value crop subsidy',
    legalStatus: 'Cultivation Proof Recommended',
    toxicLookalike: 'Distinguish genuine Chlorophytum tubers (firm white finger clusters) from wild lily/onion bulbs which have layered scales and toxic alkaloids.',
    visualCues: ['Long grass-like ribbon leaves from ground crown', 'Delicate white star flowers on tall spike', 'Cluster of slender white fleshy roots'],
    emoji: '🤍'
  },
  {
    id: 'neem',
    commonName: 'Neem (Margosa)',
    botanicalName: 'Azadirachta indica',
    regionalNames: 'Hindi: Neem | Telugu: Vepa | Tamil: Vembu | Kannada: Bevu',
    habit: 'Evergreen Tree',
    usefulPart: 'Dried Leaves, Seed Kernels (high value), Bark',
    freshPriceKg: { min: 10, max: 20 },
    driedPriceKg: { min: 35, max: 95 },
    activeCompounds: 'Azadirachtin (0.3%–0.6% in seed), Nimbin, Nimbidin',
    medicinesMade: [
      'Blood Purifier Syrups (Safi, Nimba Ghanvati)',
      'Skin, Acne, Fungal & Dental Care Products',
      'Neem Oil & Biopesticides (Agriculture + Pharma)',
      'Diabetes & Immunity Capsules'
    ],
    typicalBuyers: ['Organic Biopesticide & Azadirachtin Extractors', 'Ayurvedic Skin/Blood Purifier Brands', 'Village Seed Collection Cooperatives'],
    harvestAndDrying: 'Collect fallen ripe yellow neem fruits (June–August), depulp, wash seeds, and shade-dry kernels cleanly—high-Azadirachtin kernels fetch top rates from agro-pharma extractors.',
    nmpbSubsidy: 'Tree plantation / Agroforestry NMPB support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Do not confuse with Bakain / Chinaberry (Melia azedarach), whose berries are toxic and leaves are double-compound rather than single-pinnate.',
    visualCues: ['Serrated sickle-shaped leaflets arranged in pairs', 'Clusters of small fragrant white flowers', 'Bitter green/yellow olive-like fruits'],
    emoji: '🌳'
  },
  {
    id: 'amla',
    commonName: 'Amla (Indian Gooseberry)',
    botanicalName: 'Phyllanthus emblica',
    regionalNames: 'Hindi: Amla | Telugu: Usirikaya | Tamil: Nellikai | Kannada: Bettada Nellikayi',
    habit: 'Deciduous Tree',
    usefulPart: 'Fresh Fruits & Deseeded Dried Fruit Segments',
    freshPriceKg: { min: 28, max: 55 },
    driedPriceKg: { min: 130, max: 210 },
    activeCompounds: 'Ascorbic Acid (Vitamin C), Ellagic Acid, Gallic Acid, Tannins',
    medicinesMade: [
      'Triphala Churna (Core 1/3rd Ingredient)',
      'Chyawanprash Base Pulp',
      'Amla Hair Oils, Immunity & Gut Tonics',
      'Natural Vitamin-C Nutraceutical Extracts'
    ],
    typicalBuyers: ['Chyawanprash & Triphala Mega-Processors', 'Pratapgarh / Food & Ayush Juicing Plants', 'Crude Drug Mandis'],
    harvestAndDrying: 'Harvest mature greenish-yellow fruits (Nov–Jan). To get dried rate (3–4x higher), steam lightly, deseed, and dry pulp slices cleanly on food-grade trays (avoid iron knives which blacken Vitamin C).',
    nmpbSubsidy: '50% NMPB horticulture + medicinal orchard subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Safe and distinct; Star Gooseberry (Phyllanthus acidus) is smaller/lobed and less prized medicinally than wild/grafted Indian Amla (NA-7, Chakaiya).',
    visualCues: ['Feathery light-green narrow leaflets on branchlets', 'Round translucent pale-green 6-ribbed berries', 'Sour-astringent crisp pulp'],
    emoji: '🍏'
  },
  {
    id: 'lemongrass',
    commonName: 'Lemongrass (Gandhatrina)',
    botanicalName: 'Cymbopogon citratus / flexuosus',
    regionalNames: 'Hindi: Nimbu Ghas | Telugu: Nimma Gaddi | Tamil: Karpoorapullu',
    habit: 'Clumping Perennial Grass',
    usefulPart: 'Fresh/Dry Blades & Steam-Distilled Essential Oil',
    freshPriceKg: { min: 8, max: 16 },
    driedPriceKg: { min: 45, max: 85 },
    activeCompounds: 'Citral (75%–85% in Essential Oil), Geraniol',
    medicinesMade: [
      'Lemongrass Essential Oil (₹1,100–₹1,450 per Litre)',
      'Antifungal Balms, Pain Relief Sprays & Aromatherapy',
      'Detox Herbal Teas & Mosquito Repellent Oils',
      'Vitamin-A Pharma Synthesis Precursor (Citral)'
    ],
    typicalBuyers: ['CSIR-CIMAP / Fragrance & Flavour Distilleries', 'Herbal Tea Companies', 'Cosmetic & Mosquito Repellent Makers'],
    harvestAndDrying: 'Cut 15 cm above clump base 4 times per year. For maximum value, wilt lightly for 24 hours and steam-distill oil locally, OR dry crisp blades in shade for herbal tea buyers.',
    nmpbSubsidy: '30%–50% CSIR-Aroma Mission / NMPB support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Distinguish by unmistakable strong lemon fragrance when blades are torn; Citronella looks similar but smells mosquito-oil sharp rather than sweet lemony.',
    visualCues: ['Dense arching tufts of sharp-edged narrow blades', 'Strong lemon aroma on crushing', 'Thick bulbous pale-green stem base'],
    emoji: '🌾'
  },
  {
    id: 'senna',
    commonName: 'Senna / Sonamukhi',
    botanicalName: 'Cassia angustifolia / Senna alexandrina',
    regionalNames: 'Hindi: Sanay | Telugu: Nelatangedu | Tamil: Nilavagai | Marathi: Sonamukhi',
    habit: 'Dryland Shrub',
    usefulPart: 'Shade-Dried Leaves & Pods',
    freshPriceKg: { min: 15, max: 25 },
    driedPriceKg: { min: 65, max: 115 },
    activeCompounds: 'Sennoside A & B (2.0%–3.5% assay)',
    medicinesMade: [
      'Ayurvedic & Allopathic Laxative Tablets (Purgative)',
      'Kayam Churna / Pet Safa Formulations',
      'Export Sennoside Calcium Salt Extracts (USA/EU Pharma)'
    ],
    typicalBuyers: ['Tuticorin / Jodhpur Senna Exporters', 'Phytochemical Sennoside Labs', 'Digestive Churna Brands'],
    harvestAndDrying: 'Thrives on dry rainfed land! Pick thick bluish-green mature leaves at 65–75 days and dry fast in thin airy shade layers to preserve bright green color and >2.5% Sennoside content.',
    nmpbSubsidy: '30% NMPB arid zone medicinal subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Verify Cassia angustifolia (narrow pointed 5–8 leaflet pairs, bright yellow flowers, flat papery brown pods).',
    visualCues: ['Pale olive-green compound leaves', 'Spikes of bright yellow cup-like flowers', 'Flat oblong greenish-brown seed pods'],
    emoji: '🌼'
  },
  {
    id: 'stevia',
    commonName: 'Stevia (Madhupatra / Sugar Leaf)',
    botanicalName: 'Stevia rebaudiana',
    regionalNames: 'Hindi: Meethi Patti / Madhupatra | Telugu: Madhupatri | Tamil: Seeni Tulasi',
    habit: 'Compact Shrubby Herb',
    usefulPart: 'Shade-Dried Sweet Leaves',
    freshPriceKg: { min: 35, max: 60 },
    driedPriceKg: { min: 140, max: 230 },
    activeCompounds: 'Stevioside & Rebaudioside-A (8%–12% Reb-A dry basis)',
    medicinesMade: [
      'Zero-Calorie Diabetic Sugar Substitutes',
      'Diabetic Herbal Teas & Sugar-Free Syrups',
      'Rebaudioside-A Sweetener Crystals (Food & Pharma)'
    ],
    typicalBuyers: ['Natural Sweetener Extraction Plants', 'Diabetes Wellness Brands', 'Contract Farming Aggregators'],
    harvestAndDrying: 'Harvest green leaves just before flowering starts (maximum sweetness!). Dry on clean net trays in shade or 45°C solar dryer so leaves stay bright green without browning.',
    nmpbSubsidy: '30%–50% NMPB commercial cultivation support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'No toxic lookalike among common farm weeds; unmistakable 200x-sweeter taste on touching a tiny leaf fragment.',
    visualCues: ['Opposite serrated light-green crisp leaves', 'Small white composite flowers', 'Pure intense sweet taste immediately on tongue'],
    emoji: '🍬'
  },
  {
    id: 'moringa',
    commonName: 'Moringa / Sahjan (Superfood Leaf)',
    botanicalName: 'Moringa oleifera',
    regionalNames: 'Hindi: Sahjan | Telugu: Munaga | Tamil: Murungai | Kannada: Nuggekai',
    habit: 'Fast-Growing Tree',
    usefulPart: 'Shade-Dried Leaf Powder, Seeds, Pods',
    freshPriceKg: { min: 25, max: 45 },
    driedPriceKg: { min: 140, max: 260 },
    activeCompounds: 'Quercetin, Chlorogenic Acid, Isothiocyanates, Plant Protein & Iron',
    medicinesMade: [
      'Anemia & Malnutrition Capsules / Tablets',
      'Lactation, Joint Anti-inflammatory & Blood Sugar Supplements',
      'Ben Oil (Cold-Pressed Cosmetic & Pharma Moringa Seed Oil)'
    ],
    typicalBuyers: ['Export Organic Superfood Companies', 'Nutraceutical Capsule Brands', 'Moringa Oil Presses'],
    harvestAndDrying: 'Strip leaflets clean, rinse briefly, and dry strictly in dust-free shade or low-heat dryer until crisp (~7% moisture) — vibrant bright-green leaf powder earns 2x rate over yellowed sun-dried leaf.',
    nmpbSubsidy: 'Horticulture + NMPB agro-forestry support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Completely safe edible tree; use clean high-density leaf harvest free of pesticide sprays.',
    visualCues: ['Tripinnate feathery light-green oval leaflets', 'Fragrant cream-white asymmetrical flowers', 'Long triangular ribbed drumsticks'],
    emoji: '🌿'
  },
  {
    id: 'kaunch',
    commonName: 'Kaunch Beej (Velvet Bean)',
    botanicalName: 'Mucuna pruriens',
    regionalNames: 'Hindi: Kaunch | Telugu: Dulagondi | Tamil: Poonaikali | Kannada: Nasugunni',
    habit: 'Annual Twining Climber',
    usefulPart: 'Dried Black / White Seeds (L-DOPA source)',
    freshPriceKg: { min: 30, max: 50 },
    driedPriceKg: { min: 95, max: 175 },
    activeCompounds: 'L-DOPA (Levodopa 3%–6%), Mucunine',
    medicinesMade: [
      'Parkinson Disease Natural L-DOPA Extracts',
      'Male Vitality & Nerve Tonic Formulations',
      'Ayurvedic Rasayanas & Muscular Recovery Supplements'
    ],
    typicalBuyers: ['Pharma L-DOPA Extraction Plants', 'Neuro-Pharma & Ayurveda Exporters', 'Neemuch Herbal Traders'],
    harvestAndDrying: 'CRITICAL SAFETY: Grow non-itching smooth cultivated varieties ("Arka Dhanwantari" / White Kaunch) — wild hairy brown pods cause intense skin itching! Sun-dry pods, thresh seeds cleanly with gloves.',
    nmpbSubsidy: '30% NMPB subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Wild velvety pods bear tiny irritant hairs causing severe skin burn; wear thick gloves if collecting wild pods, and plant non-hairy farm varieties.',
    visualCues: ['Trifoliate broad leaves on vigorous vine', 'Hanging clusters of deep purple flowers', 'Thick curved pods with glossy black or white beans inside'],
    emoji: '🫘'
  },
  {
    id: 'sarpagandha',
    commonName: 'Sarpagandha (Indian Snakeroot)',
    botanicalName: 'Rauvolfia serpentina',
    regionalNames: 'Hindi: Sarpagandha | Telugu: Patalagaridi | Tamil: Sivanamelpodi | Kannada: Sarpagandha',
    habit: 'Evergreen Undershrub',
    usefulPart: 'Dried Roots (with intact bark)',
    freshPriceKg: { min: 150, max: 240 },
    driedPriceKg: { min: 550, max: 950 },
    activeCompounds: 'Reserpine, Ajmaline, Serpentine (Alkaloids)',
    medicinesMade: [
      'Sarpagandha Ghanvati (Hypertension / High BP Medicine)',
      'Ajmaline & Reserpine Modern Cardiac/BP Alkaloids',
      'Sedative & Neuro-Calming Research Formulations'
    ],
    typicalBuyers: ['Licensed Ayurvedic & Alkaloid Extract Labs', 'CSIR / Botanical Pharma Buyers (with Legal Cultivation Certificate)'],
    harvestAndDrying: 'Harvest roots at 18–24 months. Keep root bark intact (80% of Reserpine alkaloid lives in the root bark!), wash carefully without scraping bark, air-dry in shade.',
    nmpbSubsidy: '75% NMPB High-Priority Subsidy (Requires Cultivation Registration)',
    legalStatus: 'CITES / Wild Harvest Restricted',
    toxicLookalike: 'LEGAL & SAFETY WARNING: Protected under CITES Appendix II & Wildlife Act—NEVER uproot from forests. Must be farm-cultivated with Panchayat/Horticulture registration to legally sell. Powerful BP-lowering alkaloids: never self-dose.',
    visualCues: ['Glossy bright-green leaves in whorls of 3–4 at stem nodes', 'Clusters of pink-tubed white flowers on red stalks', 'Shiny purplish-black paired berries'],
    emoji: '⚠️'
  },
  {
    id: 'vasaka',
    commonName: 'Adusa / Vasaka (Malabar Nut)',
    botanicalName: 'Justicia adhatoda',
    regionalNames: 'Hindi: Adusa | Telugu: Addasaram | Tamil: Adathodai | Kannada: Adusoge',
    habit: 'Evergreen Shrub',
    usefulPart: 'Dried Leaves (Bronchodilator Herb)',
    freshPriceKg: { min: 14, max: 25 },
    driedPriceKg: { min: 55, max: 95 },
    activeCompounds: 'Vasicine & Vasicinone Alkaloids',
    medicinesMade: [
      'Vasarishta, Adathodai Manapagu & Asthma/Cough Syrups',
      'Bronchodilator & Expectorant Ayurvedic Tablets',
      'Bromhexine-origin Phyto-Pharma Studies'
    ],
    typicalBuyers: ['Cough & Respiratory Syrup Makers', 'Siddha & Ayurveda Companies', 'Farm Hedge Agro-Collectors'],
    harvestAndDrying: 'Prune mature upper green leaves 2–3 times yearly without uprooting hedge. Shade-dry on clean mats to keep olive-green color and Vasicine intact.',
    nmpbSubsidy: '30% NMPB hedge/medicinal support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Distinctive broad spear-shaped leaves and white hooded flowers; not browsed by cattle or goats due to bitter tea-like leaf taste.',
    visualCues: ['Large lance-shaped opposite dark-green leaves (15–20 cm)', 'Dense spikes of white flowers with purple veins', 'Grows naturally as tough green village hedges'],
    emoji: '🌿'
  },
  {
    id: 'bhringraj',
    commonName: 'Bhringraj (False Daisy)',
    botanicalName: 'Eclipta prostrata',
    regionalNames: 'Hindi: Bhringraj | Telugu: Guntagalagara | Tamil: Karisalankanni | Kannada: Garagada Soppu',
    habit: 'Small Marsh/Bund Herb',
    usefulPart: 'Shade-Dried Whole Plant',
    freshPriceKg: { min: 18, max: 32 },
    driedPriceKg: { min: 75, max: 135 },
    activeCompounds: 'Wedelolactone, Ecliptine',
    medicinesMade: [
      'Bhringraj Hair Oils (Mahabhringraj Thailam)',
      'Bhringrajasava Liver & Hair Restoration Tonics',
      'Hepatitis & Hepatoprotective Lab Extracts'
    ],
    typicalBuyers: ['Herbal Hair Oil Manufacturers', 'Liver Tonic Ayurveda Units', 'Local Herb Traders'],
    harvestAndDrying: 'Grows abundantly around paddy bunds and irrigation channels. Pull clean whole plants at flowering, wash mud off roots, and dry fast in airy shade (do not heap wet plants or they turn moldy).',
    nmpbSubsidy: 'Wild sustainable bund collection / 30% farm support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Verify crushed leaf/stem juice turns dark greenish-black on fingers (signature of genuine Karisalankanni/Bhringraj) with tiny white button flowers.',
    visualCues: ['Rough opposite dark-green lance leaves', 'Tiny white daisy-like button flowers', 'Sap darkens skin slightly on rubbing'],
    emoji: '🌼'
  },
  {
    id: 'punarnava',
    commonName: 'Punarnava (Hogweed)',
    botanicalName: 'Boerhavia diffusa',
    regionalNames: 'Hindi: Punarnava | Telugu: Atikamamidi | Tamil: Mukkirattai | Kannada: Komme',
    habit: 'Sprawling Ground Herb',
    usefulPart: 'Dried Roots & Whole Herb',
    freshPriceKg: { min: 20, max: 35 },
    driedPriceKg: { min: 80, max: 145 },
    activeCompounds: 'Punarnavine Alkaloid, Boeravinones',
    medicinesMade: [
      'Punarnavasava & Punarnava Mandoor',
      'Kidney, Renal & Edema/Swelling Relief Tablets',
      'Neeri / Urinary & Liver Care Syrups'
    ],
    typicalBuyers: ['Kidney/Renal Care Ayurveda Pharmacies', 'Extract Labs Testing Boeravinones', 'Crude Drug Collectors'],
    harvestAndDrying: 'Harvest mature sprawling plants after monsoon seeding so natural seed drops back for regrowth. Wash roots and dry whole herb + root cleanly.',
    nmpbSubsidy: '30% NMPB subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Distinguish genuine Rakta Punarnava (tiny magenta-pink flower clusters, reddish stems, slightly sticky fruit) from lookalike weeds with white/yellow blooms.',
    visualCues: ['Reddish-purple spreading stems along soil', 'Unequal pairs of rounded leaves (white underside)', 'Tiny pink-magenta flower clusters'],
    emoji: '🌸'
  },
  {
    id: 'gokshura',
    commonName: 'Gokshura / Gokhru (Puncture Vine)',
    botanicalName: 'Tribulus terrestris',
    regionalNames: 'Hindi: Chhota Gokhru | Telugu: Palleru | Tamil: Nerunjil | Kannada: Neggilu',
    habit: 'Prostrate Matting Herb',
    usefulPart: 'Dried Spiny Fruits',
    freshPriceKg: { min: 30, max: 50 },
    driedPriceKg: { min: 110, max: 185 },
    activeCompounds: 'Protodioscin (Steroidal Saponins 20%–45%)',
    medicinesMade: [
      'Dashamoolarishta & Gokshuradi Guggulu',
      'Kidney Stone & Urinary Tract Formulations (Cystone)',
      'Sports Strength & Stamina Standardized Extracts'
    ],
    typicalBuyers: ['Urinary/Renal Ayurveda Companies', 'Export Protodioscin Labs', 'Dryland Herb Collectors'],
    harvestAndDrying: 'Collect dry woody 5-angled horned fruits cleanly using gloves/rakes on sandy dryland soil, winnow free of sand and grit before bagging.',
    nmpbSubsidy: 'Open wasteland harvest',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Small Gokhru (Tribulus terrestris) grows flat on ground with small yellow flowers; do not mix with Bada Gokhru (Pedalium murex) unless sold separately.',
    visualCues: ['Mat-forming hairy pinnate leaflets', 'Bright small 5-petal yellow flowers', 'Star-like hard fruits with sharp pairs of spines'],
    emoji: '⭐'
  },
  {
    id: 'shankhpushpi',
    commonName: 'Shankhpushpi',
    botanicalName: 'Convolvulus prostratus',
    regionalNames: 'Hindi: Shankhpushpi | Gujarati: Shankhavali | Telugu: Vishnukranta (regional)',
    habit: 'Prostrate Silky Herb',
    usefulPart: 'Shade-Dried Whole Flowering Herb',
    freshPriceKg: { min: 25, max: 40 },
    driedPriceKg: { min: 95, max: 165 },
    activeCompounds: 'Convolvine, Scopoletin, Flavonoids',
    medicinesMade: [
      'Shankhpushpi Memory & Exam Brain Syrups',
      'Saraswatarishta & Calm-Mind Formulations',
      'Pediatric Focus & Sleep Tonics'
    ],
    typicalBuyers: ['Brain Syrup & Medhya Rasayana Brands', 'North/West India Herbal Wholesalers'],
    harvestAndDrying: 'Collect whole flowering shoots from clean dry open soils avoiding roadside dust. Shade-dry on mats until leaves and small funnel blooms crisp cleanly.',
    nmpbSubsidy: '30% NMPB arid herb subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'True North-Indian Convolvulus prostratus has pale white/pinkish-blue conch-shaped blooms and silvery hairs; blue-flowered Clitoria/Evolvulus are regional alternatives—state botanical name clearly to buyers.',
    visualCues: ['Slender silky-hairy trailing stems', 'Small conch/funnel-shaped white, pink or blue flowers', 'Narrow lance-like leaves'],
    emoji: '🐚'
  },
  {
    id: 'mulethi',
    commonName: 'Mulethi / Yashtimadhu (Licorice)',
    botanicalName: 'Glycyrrhiza glabra',
    regionalNames: 'Hindi: Mulethi | Telugu: Atimadhuram | Tamil: Athimadhuram | Kannada: Jeshtamadhu',
    habit: 'Perennial Woody Undershrub',
    usefulPart: 'Peeled/Unpeeled Dried Sweet Roots & Stolons',
    freshPriceKg: { min: 65, max: 100 },
    driedPriceKg: { min: 220, max: 380 },
    activeCompounds: 'Glycyrrhizin (2%–8% sweet triterpene saponin)',
    medicinesMade: [
      'Throat Lozenges, Voice Care & Cough Formulations',
      'Stomach Ulcer / Acidity Relief (Avipattikar / Yashti Churna)',
      'Skin Brightening & Licorice Extract Cosmetics',
      'Glycyrrhizin Pharma Sweetener'
    ],
    typicalBuyers: ['Cough & Throat Pharma Companies', 'Cosmetic Glabridin Extractors', 'Ayurveda Rasayana Buyers'],
    harvestAndDrying: 'Dig fibrous yellow-fleshed roots at 2.5–3 years in sandy-loam fields. Clean soil, chop uniform sticks, and sun/shade-dry thoroughly to prevent fungal dulling.',
    nmpbSubsidy: '50% NMPB priority medicinal root crop subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Do not mistake bright yellow-inside genuine Glycyrrhiza roots (intensely sweet on chewing) with poisonous Abrus precatorius (Ratti) roots.',
    visualCues: ['Yellowish fibrous inner wood inside brown bark', 'Unmistakably sweet lingering licorice taste', 'Pinnate sticky leaflets'],
    emoji: '🪵'
  },
  {
    id: 'arjuna',
    commonName: 'Arjuna (Heart Bark Tree)',
    botanicalName: 'Terminalia arjuna',
    regionalNames: 'Hindi: Arjun | Telugu: Tellamaddi | Tamil: Marutham | Kannada: Holematti',
    habit: 'Large Riverbank Tree',
    usefulPart: 'Outer Flaky Bark (Sustainable Harvest Only)',
    freshPriceKg: { min: 18, max: 32 },
    driedPriceKg: { min: 65, max: 120 },
    activeCompounds: 'Arjunolic Acid, Arjunin, Tannins, CoQ10-supporting flavonoids',
    medicinesMade: [
      'Arjunarishta & Hridayarnava Rasa',
      'Cardio-Protective Cholesterol & Heart Support Capsules',
      'Bone Healing & Antioxidant Decoctions'
    ],
    typicalBuyers: ['Cardiac Ayurveda Pharmacies', 'Extract Labs Testing Arjunolic Acid', 'Tree Grower Cooperatives'],
    harvestAndDrying: 'CRITICAL SUSTAINABILITY: Never ring-bark (girdle) the tree trunk or the tree will die! Scrape only loose/vertical side strips on mature trees (>8 years) and let bark regrow naturally before re-harvesting.',
    nmpbSubsidy: 'Agroforestry riverbank tree subsidy',
    legalStatus: 'Cultivation Proof Recommended',
    toxicLookalike: 'Smooth pale-grey/pinkish flaking bark alongside streams with winged 5-ridged woody fruits; verify bark strips are thick pink-brown inside.',
    visualCues: ['Tall buttressed trunk with smooth pinkish-grey flaking bark', 'Oblong leathery leaves often with two glands near petiole', '5-winged woody egg-sized fruits'],
    emoji: '🫀'
  },
  {
    id: 'turmeric_black',
    commonName: 'Black & Kasturi Turmeric',
    botanicalName: 'Curcuma caesia / Curcuma aromatica',
    regionalNames: 'Hindi: Kali Haldi / Jangli Haldi | Telugu: Nalla Pasupu | Tamil: Karumanjal',
    habit: 'Rhizomatous Herb',
    usefulPart: 'Sliced Dried Bluish-Black / Aromatic Rhizomes',
    freshPriceKg: { min: 180, max: 350 },
    driedPriceKg: { min: 600, max: 1200 },
    activeCompounds: 'Camphor, Curdione, Cineole, Curcuminoids',
    medicinesMade: [
      'Anti-Inflammatory Arthritis & Joint Oils',
      'Asthma, Bronchitis & Migraine Folk Formulations',
      'Kasturi Manjal Skin & Anti-Microbial Creams',
      'Rare Essential Oil Pharma Research Samples'
    ],
    typicalBuyers: ['Specialty Phyto-Research Labs', 'Premium Herbal Cosmetic Makers', 'High-Value Spice & Herb Exporters'],
    harvestAndDrying: 'Harvest rhizomes cleanly at 8–9 months when leaves dry. Wash soil completely, slice thin 3–4 mm discs cleanly (without boiling, to keep volatile camphor oil!), and shade-dry indoors.',
    nmpbSubsidy: 'Cultivation registration advised for rare Black Turmeric',
    legalStatus: 'Cultivation Proof Recommended',
    toxicLookalike: 'Genuine Curcuma caesia shows deep bluish-black flesh inside when sliced and smells strongly camphoraceous; avoid fake dyed yellow turmeric rhizomes.',
    visualCues: ['Broad green leaves often with deep purple/reddish central vein streak', 'Bluish-black cross-section inside rhizome', 'Strong camphor smell'],
    emoji: '🫚'
  },
  {
    id: 'coleus',
    commonName: 'Coleus / Pashanbhed (Makandi)',
    botanicalName: 'Coleus forskohlii (Plectranthus barbatus)',
    regionalNames: 'Hindi: Patharchur / Makandi | Tamil: Marundhu Koorkan | Kannada: Makandi Beru',
    habit: 'Aromatic Velvet Herb',
    usefulPart: 'Sliced Dried Tuberous Roots',
    freshPriceKg: { min: 40, max: 68 },
    driedPriceKg: { min: 180, max: 290 },
    activeCompounds: 'Forskolin (0.4%–1.2% pharma extract benchmark)',
    medicinesMade: [
      'Glaucoma Eye-Drop & Heart Research Extracts',
      'Weight-Management & Metabolic Forskolin Capsules',
      'Bronchial Asthma & Respiratory Extracts'
    ],
    typicalBuyers: ['South/Central India Forskolin Extractors (Bengaluru, Salem, Hyderabad)', 'Contract Herbal Farming Companies'],
    harvestAndDrying: 'Harvest thick aromatic roots at 5.5–6 months. Wash soil immediately, slice cleanly into 3 mm chips, and dry under clean shade/poly-tent before mold forms—Forskolin drops sharply if roots heat/rot.',
    nmpbSubsidy: '30% NMPB contract crop support',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Velvety scalloped aromatic leaves with purple-blue spikes and camphor-smelling thick golden-brown roots.',
    visualCues: ['Velvety fleshy oval scalloped green leaves', 'Square hairy stems with camphor scent', 'Showy spikes of lavender-blue flowers'],
    emoji: '💜'
  },
  {
    id: 'vetiver',
    commonName: 'Vetiver / Khus (Ushira)',
    botanicalName: 'Chrysopogon zizanioides',
    regionalNames: 'Hindi: Khus / Ushira | Telugu: Vettiveru | Tamil: Vettiver | Kannada: Lavancha',
    habit: 'Deep-Rooting Clump Grass',
    usefulPart: 'Dried Fragrant Fibrous Roots',
    freshPriceKg: { min: 55, max: 85 },
    driedPriceKg: { min: 240, max: 420 },
    activeCompounds: 'Khusimol, Alpha-Vetivone, Beta-Vetivone (Essential Oil)',
    medicinesMade: [
      'Ushirasava Cooling & Urinary Tract Tonic',
      'Fever, Burning Sensation & Summer Syrup Formulations',
      'Vetiver Essential Oil (₹18,000–₹28,000/L in Perfumery & Pharma)',
      'Aromatic Root Coolers & Skin Hydrosols'
    ],
    typicalBuyers: ['Kannauj & South India Essential Oil Distilleries', 'Ayurveda Cooling Tonic Makers', 'Soil-Conservation & Export Buyers'],
    harvestAndDrying: 'Harvest dense 1.5–2 m root mat after 15–18 months when oil richness peaks. Trim shoots, wash sand out thoroughly, and shade-dry fragrant golden roots without direct scorching sun.',
    nmpbSubsidy: '30%–50% CSIR-Aroma / NMPB subsidy',
    legalStatus: 'Open Farm Crop',
    toxicLookalike: 'Safe clump grass; unlike wild weeds, true cultivated south/north vetiver does not become invasive seed-weed and has unmistakably sweet sandalwood-earthy roots.',
    visualCues: ['Tall stiff narrow green grass blades in tight non-spreading clumps', 'Dense sponge-like mass of aromatic golden roots', 'Sweet cooling earthy fragrance'],
    emoji: '🌾'
  }
];

function findPlantById(plantId) {
  return MEDICINAL_PLANTS.find((p) => p.id === plantId) || null;
}

function searchMedicinalPlants(query = '', category = 'all') {
  const q = (query || '').toLowerCase().trim();
  return MEDICINAL_PLANTS.filter((p) => {
    if (category !== 'all' && !p.habit.toLowerCase().includes(category.toLowerCase()) && !p.usefulPart.toLowerCase().includes(category.toLowerCase())) {
      return false;
    }
    if (!q) return true;
    const hay = `${p.commonName} ${p.botanicalName} ${p.regionalNames} ${p.medicinesMade.join(' ')} ${p.activeCompounds} ${p.usefulPart}`.toLowerCase();
    return hay.includes(q);
  });
}

module.exports = {
  MEDICINAL_PLANTS,
  findPlantById,
  searchMedicinalPlants
};
