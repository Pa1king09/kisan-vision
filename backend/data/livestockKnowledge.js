// Comprehensive Veterinary Knowledge Base, Breed Registry, Ration Planner & Safe OTC Care Catalog
// Designed for Indian mixed-farming livestock: Cow, Buffalo, Sheep, Goat, Ox/Bull, and Hen/Poultry

const ANIMAL_CATEGORIES = [
  {
    id: 'cow',
    label: 'Cow (गाय)',
    icon: '🐄',
    avgWeightKg: 380,
    supportsMilkPlan: true,
    triageQuestions: [
      { id: 'off_feed', label: 'Not eating / reduced appetite' },
      { id: 'fever', label: 'Fever / warm ears & dry muzzle' },
      { id: 'milk_drop', label: 'Sudden drop in milk yield' },
      { id: 'udder_swollen', label: 'Swollen, hot, or painful udder / clotted milk' },
      { id: 'bloat', label: 'Swollen left belly (gas/bloat)' },
      { id: 'skin_nodules', label: 'Round skin lumps / nodules or ticks' },
      { id: 'hoof_mouth', label: 'Drooling saliva or blisters on mouth/hooves' },
      { id: 'recent_calving', label: 'Calved within last 72 hours / weak to stand' },
    ],
    quickSymptoms: [
      'Swollen udder and watery or clotted milk with sudden drop in milk',
      'Round lumps all over skin with high fever and not eating',
      'Left side belly swollen like a drum and breathing fast after eating green fodder',
      'Excessive saliva drooling and blisters on mouth and hooves',
      'Recently calved cow unable to stand with cold ears and neck bent sideways',
      'Milk production is very low even though cow is eating fodder'
    ]
  },
  {
    id: 'buffalo',
    label: 'Buffalo (भैंस)',
    icon: '🐃',
    avgWeightKg: 480,
    supportsMilkPlan: true,
    triageQuestions: [
      { id: 'off_feed', label: 'Not eating / stopped chewing cud' },
      { id: 'fever', label: 'High fever / shivering' },
      { id: 'milk_drop', label: 'Low milk yield or low fat %' },
      { id: 'udder_swollen', label: 'Hard/swollen udder or blood/flakes in milk' },
      { id: 'bloat', label: 'Swollen left abdomen / gas' },
      { id: 'heat_stress', label: 'Panting / tongue out / no wallowing water' },
      { id: 'hoof_mouth', label: 'Limping / mouth or foot ulcers' },
      { id: 'worms', label: 'Rough coat, thin body, or loose dung' },
    ],
    quickSymptoms: [
      'Buffalo panting heavily in summer heat and milk yield dropped by half',
      'Hard udder quarter with thick yellowish milk flakes',
      'Rough hair coat, weak body, eating mud and loose foul-smelling dung',
      'Swollen throat and high fever with difficulty breathing'
    ]
  },
  {
    id: 'goat',
    label: 'Goat (बकरी)',
    icon: '🐐',
    avgWeightKg: 35,
    supportsMilkPlan: true,
    triageQuestions: [
      { id: 'off_feed', label: 'Off feed / dull & isolated' },
      { id: 'fever', label: 'High fever / nasal or eye discharge' },
      { id: 'diarrhea', label: 'Watery diarrhea / soiled tail' },
      { id: 'bloat', label: 'Tight swollen stomach / crying in pain' },
      { id: 'mouth_sores', label: 'Sores inside mouth / scabs on lips' },
      { id: 'lameness', label: 'Limping / swollen hooves' },
      { id: 'milk_drop', label: 'Low milk for kids' },
    ],
    quickSymptoms: [
      'High fever, watery eyes, nasal discharge and severe watery diarrhea in goats',
      'Goat stomach swollen tight after eating grains or wet berseem',
      'Limping and foul smell between hooves during monsoon',
      'Pale gums, weakness and loose stools with worms'
    ]
  },
  {
    id: 'sheep',
    label: 'Sheep (भेड़)',
    icon: '🐑',
    avgWeightKg: 38,
    supportsMilkPlan: false,
    triageQuestions: [
      { id: 'off_feed', label: 'Stopped grazing / lagging behind flock' },
      { id: 'diarrhea', label: 'Loose watery or dark stools' },
      { id: 'lameness', label: 'Limping / rotten hoof smell' },
      { id: 'skin_itch', label: 'Wool loss / scratching / skin scabs' },
      { id: 'bloat', label: 'Distended belly / sudden weakness' },
      { id: 'fever', label: 'Fever / nasal mucus / coughing' },
    ],
    quickSymptoms: [
      'Sheep lagging behind flock, pale eyelids, bottle jaw swelling under chin',
      'Wool falling out in patches with intense itching and crusty skin',
      'Limping in wet muddy pasture with swollen rotting hooves'
    ]
  },
  {
    id: 'ox',
    label: 'Ox / Bull (बैल)',
    icon: '🐂',
    avgWeightKg: 500,
    supportsMilkPlan: false,
    triageQuestions: [
      { id: 'lameness', label: 'Limping / hoof crack or swelling' },
      { id: 'shoulder_gall', label: 'Swelling or wound on neck/shoulder (yoke gall)' },
      { id: 'off_feed', label: 'Not eating / tired after plowing' },
      { id: 'fever', label: 'Fever / dry nose / rapid breathing' },
      { id: 'hoof_mouth', label: 'Drooling saliva / ulcers on tongue or feet' },
      { id: 'bloat', label: 'Left belly swollen with gas' },
    ],
    quickSymptoms: [
      'Painful red swelling and open wound on ox neck from yoke friction',
      'Ox limping after field work with crack and swelling between hooves',
      'Sudden exhaustion, heavy breathing and refusal to walk in summer heat'
    ]
  },
  {
    id: 'hen',
    label: 'Hen / Poultry (मुर्गी)',
    icon: '🐔',
    avgWeightKg: 2,
    supportsMilkPlan: false,
    triageQuestions: [
      { id: 'droppings_blood', label: 'Bloody or greenish-white watery droppings' },
      { id: 'respiratory', label: 'Gasping, sneezing, coughing, or swollen face' },
      { id: 'comb_scabs', label: 'Dark scabs/warts on comb, wattles, or eyes' },
      { id: 'twisted_neck', label: 'Drooping wings, paralysis, or twisted neck' },
      { id: 'egg_drop', label: 'Sudden drop in egg laying / soft-shelled eggs' },
      { id: 'heat_stress', label: 'Open-mouth panting & wings spread in heat' },
    ],
    quickSymptoms: [
      'Hens passing greenish-white diarrhea, gasping and twisted neck',
      'Red bloody droppings and huddled weak chicks with ruffled feathers',
      'Wart-like scabs on hen comb and eyelids',
      'Hens laying fewer eggs with thin or soft shells in summer'
    ]
  }
];

const LIVESTOCK_DISEASES = [
  {
    id: 'mastitis',
    name: 'Mastitis (Thanela / Udder Infection)',
    species: ['cow', 'buffalo', 'goat'],
    severity: 'High',
    emergency_alert: false,
    keywords: ['mastitis', 'thanela', 'udder', 'teat', 'clot', 'clotted', 'flakes', 'watery milk', 'blood in milk', 'swollen udder', 'hot udder', 'painful udder', 'milk drop'],
    triage_flags: ['udder_swollen', 'milk_drop'],
    visual_cues: ['Red, swollen, tight or asymmetrical udder quarter', 'Milk shows clots, flakes, yellow pus, or pinkish blood tint'],
    xai_reasoning: 'Udder inflammation combined with altered milk texture (clots/watery) and sudden milk drop strongly points to bacterial udder infection (Mastitis).',
    immediate_first_aid: [
      'Milk the healthy quarters first and the affected quarter LAST into a separate bucket (never onto the floor).',
      'Strip out infected milk gently 3–4 times a day to remove bacterial toxins.',
      'Apply warm salt water fomentation (or cold compress if acutely hot/swollen) for 10 minutes twice daily.',
      'Keep the floor dry, clean, and lime-dusted; do not let the animal sit in wet dung right after milking.'
    ],
    why_this_treatment: 'Udder infections require local teat hygiene + systemic/intramammary vet antibiotics matched to the bacteria, along with pH-balancing mineral/udder care supplements to restore milk-producing alveoli.',
    vet_prescription_note: 'Veterinary Doctor Required for Antibiotics: A vet must perform a CMT (California Mastitis Test) and prescribe the exact intramammary tube / antibiotic injection. Discard milk from the treated quarter during the withdrawal period (typically 3–5 days).',
    recommended_product_ids: ['udder_care_spray', 'chelated_mineral_mix', 'liquid_calcium_tonic']
  },
  {
    id: 'bloat_tympany',
    name: 'Bloat / Tympany (Pet Phulna / Gas Accumulation)',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox'],
    severity: 'Critical',
    emergency_alert: true,
    keywords: ['bloat', 'tympany', 'gas', 'swollen belly', 'left side', 'drum', 'pet phulna', 'berseem', 'alfalfa', 'grain overload', 'breathing fast'],
    triage_flags: ['bloat', 'off_feed'],
    visual_cues: ['Visible bulging on the upper-left flank behind the ribs', 'Animal kicks belly, stretches neck, breathes rapidly with mouth open'],
    xai_reasoning: 'Rapid distension of the left flank after wet leguminous fodder (berseem/lucerne) or excess grain traps fermentation gas in the rumen, compressing the lungs.',
    immediate_first_aid: [
      'EMERGENCY: Stop all feed and water immediately.',
      'Keep the animal standing and walking slowly uphill (front legs higher than back legs) to ease pressure on lungs.',
      'Tie a smooth wooden stick (bit) across the mouth to encourage chewing and salivation/belching.',
      'Administer an anti-bloat simethicone/oil drench ONLY if the animal can swallow normally (never force liquid if choking or unconscious).'
    ],
    why_this_treatment: 'Frothy gas bubbles in the rumen must be broken down (surface-tension reducers + rumen motility buffers) while releasing pressure quickly before suffocation occurs.',
    vet_prescription_note: 'Call Vet Immediately (1962 / Local Vet): In severe bloat where the animal collapses or struggles to breathe, a veterinarian must pass a stomach tube or perform emergency trocarization.',
    recommended_product_ids: ['anti_bloat_rumen_tonic', 'liver_digestion_tonic']
  },
  {
    id: 'milk_fever',
    name: 'Milk Fever / Hypocalcemia (Calcium Crash After Calving)',
    species: ['cow', 'buffalo', 'goat'],
    severity: 'Critical',
    emergency_alert: true,
    keywords: ['milk fever', 'calcium', 'calving', 'calved', 'cannot stand', 'lying down', 'cold ears', 'neck bent', 's-shape', 'paralysis', 'weakness after birth'],
    triage_flags: ['recent_calving', 'milk_drop'],
    visual_cues: ['Animal lying on brisket with head turned back toward flank (S-curve neck)', 'Cold ears and skin, dilated pupils, unable to rise within 72h of calving'],
    xai_reasoning: 'High milk start right after calving drains blood calcium faster than bones/intestines can replace it, paralyzing muscles.',
    immediate_first_aid: [
      'URGENT: Do NOT force the animal to stand or drench liquid down its throat if it is drowsy (high risk of choking into lungs!).',
      'Prop the animal upright on its brisket using gunny bags/straw bales so it does not roll flat on its side and develop bloat.',
      'Keep the animal warm with a blanket/jute sack and massage its legs gently.'
    ],
    why_this_treatment: 'Only rapid intravenous calcium borogluconate restores nerve-muscle firing immediately; oral calcium gels and Vitamin D3/calcium tonics prevent relapse once the animal can swallow.',
    vet_prescription_note: 'Immediate Vet IV Drip Needed: Call a veterinarian urgently for slow IV Calcium Borogluconate. Do NOT attempt IV injection without a vet—rapid IV calcium can stop the heart.',
    recommended_product_ids: ['liquid_calcium_tonic', 'chelated_mineral_mix']
  },
  {
    id: 'fmd',
    name: 'Foot & Mouth Disease (FMD / Muh-Khur)',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox'],
    severity: 'Critical',
    emergency_alert: true,
    keywords: ['fmd', 'muhkhur', 'muh khur', 'drooling', 'saliva', 'mouth blister', 'tongue ulcer', 'hoof blister', 'foot ulcer', 'limping', 'smacking lips'],
    triage_flags: ['hoof_mouth', 'fever', 'lameness', 'milk_drop'],
    visual_cues: ['Long strings of thick foamy saliva hanging from mouth', 'Raw red ulcers on gums/tongue and sores between the claws of hooves'],
    xai_reasoning: 'Simultaneous fever, ropey salivation, oral blisters, and hoof lesions indicate highly contagious viral Foot & Mouth Disease.',
    immediate_first_aid: [
      'ISOLATE the sick animal immediately away from healthy stock; do not share water troughs or milkers.',
      'Wash mouth ulcers gently 2–3 times daily with mild potassium permanganate (KMnO4 light pink) solution or alum + borax-glycerine.',
      'Wash hooves with 1% copper sulphate or weak antiseptic, keep feet on dry clean bedding, and apply herbal fly-repellent wound spray to prevent maggots.',
      'Offer soft mash, rice gruel, and tender green grass (dry hard straw hurts mouth ulcers).'
    ],
    why_this_treatment: 'Because FMD is viral, care focuses on preventing secondary bacterial infections in raw sores, stopping maggot flies, relieving fever/pain, and maintaining soft nutrition until lesions heal in 10–14 days.',
    vet_prescription_note: 'Report & Consult Vet: Ask your veterinary officer for pain/fever relief and antibiotic cover for secondary hoof infection. Vaccinate healthy animals in the village every 6 months under Govt NADCP.',
    recommended_product_ids: ['herbal_wound_tick_spray', 'chelated_mineral_mix', 'liver_digestion_tonic']
  },
  {
    id: 'lsd',
    name: 'Lumpy Skin Disease (LSD / Skin Nodules)',
    species: ['cow', 'buffalo', 'ox'],
    severity: 'High',
    emergency_alert: false,
    keywords: ['lumpy', 'lsd', 'nodule', 'lump', 'bumps on skin', 'skin swelling', 'gath', 'flies', 'mosquito', 'fever lumps'],
    triage_flags: ['skin_nodules', 'fever', 'off_feed'],
    visual_cues: ['Firm round raised skin nodules (2–5 cm) across neck, back, udder, and legs', 'Swollen brisket/legs, watery eyes and nasal discharge'],
    xai_reasoning: 'Firm circular cutaneous nodules accompanied by fever and vector exposure (flies/ticks) are hallmark signs of Lumpy Skin Disease.',
    immediate_first_aid: [
      'Quarantine the animal inside a mosquito/fly-netted clean shed immediately.',
      'Apply neem/herbal fly-repellent & antiseptic spray on burst nodules so maggots do not infest open wounds.',
      'Give easily digestible soft green fodder, jaggery water, and immunity-boosting mineral supplements.'
    ],
    why_this_treatment: 'LSD is viral—there is no direct anti-viral cure; immunity support, fever control, and preventing secondary skin wound infection are what save the animal and restore milk.',
    vet_prescription_note: 'Consult Vet for Fever & Secondary Infection Control: Your vet may prescribe anti-inflammatories and antibiotics if nodules rupture and get infected. Ask about Goat Pox / Lumpi-ProVac vaccination for healthy cattle.',
    recommended_product_ids: ['herbal_wound_tick_spray', 'chelated_mineral_mix', 'liver_digestion_tonic']
  },
  {
    id: 'parasites_worms',
    name: 'Internal Worms & Tick/Ectoparasite Load',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox'],
    severity: 'Medium',
    emergency_alert: false,
    keywords: ['worm', 'worms', 'keede', 'tick', 'ticks', 'chichadi', 'lice', 'thin', 'weak', 'rough coat', 'pale eyes', 'bottle jaw', 'eating mud', 'loose dung', 'diarrhea'],
    triage_flags: ['worms', 'diarrhea', 'skin_nodules'],
    visual_cues: ['Visible ticks around ears/udder/tail, dull rough hair, pale inner eyelid, swelling under jaw (bottle jaw)'],
    xai_reasoning: 'Poor weight gain, rough coat, pale mucous membranes, and ticks/loose dung show parasites stealing nutrients and blood, directly cutting milk yield.',
    immediate_first_aid: [
      'Separate severely tick-infested animals and clean shed cracks with lime/disinfectant.',
      'Deworm on an empty stomach early morning using exact body-weight dosing.',
      'After deworming, support recovery with liver tonic and mineral mixture for 15 days.'
    ],
    why_this_treatment: 'Removing gut worms and blood-sucking ticks stops nutrient theft and anemia, allowing feed conversion and milk production to rebound within 2–3 weeks.',
    vet_prescription_note: 'Check Pregnancy & Weight Before Deworming: Some dewormers (like Albendazole) should be avoided in early pregnancy—verify pregnancy safety and exact mg/kg weight dose with a vet or pharmacist.',
    recommended_product_ids: ['broad_spectrum_dewormer', 'herbal_wound_tick_spray', 'liver_digestion_tonic', 'chelated_mineral_mix']
  },
  {
    id: 'heat_stress_milk_drop',
    name: 'Heat Stress & Nutritional Milk Drop',
    species: ['cow', 'buffalo', 'goat', 'ox', 'hen'],
    severity: 'Medium',
    emergency_alert: false,
    keywords: ['low milk', 'less milk', 'milk drop', 'doodh kam', 'heat', 'summer', 'panting', 'hot weather', 'not giving milk', 'weak', 'mineral'],
    triage_flags: ['heat_stress', 'milk_drop'],
    visual_cues: ['Open-mouth panting, standing in sun, reduced midday feed intake, dry skin'],
    xai_reasoning: 'High temperature-humidity index or inadequate water/mineral balance causes animals to divert energy from milk/egg production to cooling.',
    immediate_first_aid: [
      'Provide cool clean drinking water 24x7 (60–90L/day for dairy cow/buffalo; 80L+ during peak summer).',
      'Give shade, fan/mist cooling, and wet gunny bags on roof; let buffaloes wallow or bathe twice daily.',
      'Shift 60% of feeding to cooler early morning and night hours.'
    ],
    why_this_treatment: 'Replacing lost electrolytes, Sodium/Potassium, and trace minerals (Zinc, Cobalt, Bypass Fat) restores rumen fermentation and milk synthesis without drugs.',
    vet_prescription_note: 'Safe Nutritional Management: If milk remains low even after 7 days of cooling and balanced ration, ask a vet to run a subclinical mastitis check.',
    recommended_product_ids: ['chelated_mineral_mix', 'liquid_calcium_tonic', 'probiotic_rumen_booster']
  },
  {
    id: 'ppr_goat_sheep',
    name: 'PPR / Enteric Fever (Goat & Sheep Respiratory-Diarrhea Complex)',
    species: ['goat', 'sheep'],
    severity: 'Critical',
    emergency_alert: true,
    keywords: ['ppr', 'goat plague', 'nasal discharge', 'watery eyes', 'mouth sores', 'watery diarrhea', 'soiled tail', 'goat fever', 'coughing goat'],
    triage_flags: ['fever', 'diarrhea', 'mouth_sores', 'off_feed'],
    visual_cues: ['Crusty discharge around eyes and nose, necrotic sores on gums, severe watery diarrhea staining hindlegs'],
    xai_reasoning: 'High fever paired with ocular/nasal discharge, oral lesions, and profuse diarrhea in goats/sheep is classic for Peste des Petits Ruminants (PPR).',
    immediate_first_aid: [
      'URGENT: Separate sick goats/sheep immediately from the rest of the flock.',
      'Prevent dehydration deaths using oral rehydration solution (ORS / electrolyte + clean lukewarm water) every 2–3 hours.',
      'Wipe eyes and nostrils gently with warm clean cloth and offer soft gruel/leaves.'
    ],
    why_this_treatment: 'Dehydration and secondary pneumonia kill small ruminants rapidly; aggressive hydration + vet-prescribed antibiotic cover for secondary lung/gut bacteria is critical.',
    vet_prescription_note: 'Urgent Vet Needed: Consult a vet immediately for injectable fluids/antibiotics. Vaccinate healthy goats/sheep annually against PPR (free/subsidized at Govt Veterinary Hospitals).',
    recommended_product_ids: ['probiotic_rumen_booster', 'liver_digestion_tonic']
  },
  {
    id: 'foot_rot_lameness',
    name: 'Foot Rot / Hoof Infection & Yoke Gall',
    species: ['ox', 'sheep', 'goat', 'cow', 'buffalo'],
    severity: 'Medium',
    emergency_alert: false,
    keywords: ['limping', 'lame', 'hoof', 'foot rot', 'yoke', 'shoulder', 'neck swelling', 'gall', 'wound', 'field work', 'mud'],
    triage_flags: ['lameness', 'shoulder_gall'],
    visual_cues: ['Swelling/crack between hooves with foul odor, or red inflamed lump/chafe on ox neck/shoulder'],
    xai_reasoning: 'Wet muddy standing or heavy yoke friction causes bacterial hoof rot or painful tissue inflammation on working animals.',
    immediate_first_aid: [
      'Give complete rest from plowing/cart work until swelling and pain subside.',
      'For hooves: wash thoroughly, trim loose dead horn carefully, soak foot in 5% copper sulphate or zinc sulphate footbath, and keep on dry straw.',
      'For yoke gall: apply cold pack in first 24h then warm salt fomentation + soothing antiseptic wound ointment; pad the yoke smoothly before future work.'
    ],
    why_this_treatment: 'Dry hygiene + topical astringent/antiseptic dressing clears anaerobic hoof bacteria and heals chafed neck tissues without worsening deep abscesses.',
    vet_prescription_note: 'Vet Check for Deep Pus/Fever: If the animal has fever or pus-filled abscess, a vet should drain it cleanly and prescribe anti-inflammatory/antibiotic care.',
    recommended_product_ids: ['herbal_wound_tick_spray', 'chelated_mineral_mix']
  },
  {
    id: 'ranikhet_poultry',
    name: 'Ranikhet (Newcastle Disease) / Viral Poultry Outbreak',
    species: ['hen'],
    severity: 'Critical',
    emergency_alert: true,
    keywords: ['ranikhet', 'newcastle', 'twisted neck', 'drooping wings', 'paralysis', 'greenish diarrhea', 'gasping hen', 'sudden death', 'poultry'],
    triage_flags: ['twisted_neck', 'respiratory', 'droppings_blood'],
    visual_cues: ['Greenish-white watery droppings, gasping breath, twisted neck (torticollis) or paralyzed wings/legs'],
    xai_reasoning: 'Neurological signs (twisted neck/paralysis) plus respiratory gasping and greenish diarrhea in hens strongly indicate Ranikhet (Newcastle Disease).',
    immediate_first_aid: [
      'ISOLATE sick birds immediately from the rest of the flock; burn or deep-bury dead birds.',
      'Disinfect coop, feeders, and drinkers with bleaching powder/lime; restrict visitors.',
      'Give clean water with poultry electrolytes and Vitamin E/C/B-complex to support surviving birds.'
    ],
    why_this_treatment: 'Viral diseases have no direct cure; biosecurity, electrolyte hydration, and Lasota/R2B vaccination of healthy flocks are the only effective protection.',
    vet_prescription_note: 'Contact Local Poultry Vet Officer: Confirm outbreak and vaccinate healthy birds in surrounding coops immediately.',
    recommended_product_ids: ['poultry_electrolyte_booster']
  },
  {
    id: 'coccidiosis_poultry',
    name: 'Coccidiosis / Fowl Pox (Poultry)',
    species: ['hen'],
    severity: 'High',
    emergency_alert: false,
    keywords: ['bloody droppings', 'red stool', 'coccidiosis', 'huddled chicks', 'ruffled feathers', 'fowl pox', 'comb scabs', 'wart on comb', 'eye scab', 'soft egg', 'egg drop'],
    triage_flags: ['droppings_blood', 'comb_scabs', 'egg_drop'],
    visual_cues: ['Blood-stained droppings with ruffled huddled chicks, OR dark warty scabs on comb, wattles, and eyelids'],
    xai_reasoning: 'Bloody droppings point to intestinal Coccidiosis in damp litter, while raised scabs on comb/eyelids indicate mosquito-borne Fowl Pox.',
    immediate_first_aid: [
      'Replace wet/caked poultry litter immediately with dry sawdust or paddy husk.',
      'For comb scabs (Fowl Pox): never peel scabs forcefully (causes bleeding); dab gently with dilute iodine/glycerine or turmeric-neem oil and control mosquitoes.',
      'Provide clean water with vitamins/electrolytes and balanced calcium grit for laying hens.'
    ],
    why_this_treatment: 'Dry litter breaks the coccidia life cycle; anticoccidial treatment (Amprolium/Sulfa via vet) stops gut bleeding while vitamins rebuild bird strength.',
    vet_prescription_note: 'Vet Guidance for Flock Water Medication: Ask a poultry vet for exact Amprolium water dosage (for bloody droppings) and Fowl Pox vaccination schedule.',
    recommended_product_ids: ['poultry_electrolyte_booster', 'herbal_wound_tick_spray']
  }
];

const LIVESTOCK_BREEDS = [
  // Cows
  {
    id: 'gir',
    name: 'Gir Cow',
    species: 'cow',
    origin: 'Gujarat (Kathiawar / Gir Forests)',
    coat_color: 'Reddish-brown to speckled white & red',
    horn_shape: 'Curved backward and upward like a half-moon',
    ear_type: 'Long, pendulous, curled-leaf ears',
    visual_markers: ['Domed broad forehead', 'Long drooping curled ears', 'Half-moon curved horns', 'Red/spotted coat'],
    yield_metric: '10–16 L/day (2,100–3,200 L/lactation)',
    fat_percent: '4.5% – 5.2% (A2 Milk)',
    heat_tolerance: 'Very High',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low–Medium',
    best_climates: ['hot_dry', 'moderate'],
    ideal_for: ['a2_fat', 'milk_volume'],
    feed_requirement: 'Moderate (thrives on Indian green + dry fodder)',
    summary: 'One of India’s premier indigenous dairy breeds. Produces high-value A2 milk, tolerates extreme heat, and resists ticks and tropical diseases.',
    mistake_warning: null
  },
  {
    id: 'sahiwal',
    name: 'Sahiwal Cow',
    species: 'cow',
    origin: 'Punjab / Haryana Border',
    coat_color: 'Reddish-dun to pale red, loose dewlap skin',
    horn_shape: 'Short, thick, stumpy horns',
    ear_type: 'Medium drooping ears',
    visual_markers: ['Loose hanging dewlap & skin', 'Reddish-brown smooth coat', 'Short stumpy horns', 'Calm temperament'],
    yield_metric: '12–18 L/day (2,300–3,500 L/lactation)',
    fat_percent: '4.6% – 5.0% (A2 Milk)',
    heat_tolerance: 'Very High',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low–Medium',
    best_climates: ['hot_dry', 'moderate'],
    ideal_for: ['a2_fat', 'milk_volume'],
    feed_requirement: 'Moderate (good feed-to-milk efficiency)',
    summary: 'Highest-milking indigenous zebu cow breed in India. Ideal for farmers wanting strong milk yield without exotic cooling expenses.',
    mistake_warning: null
  },
  {
    id: 'red_sindhi',
    name: 'Red Sindhi Cow',
    species: 'cow',
    origin: 'Sindh / Rajasthan / Coastal Farms',
    coat_color: 'Deep mahogany red uniform coat',
    horn_shape: 'Thick short curved upward',
    ear_type: 'Medium drooping ears',
    visual_markers: ['Compact sturdy frame', 'Deep uniform mahogany red coat', 'Darker shading on shoulders'],
    yield_metric: '8–14 L/day (1,800–2,600 L/lactation)',
    fat_percent: '4.5% – 5.0% (A2 Milk)',
    heat_tolerance: 'Extreme',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'humid_coastal'],
    ideal_for: ['a2_fat'],
    feed_requirement: 'Low–Moderate (survives sparse grazing)',
    summary: 'Tough, compact deep-red indigenous dairy breed suited for hot dry and humid coastal villages.',
    mistake_warning: null
  },
  {
    id: 'tharparkar',
    name: 'Tharparkar Cow',
    species: 'cow',
    origin: 'Thar Desert (Rajasthan / Kutch)',
    coat_color: 'White to light silver-grey coat',
    horn_shape: 'Medium lyre/upward curved',
    ear_type: 'Medium semi-pendulous ears',
    visual_markers: ['Pure white to light grey coat', 'Black switch of tail', 'Drought & heat hardy'],
    yield_metric: '9–14 L/day (1,800–2,800 L/lactation)',
    fat_percent: '4.4% – 4.9% (A2 Milk)',
    heat_tolerance: 'Extreme',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry'],
    ideal_for: ['a2_fat', 'draught_work'],
    feed_requirement: 'Low (thrives in arid desert fodder)',
    summary: 'Premier white/grey desert dual-purpose A2 dairy breed built for extreme Rajasthan heat.',
    mistake_warning: null
  },
  {
    id: 'kankrej',
    name: 'Kankrej Cow',
    species: 'cow',
    origin: 'Gujarat / Southern Rajasthan',
    coat_color: 'Silver-grey to iron-grey (darker shoulders)',
    horn_shape: 'Large thick lyre-shaped curved horns',
    ear_type: 'Large drooping ears',
    visual_markers: ['Large heavy lyre-shaped horns', 'Silver-grey muscular coat', 'High-stepping brisk gait'],
    yield_metric: '8–12 L/day + strong draught bullocks',
    fat_percent: '4.6% – 5.0% (A2 Milk)',
    heat_tolerance: 'Extreme',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low–Medium',
    best_climates: ['hot_dry', 'moderate'],
    ideal_for: ['a2_fat', 'draught_work'],
    feed_requirement: 'Low–Moderate',
    summary: 'Heaviest dual-purpose Indian zebu breed famous for thick lyre horns and disease resilience.',
    mistake_warning: null
  },
  {
    id: 'hf_cross',
    name: 'Holstein Friesian (HF) / HF Crossbred',
    species: 'cow',
    origin: 'Netherlands (Crossbred widely in India)',
    coat_color: 'Distinctive black & white patches (no hump in pure HF)',
    horn_shape: 'Short forward or dehorned',
    ear_type: 'Short upright/horizontal',
    visual_markers: ['Black and white patches', 'Large body frame & big udder', 'Flat back (little or no hump)'],
    yield_metric: '18–30+ L/day (4,000–6,500 L/lactation)',
    fat_percent: '3.5% – 4.0%',
    heat_tolerance: 'Low (Crossbred: Medium)',
    disease_resistance: 'Low–Medium (needs regular vet care)',
    maintenance_cost: 'High',
    best_climates: ['moderate', 'hilly_cool'],
    ideal_for: ['milk_volume'],
    feed_requirement: 'High (needs rich green fodder, concentrates, fans/misters)',
    summary: 'Maximum milk volume breed for commercial dairy farms with cooling infrastructure, clean water, and balanced concentrate feed.',
    mistake_warning: 'Avoid pure HF in hot, dry regions or low budgets—heat stress and mastitis can sharply reduce profit compared to Sahiwal/Gir or 50% HF cross.'
  },
  {
    id: 'jersey_cross',
    name: 'Jersey Crossbred',
    species: 'cow',
    origin: 'Jersey Island (Crossbred for Indian farms)',
    coat_color: 'Light fawn / golden brown with darker face & black muzzle',
    horn_shape: 'Small inward curved',
    ear_type: 'Short alert ears',
    visual_markers: ['Fawn/light brown coat', 'Dished forehead & large dark eyes', 'Compact dairy frame'],
    yield_metric: '14–22 L/day (3,200–4,500 L/lactation)',
    fat_percent: '4.8% – 5.4%',
    heat_tolerance: 'Medium (better than HF)',
    disease_resistance: 'Medium',
    maintenance_cost: 'Medium',
    best_climates: ['moderate', 'hilly_cool', 'humid_coastal'],
    ideal_for: ['milk_volume', 'a2_fat'],
    feed_requirement: 'Medium–High (smaller body eats less than HF)',
    summary: 'Compact high-fat dairy breed—gives rich milk with lower feed intake than HF and adapts better to hilly and coastal areas.',
    mistake_warning: null
  },

  // Buffaloes
  {
    id: 'murrah',
    name: 'Murrah Buffalo',
    species: 'buffalo',
    origin: 'Haryana & Punjab (Rohtak, Hisar, Jind)',
    coat_color: 'Jet black skin (white switch on tail sometimes)',
    horn_shape: 'Tightly coiled spiral horns ("Jalebi" shape)',
    ear_type: 'Short, thin alert ears',
    visual_markers: ['Jet black body', 'Tightly curled spiral horns', 'Broad deep dairy hindquarters'],
    yield_metric: '14–22 L/day (2,200–3,200 L/lactation)',
    fat_percent: '7.0% – 8.0%',
    heat_tolerance: 'Medium–High (needs daily bathing/shade)',
    disease_resistance: 'High',
    maintenance_cost: 'Medium',
    best_climates: ['moderate', 'hot_dry'],
    ideal_for: ['milk_volume', 'a2_fat'],
    feed_requirement: 'Medium–High (thrives on wheat/paddy straw + green fodder + khal)',
    summary: 'The "Black Gold" of Indian dairy. Highest milk and butterfat earner among buffaloes, commanding top dairy cooperative rates.',
    mistake_warning: null
  },
  {
    id: 'jaffarabadi',
    name: 'Jaffarabadi Buffalo',
    species: 'buffalo',
    origin: 'Gujarat (Saurashtra / Gir)',
    coat_color: 'Heavy black body',
    horn_shape: 'Heavy broad horns drooping downward then curling up at tips',
    ear_type: 'Medium drooping',
    visual_markers: ['Massive heavy frame', 'Prominent bulging forehead', 'Broad downward-sweeping horns'],
    yield_metric: '12–18 L/day',
    fat_percent: '7.5% – 8.5% (very rich ghee yield)',
    heat_tolerance: 'High',
    disease_resistance: 'High',
    maintenance_cost: 'Medium–High (eats more bulk)',
    best_climates: ['hot_dry', 'humid_coastal'],
    ideal_for: ['a2_fat'],
    feed_requirement: 'High roughage capacity',
    summary: 'Heaviest Indian buffalo breed with ultra-high milk fat, ideal for ghee/khoya production.',
    mistake_warning: null
  },
  {
    id: 'surti',
    name: 'Surti / Mehsana Buffalo',
    species: 'buffalo',
    origin: 'Gujarat (Kaira / Baroda / Mehsana)',
    coat_color: 'Rusty brown to silver-grey or black',
    horn_shape: 'Sickle-shaped medium flat horns',
    ear_type: 'Medium',
    visual_markers: ['Medium compact size', 'Sickle-shaped flat horns', 'Two white collar bands under jaw/brisket (Surti)'],
    yield_metric: '9–14 L/day',
    fat_percent: '7.0% – 7.8%',
    heat_tolerance: 'High',
    disease_resistance: 'High',
    maintenance_cost: 'Low–Medium',
    best_climates: ['hot_dry', 'humid_coastal', 'moderate'],
    ideal_for: ['a2_fat'],
    feed_requirement: 'Low–Medium (economical feeder)',
    summary: 'Economical medium-sized buffalo ideal for small & marginal farmers with limited fodder.',
    mistake_warning: null
  },
  {
    id: 'bhadawari',
    name: 'Bhadawari Buffalo',
    species: 'buffalo',
    origin: 'Uttar Pradesh / Madhya Pradesh (Agra / Etawah)',
    coat_color: 'Copper-brown to light ash-copper skin',
    horn_shape: 'Flat backward-sweeping horns curling inward',
    ear_type: 'Medium',
    visual_markers: ['Distinct copper-brown coat', 'Two white lines (Chevron) on lower neck', 'Highest butterfat %'],
    yield_metric: '6–10 L/day',
    fat_percent: '8.0% – 12.5% (Highest fat in India!)',
    heat_tolerance: 'Very High',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'moderate'],
    ideal_for: ['a2_fat'],
    feed_requirement: 'Low (survives coarse dryland grazing)',
    summary: 'Copper-colored hardy buffalo famous for world-record butterfat percentage (up to 12.5%) for ghee makers.',
    mistake_warning: null
  },

  // Goats
  {
    id: 'jamunapari',
    name: 'Jamunapari Goat',
    species: 'goat',
    origin: 'Uttar Pradesh (Etawah / Chambal)',
    coat_color: 'White with tan/red patches on head & neck',
    horn_shape: 'Short flat horns',
    ear_type: 'Very long, flat, drooping ears (25–30 cm)',
    visual_markers: ['Roman convex nose (parrot mouth)', 'Extra-long drooping ears', 'Long legs & thick thigh hair'],
    yield_metric: '2.0–3.0 L/day milk + 50–70 kg adult weight',
    fat_percent: '4.5% – 5.0%',
    heat_tolerance: 'High',
    disease_resistance: 'Medium–High',
    maintenance_cost: 'Medium',
    best_climates: ['hot_dry', 'moderate'],
    ideal_for: ['milk_volume', 'meat_breeding'],
    feed_requirement: 'Prefers browsing tree leaves & stall feeding',
    summary: 'India’s tallest dual-purpose dairy & meat goat breed.',
    mistake_warning: null
  },
  {
    id: 'osmanabadi',
    name: 'Osmanabadi Goat',
    species: 'goat',
    origin: 'Maharashtra (Osmanabad / Marathwada)',
    coat_color: 'Glossy solid black (tall hardy build)',
    horn_shape: 'Curved backward',
    ear_type: 'Medium drooping',
    visual_markers: ['Tall glossy black build', 'Medium drooping ears', 'High twinning rate'],
    yield_metric: '1.2–2.0 L/day + fast twin/triplet kidding',
    fat_percent: '4.3%',
    heat_tolerance: 'Very High',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'moderate', 'humid_coastal'],
    ideal_for: ['meat_breeding'],
    feed_requirement: 'Low (thrives on semi-grazing + dry fodder)',
    summary: 'Hardy commercial black meat & breeding goat—twins frequently and resists local weather.',
    mistake_warning: null
  },
  {
    id: 'sirohi',
    name: 'Sirohi Goat',
    species: 'goat',
    origin: 'Rajasthan (Sirohi / Ajmer)',
    coat_color: 'Brown/tan coat with light brown or white patches',
    horn_shape: 'Small upward-backward curved',
    ear_type: 'Flat leaf-like drooping ears',
    visual_markers: ['Spotted brown/tan & white coat', 'Compact deep body', 'Stall-feeding champion'],
    yield_metric: '1.0–1.8 L/day + 45–55 kg adult meat weight',
    fat_percent: '4.4%',
    heat_tolerance: 'Extreme',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'moderate'],
    ideal_for: ['meat_breeding'],
    feed_requirement: 'Low–Medium (ideal for commercial stall-fed goat farms)',
    summary: 'India’s #1 commercial stall-fed meat goat breed with fast weight gain and spotted brown coat.',
    mistake_warning: null
  },
  {
    id: 'black_bengal',
    name: 'Black Bengal Goat',
    species: 'goat',
    origin: 'West Bengal, Bihar, Odisha, Jharkhand',
    coat_color: 'Jet black (sometimes brown/grey), short glossy coat',
    horn_shape: 'Small',
    ear_type: 'Short upright/forward',
    visual_markers: ['Compact short-legged body', 'Short glossy black coat', 'Often 2–3 kids per birth'],
    yield_metric: 'Prolific meat breed (twins/triplets twice in 14 months)',
    fat_percent: 'N/A (Meat focus)',
    heat_tolerance: 'High',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['humid_coastal', 'moderate'],
    ideal_for: ['meat_breeding'],
    feed_requirement: 'Very Low',
    summary: 'Famous for premium meat quality, high skin value, and maximum kidding rate on minimal investment.',
    mistake_warning: null
  },

  // Sheep
  {
    id: 'nellore_sheep',
    name: 'Nellore Sheep',
    species: 'sheep',
    origin: 'Andhra Pradesh (Nellore / Prakasam)',
    coat_color: 'White (Palla), Red-brown (Jodipi/Dora) hairy coat',
    horn_shape: 'Curled in rams, polled in ewes',
    ear_type: 'Long drooping',
    visual_markers: ['Tallest sheep breed in India', 'Short hair coat (not thick wool)', 'Long slender legs'],
    yield_metric: 'Fast meat growth (35–45 kg adult)',
    fat_percent: 'Meat breed',
    heat_tolerance: 'Very High',
    disease_resistance: 'High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'humid_coastal'],
    ideal_for: ['meat_breeding'],
    feed_requirement: 'Low (grazing on field stubbles & grass)',
    summary: 'Tallest Indian meat sheep breed, ideally suited for southern and warm grazing zones.',
    mistake_warning: null
  },
  {
    id: 'deccani_marwari',
    name: 'Deccani Sheep',
    species: 'sheep',
    origin: 'Deccan Plateau (Maharashtra / Telangana / Karnataka)',
    coat_color: 'Black or dark grey coarse wool fleece',
    horn_shape: 'Polled or small curved',
    ear_type: 'Medium drooping',
    visual_markers: ['Dark/black coarse wool fleece', 'Medium sturdy frame', 'Drought-hardy hooves'],
    yield_metric: '28–38 kg meat + coarse wool',
    fat_percent: 'Dual meat & wool',
    heat_tolerance: 'Extreme',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'moderate'],
    ideal_for: ['meat_breeding'],
    feed_requirement: 'Very Low (migratory & dryland grazing)',
    summary: 'Extremely hardy dryland black-fleeced sheep surviving scarce fodder and long walks.',
    mistake_warning: null
  },
  {
    id: 'marwari_sheep',
    name: 'Marwari Sheep',
    species: 'sheep',
    origin: 'Marwar Region (Jodhpur / Barmer, Rajasthan)',
    coat_color: 'White wool body with distinct jet-black face',
    horn_shape: 'Polled',
    ear_type: 'Short–Medium',
    visual_markers: ['White fleece with black face', 'Long hardy legs', 'Desert migratory endurance'],
    yield_metric: '30–40 kg meat + 1.5–2 kg annual wool',
    fat_percent: 'Dual meat & carpet wool',
    heat_tolerance: 'Extreme',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry'],
    ideal_for: ['meat_breeding'],
    feed_requirement: 'Very Low',
    summary: 'Iconic black-faced Rajasthan desert sheep prized for hardiness and carpet-grade white wool.',
    mistake_warning: null
  },

  // Ox / Bull
  {
    id: 'ongole_ox',
    name: 'Ongole / Nellore Bull & Ox',
    species: 'ox',
    origin: 'Andhra Pradesh (Prakasam / Guntur)',
    coat_color: 'Glossy white with grey markings on neck/hump',
    horn_shape: 'Short stumpy horns growing outward/backward',
    ear_type: 'Medium drooping',
    visual_markers: ['Massive muscular white frame', 'Well-developed upright hump', 'Short thick stumpy horns'],
    yield_metric: 'Heavy-duty field plowing & cart hauling',
    fat_percent: 'Draught & Breeding',
    heat_tolerance: 'Very High',
    disease_resistance: 'Very High',
    maintenance_cost: 'Medium',
    best_climates: ['hot_dry', 'humid_coastal', 'moderate'],
    ideal_for: ['draught_work'],
    feed_requirement: 'Medium–High during heavy work season',
    summary: 'World-renowned heavy draught & breeding bull—immense stamina in black cotton soil plowing.',
    mistake_warning: null
  },
  {
    id: 'kangayam_hallikar',
    name: 'Kangayam / Hallikar / Khillari Ox',
    species: 'ox',
    origin: 'Tamil Nadu / Karnataka / Maharashtra',
    coat_color: 'Steel grey / white with dark forequarters',
    horn_shape: 'Long sharp backward-then-upward curved horns',
    ear_type: 'Short pointed alert ears',
    visual_markers: ['Sleek athletic frame', 'Long sweeping pointed horns', 'Fast trotting stride'],
    yield_metric: 'Fast agile plowing & cart transport (8+ hrs stamina)',
    fat_percent: 'Premier Draught',
    heat_tolerance: 'Extreme',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low–Medium',
    best_climates: ['hot_dry', 'moderate'],
    ideal_for: ['draught_work'],
    feed_requirement: 'Low–Medium (hardy on dry crop residues)',
    summary: 'Fast, tireless indigenous draught oxen bred for dryland tillage and rural transport.',
    mistake_warning: null
  },

  // Hen / Poultry
  {
    id: 'kadaknath',
    name: 'Kadaknath (Kali Masi) Hen',
    species: 'hen',
    origin: 'Madhya Pradesh (Jhabua / Dhar)',
    coat_color: 'Jet black feathers, black comb, black skin & black meat',
    horn_shape: 'N/A',
    ear_type: 'Black/bluish earlobes',
    visual_markers: ['Black feathers with greenish sheen', 'Black comb, beak, and shanks', 'High-value black meat'],
    yield_metric: '80–110 eggs/year + ₹600–₹900/kg premium meat price',
    fat_percent: 'High protein, low cholesterol meat',
    heat_tolerance: 'Very High',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'moderate', 'humid_coastal'],
    ideal_for: ['meat_breeding', 'backyard_eggs'],
    feed_requirement: 'Low (excellent free-range forager)',
    summary: 'GI-tagged medicinal/premium native black poultry breed offering high profit per bird.',
    mistake_warning: null
  },
  {
    id: 'vanaraja_gramapriya',
    name: 'Vanaraja / Gramapriya (ICAR Backyard Dual)',
    species: 'hen',
    origin: 'ICAR–Directorate of Poultry Research, Hyderabad',
    coat_color: 'Multicoloured brown/black/barred plumage (blends from predators)',
    horn_shape: 'N/A',
    ear_type: 'Red comb & wattles',
    visual_markers: ['Colourful desi-look plumage', 'Long strong legs for free-range foraging', 'Large brown eggs'],
    yield_metric: '160–200 brown eggs/year + 2.2–3.0 kg meat',
    fat_percent: 'Backyard Dual Purpose',
    heat_tolerance: 'Very High',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'moderate', 'humid_coastal'],
    ideal_for: ['backyard_eggs', 'meat_breeding'],
    feed_requirement: 'Low (survives kitchen waste + insects + grain scratch)',
    summary: 'Best scientific backyard poultry breed for farmers—looks like desi chicken, survives free-range, and lays 2x–3x more eggs than local hens.',
    mistake_warning: null
  },
  {
    id: 'white_leghorn',
    name: 'White Leghorn / Commercial Layer & Broiler',
    species: 'hen',
    origin: 'Commercial Poultry Farms across India',
    coat_color: 'Pure snow-white feathers with large bright red comb',
    horn_shape: 'N/A',
    ear_type: 'Bright red comb & white earlobes',
    visual_markers: ['Pure white plumage', 'Large bright red single comb', 'High-output egg/meat frame'],
    yield_metric: '280–310 white eggs/year (Layer) or 2.2 kg in 40 days (Broiler)',
    fat_percent: 'Commercial Egg / Meat',
    heat_tolerance: 'Medium (needs shed cooling in summer)',
    disease_resistance: 'Medium (needs strict vaccination schedule)',
    maintenance_cost: 'Medium–High',
    best_climates: ['moderate', 'humid_coastal'],
    ideal_for: ['backyard_eggs', 'meat_breeding'],
    feed_requirement: 'High (balanced poultry mash/crumble)',
    summary: 'Maximum commercial egg/broiler producer requiring balanced commercial feed and scheduled Ranikhet/IBD vaccination.',
    mistake_warning: 'Not suited for free-range backyard scavenging—pure white plumage makes them easy prey and they need proper shed feeding.'
  },
  {
    id: 'aseel',
    name: 'Aseel (Desi Heritage Meat & Dual Breed)',
    species: 'hen',
    origin: 'Andhra Pradesh / Telangana / Chhattisgarh / UP',
    coat_color: 'Rich reddish-brown, black-red, or mottled dark plumage',
    horn_shape: 'N/A',
    ear_type: 'Small pea comb & muscular upright posture',
    visual_markers: ['Tall upright muscular stance', 'Small pea comb & strong curved beak', 'Heavy bone & premium desi meat'],
    yield_metric: '60–90 eggs/year + 3.0–4.5 kg premium desi meat',
    fat_percent: 'High-value Desi Meat',
    heat_tolerance: 'Extreme',
    disease_resistance: 'Very High',
    maintenance_cost: 'Low',
    best_climates: ['hot_dry', 'moderate', 'humid_coastal'],
    ideal_for: ['meat_breeding'],
    feed_requirement: 'Low (hardy scavenger)',
    summary: 'Iconic tall, muscular Indian heritage poultry breed fetching top rural market prices for meat quality.',
    mistake_warning: null
  }
];

const LIVESTOCK_PRODUCTS = [
  {
    id: 'chelated_mineral_mix',
    name: 'Chelated Area-Specific Mineral Mixture (Milk & Fertility Booster)',
    category: 'milk_nutrition',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox'],
    requires_vet_approval: false,
    unit: '1 kg / 5 kg Pack',
    brand: 'NDDB / Agrimin Forte / Virbac',
    mrp: 320,
    price: 245,
    dosage_guide: 'Cow/Buffalo/Ox: 50g daily mixed in feed; Goat/Sheep: 10–15g daily.',
    why_used: 'Supplies bio-available Zinc, Copper, Cobalt, Calcium & Phosphorus that directly build milk synthesis enzymes and prevent silent heat/infertility.',
    description: 'Essential daily mineral supplement to boost milk yield by 10–20%, improve fat %, and strengthen hoof & immunity health.'
  },
  {
    id: 'liquid_calcium_tonic',
    name: 'Chelated Liquid Calcium + Vitamin D3 & B12 Milk Tonic',
    category: 'milk_nutrition',
    species: ['cow', 'buffalo', 'goat'],
    requires_vet_approval: false,
    unit: '1 Litre Bottle',
    brand: 'Ostovet Forte / Calshakti / Intas',
    mrp: 390,
    price: 295,
    dosage_guide: 'Cow/Buffalo: 100 ml daily orally; Goat: 20 ml daily for 10–15 days.',
    why_used: 'Replenishes calcium drained by heavy milk production and supports post-calving recovery and udder strength.',
    description: 'Fast-absorbing oral calcium + Vitamin D3 + B12 tonic for lactating cows, buffaloes, and dairy goats.'
  },
  {
    id: 'probiotic_rumen_booster',
    name: 'Rumen Probiotic Yeast + Bypass Fat Milk Booster',
    category: 'milk_nutrition',
    species: ['cow', 'buffalo', 'goat', 'sheep'],
    requires_vet_approval: false,
    unit: '1 kg Bucket',
    brand: 'Himalaya / Ecotas / Kisan Dairy',
    mrp: 450,
    price: 340,
    dosage_guide: 'Cow/Buffalo: 50–100g daily in concentrate; Goat/Sheep: 10g daily.',
    why_used: 'Live yeast stabilizes rumen pH for better fodder digestion while bypass fat increases milk volume and SNF/fat % without overheating.',
    description: 'Restores appetite after illness or heat stress and raises daily milk yield & fat percentage safely.'
  },
  {
    id: 'udder_care_spray',
    name: 'Herbal Udder Care & Post-Milking Teat Dip Shield',
    category: 'topical_care',
    species: ['cow', 'buffalo', 'goat'],
    requires_vet_approval: false,
    unit: '200 ml Spray + Gel',
    brand: 'Mastilep / Himalaya / VetCare',
    mrp: 280,
    price: 215,
    dosage_guide: 'Wash udder, dry cleanly, apply/spray gently after every milking.',
    why_used: 'Seals the open teat canal after milking and reduces surface udder inflammation and bacterial entry.',
    description: 'Non-antibiotic herbal anti-inflammatory udder gel & antiseptic teat dip (zero milk residue).'
  },
  {
    id: 'herbal_wound_tick_spray',
    name: 'Herbal Maggot-Repellent Wound, FMD Foot & Tick Spray',
    category: 'topical_care',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox', 'hen'],
    requires_vet_approval: false,
    unit: '250 ml Spray Can',
    brand: 'Topicure / Scavon / Lorexane',
    mrp: 260,
    price: 195,
    dosage_guide: 'Clean wound/hoof/yoke gall and spray 2 times daily until healed.',
    why_used: 'Kills flies/maggots, repels ticks, and promotes fast tissue healing on LSD nodules, FMD hoof sores, and yoke galls.',
    description: 'Safe broad-spectrum herbal antiseptic spray for cuts, Lumpy Skin sores, FMD hooves, ticks, and poultry comb care.'
  },
  {
    id: 'liver_digestion_tonic',
    name: 'Herbal Liver, Appetite & Rumen Digestion Tonic',
    category: 'digestion_recovery',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox'],
    requires_vet_approval: false,
    unit: '1 Litre Bottle',
    brand: 'Liv.52 Protec / Brotone / Yakrifit',
    mrp: 310,
    price: 235,
    dosage_guide: 'Cow/Buffalo/Ox: 50 ml twice daily; Goat/Sheep: 15 ml twice daily.',
    why_used: 'Repairs liver sluggishness after worms, fever, or low-quality fodder so the animal eats well and converts feed into milk/strength.',
    description: 'Restores appetite, cures indigestion, and improves liver function post-deworming or illness.'
  },
  {
    id: 'anti_bloat_rumen_tonic',
    name: 'Simethicone & Herbal Anti-Bloat Gas Relief Suspension',
    category: 'digestion_recovery',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox'],
    requires_vet_approval: false,
    unit: '200 ml Emergency Bottle',
    brand: 'Bloatosil / Tympol / TimpanyCare',
    mrp: 180,
    price: 140,
    dosage_guide: 'Cow/Buffalo/Ox: 100 ml orally (ONLY if able to swallow); Goat/Sheep: 20–30 ml.',
    why_used: 'Breaks frothy gas bubbles in the rumen during early bloat before dangerous lung compression builds.',
    description: 'Must-have farm first-aid bottle for sudden mild/early gas & bloat from wet green fodder.'
  },
  {
    id: 'broad_spectrum_dewormer',
    name: 'Broad-Spectrum Livestock Dewormer Bolus (Weight-Guided)',
    category: 'parasite_control',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox'],
    requires_vet_approval: false,
    unit: '4 Bolus Strip',
    brand: 'Fenbendazole / Panacur Vet / SafeGuard',
    mrp: 160,
    price: 120,
    dosage_guide: '5–7.5 mg/kg body weight (~1 bolus 3g per 400 kg cow/buffalo; 1/10th–1/8th bolus for 35 kg goat). Pregnancy-safe Fenbendazole salt.',
    why_used: 'Clears roundworms, lungworms, and tapeworms stealing nutrition and lowering milk yield.',
    description: 'Pregnancy-safer Fenbendazole dewormer strip with clear species weight chart. Deworm every 3–4 months.'
  },
  {
    id: 'poultry_electrolyte_booster',
    name: 'Poultry Electro-Vit C + Calcium Egg & Immunity Booster',
    category: 'poultry_care',
    species: ['hen'],
    requires_vet_approval: false,
    unit: '500 g Water-Soluble Pack',
    brand: 'Vimeral / Electral-Vet / PoultryGrow',
    mrp: 290,
    price: 220,
    dosage_guide: 'Mix 1–2 g per 1 Litre of clean drinking water for 5–7 days.',
    why_used: 'Stops heat-stress mortality, strengthens eggshells, and supports bird recovery during viral/coccidial stress.',
    description: 'Water-soluble electrolytes, Vitamins A, D3, E, C & B-complex for layers, broilers, and desi backyard hens.'
  },
  {
    id: 'vet_antibiotic_advisory',
    name: 'Prescription Veterinary Antibiotic / Injection Protocol',
    category: 'vet_prescription',
    species: ['cow', 'buffalo', 'goat', 'sheep', 'ox', 'hen'],
    requires_vet_approval: true,
    unit: 'Vet Prescription Only',
    brand: 'Requires Licensed Veterinarian',
    mrp: 0,
    price: 0,
    dosage_guide: 'Calculated strictly by a veterinarian based on body weight (mg/kg), temperature, and disease culture.',
    why_used: 'Bacterial mastitis, pneumonia, PPR secondary infection, or severe fever require targeted vet antibiotics—self-dosing causes drug resistance and milk toxicity.',
    description: 'Cannot be ordered online without vet verification. Submit a Free Vet Callback Request to connect with a licensed vet or local Pashu Aushadhi store.'
  }
];

function analyzeLivestockHealth({ animalType = 'cow', symptoms = '', triageFlags = [], weightKg, hasPhoto = false }) {
  const species = animalType.toLowerCase();
  const text = (symptoms || '').toLowerCase();
  const flags = Array.isArray(triageFlags) ? triageFlags : [];

  const candidates = LIVESTOCK_DISEASES.filter(d => d.species.includes(species));

  const scored = candidates.map(d => {
    let score = 0;
    const matchedKeywords = [];
    const matchedFlags = [];

    for (const kw of d.keywords) {
      if (text.includes(kw)) {
        score += kw.includes(' ') ? 3 : 2;
        matchedKeywords.push(kw);
      }
    }

    for (const fl of d.triage_flags) {
      if (flags.includes(fl)) {
        score += 3;
        matchedFlags.push(fl);
      }
    }

    if (hasPhoto && (d.id === 'lsd' || d.id === 'fmd' || d.id === 'mastitis' || d.id === 'foot_rot_lameness' || d.id === 'coccidiosis_poultry')) {
      score += 1;
    }

    return { disease: d, score, matchedKeywords, matchedFlags };
  }).filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const animalMeta = ANIMAL_CATEGORIES.find(a => a.id === species) || ANIMAL_CATEGORIES[0];
  const resolvedWeight = Number(weightKg) > 0 ? Number(weightKg) : animalMeta.avgWeightKg;

  if (scored.length === 0) {
    // Safe fallback triage when description is vague or general
    return {
      animalType: species,
      animalLabel: animalMeta.label,
      resolvedWeightKg: resolvedWeight,
      confidence: 52,
      is_uncertain: true,
      emergency_alert: false,
      primary_condition: {
        id: 'general_triage',
        name: 'Unclear / General Health Stress (Needs Closer Observation)',
        severity: 'Medium',
        xai_reasoning: 'Not enough specific visual or symptom markers matched a single condition. Never give strong medicines blindly before checking temperature, appetite, and udder/dung status.',
        immediate_first_aid: [
          'Check rectal/body warmth (warm ears, dry muzzle) and whether the animal is chewing cud (rumination).',
          'Provide cool, clean drinking water and shade; withhold heavy grain if appetite is low.',
          'Observe dung/droppings and milk texture (check for clots, blood, or foul smell).',
          'Call Govt Veterinary Helpline 1962 (Mobile Veterinary Unit) or your local Pashu Chikitsalaya for physical exam.'
        ],
        why_this_treatment: 'Without confirmed fever or lesion signs, hydration, digestion support, and mineral balance are safe while a vet examines the animal.',
        vet_prescription_note: 'Do NOT inject antibiotics or painkillers without a vet check. Species-specific dosing depends on weight (' + resolvedWeight + ' kg).'
      },
      differential_conditions: [],
      matched_signals: [],
      recommended_products: LIVESTOCK_PRODUCTS.filter(p =>
        p.species.includes(species) && ['chelated_mineral_mix', 'liver_digestion_tonic', 'poultry_electrolyte_booster'].includes(p.id)
      )
    };
  }

  const top = scored[0];
  const maxPossible = 14;
  const confidence = Math.min(94, Math.max(58, Math.round(52 + (top.score / maxPossible) * 42)));

  const productIds = top.disease.recommended_product_ids || [];
  const recommended_products = LIVESTOCK_PRODUCTS.filter(
    p => productIds.includes(p.id) || (p.requires_vet_approval && (top.disease.severity === 'Critical' || top.disease.severity === 'High'))
  );

  return {
    animalType: species,
    animalLabel: animalMeta.label,
    resolvedWeightKg: resolvedWeight,
    confidence,
    is_uncertain: confidence < 65,
    emergency_alert: top.disease.emergency_alert,
    primary_condition: {
      id: top.disease.id,
      name: top.disease.name,
      severity: top.disease.severity,
      visual_cues: top.disease.visual_cues,
      xai_reasoning: top.disease.xai_reasoning,
      immediate_first_aid: top.disease.immediate_first_aid,
      why_this_treatment: top.disease.why_this_treatment,
      vet_prescription_note: top.disease.vet_prescription_note
    },
    differential_conditions: scored.slice(1, 3).map(item => ({
      id: item.disease.id,
      name: item.disease.name,
      severity: item.disease.severity,
      matched: [...item.matchedKeywords, ...item.matchedFlags]
    })),
    matched_signals: [...new Set([...top.matchedKeywords, ...top.matchedFlags])],
    recommended_products
  };
}

function calculateMilkRationPlan({
  animalType = 'cow',
  breed = 'Crossbred / Indigenous',
  currentMilkLiters = 6,
  lactationStage = 'mid', // early | mid | late | dry_pregnant
  bodyWeightKg = 400,
  greenFodderStatus = 'low', // sufficient | low | none
  waterAccess = 'limited', // unlimited | limited
  mineralGiven = false,
  dewormedRecently = false,
  season = 'summer' // summer | winter | monsoon
}) {
  const species = animalType.toLowerCase();
  const milk = Math.max(0, Number(currentMilkLiters) || 0);
  const weight = Math.max(20, Number(bodyWeightKg) || (species === 'buffalo' ? 480 : species === 'goat' ? 35 : 380));

  // Root-cause diagnostics for low milk
  const rootCauses = [];
  if (waterAccess !== 'unlimited') {
    rootCauses.push({
      title: 'Water Deficit (Milk is ~87% Water!)',
      impact: 'High',
      detail: species === 'goat'
        ? 'A milking goat needs 6–10 L of clean cool water daily; limited water cuts milk immediately by 15–25%.'
        : 'A lactating cow/buffalo needs 60–90 L of clean water every day (more in summer). Drinking only twice a day limits milk output.'
    });
  }
  if (greenFodderStatus !== 'sufficient') {
    rootCauses.push({
      title: 'Low Green Fodder / Protein Gap',
      impact: 'High',
      detail: 'Feeding only dry straw (bhusa) gives bulk without protein or Vitamin A. Green fodder (Berseem, Napier, Lucerne, Maize) is essential to push milk yield.'
    });
  }
  if (!mineralGiven) {
    rootCauses.push({
      title: 'Missing Mineral Mixture & Calcium Balance',
      impact: 'High',
      detail: 'Without 50g/day chelated mineral mixture (10–15g for goats), animals deplete bone calcium and suffer silent drop in milk volume and fat %.'
    });
  }
  if (!dewormedRecently) {
    rootCauses.push({
      title: 'Overdue Deworming (Hidden Nutrient Theft)',
      impact: 'Medium',
      detail: 'Internal gut worms steal 15–20% of digested feed nutrients. Deworm every 3–4 months (check pregnancy safety first).'
    });
  }
  if (season === 'summer') {
    rootCauses.push({
      title: 'Heat Stress Drop',
      impact: 'Medium',
      detail: 'High afternoon heat reduces feed intake by 20–30%. Feed 60% of ration early morning/night and provide shade + bathing.'
    });
  }
  if (lactationStage === 'late') {
    rootCauses.push({
      title: 'Natural Late-Lactation Decline',
      impact: 'Low',
      detail: 'After 7–8 months of calving, milk naturally tapers. Focus on body condition & mineral replenishment before dry period.'
    });
  }

  // Exact daily ration calculations (ICAR / NDDB Thumb Rules)
  let ration = {};
  if (species === 'goat') {
    const greenKg = (weight * 0.08).toFixed(1); // ~2.5-3.5 kg
    const dryKg = (weight * 0.02).toFixed(1); // ~0.7 kg
    const concentrateGrams = Math.round(250 + milk * 350);
    const waterLiters = Math.round(4 + milk * 2.5);
    ration = {
      green_fodder: `${greenKg} kg/day (Subabul, Neem, Berseem, or tender tree leaves)`,
      dry_fodder: `${dryKg} kg/day (Tur/Gram husk or chopped dry straw)`,
      concentrate_feed: `${concentrateGrams} g/day (Maize/barley crush + Mustard/Groundnut cake + Wheat bran)`,
      mineral_mixture: '15 g/day + 5 g iodized salt',
      clean_water: `${waterLiters} Litres/day (always accessible in shade)`
    };
  } else {
    // Cow or Buffalo thumb rule:
    // Maintenance concentrate = 1.5-2 kg + Production = 1 kg per 2.5 L milk (cow) or per 2.0 L milk (buffalo)
    const milkRatio = species === 'buffalo' ? 2.0 : 2.5;
    const maintConc = species === 'buffalo' ? 2.0 : 1.5;
    const extraDryStage = lactationStage === 'dry_pregnant' ? 1.5 : 0;
    const concentrateKg = (maintConc + (milk / milkRatio) + extraDryStage).toFixed(1);
    const greenKg = species === 'buffalo' ? Math.round(weight * 0.065) : Math.round(weight * 0.06);
    const dryKg = species === 'buffalo' ? Math.round(weight * 0.016) : Math.round(weight * 0.014);
    const waterLiters = Math.round(35 + milk * 3.5 + (season === 'summer' ? 15 : 0));

    ration = {
      green_fodder: `${greenKg}–${greenKg + 5} kg/day (Chaffed Napier / Maize / Berseem / Lucerne)`,
      dry_fodder: `${dryKg}–${dryKg + 2} kg/day (Wheat/Paddy straw mixed with green fodder)`,
      concentrate_feed: `${concentrateKg} kg/day divided into 2 milking meals (35% Maize/Barley + 30% Mustard/Cottonseed Khal + 32% Bran/Choker + 2% Mineral Mix + 1% Salt)`,
      mineral_mixture: '50 g/day Chelated Mineral Mix + 30 g salt',
      clean_water: `${waterLiters} Litres/day (keep fresh cool trough available 24x7)`
    };
  }

  const expectedBoost = species === 'goat'
    ? '+0.4 to +0.8 L/day within 14–21 days'
    : `+1.5 to +3.5 L/day (and +0.4% Fat) within 14–21 days`;

  return {
    animalType: species,
    breed,
    currentMilkLiters: milk,
    bodyWeightKg: weight,
    expected_improvement: expectedBoost,
    root_causes: rootCauses,
    daily_ration: ration,
    milk_boosting_instructions: [
      'Follow the 60:40 fodder rule — chop green + dry fodder together (kutty) so the animal eats both evenly instead of wasting straw.',
      'Feed half the concentrate meal 30 minutes BEFORE morning milking and half BEFORE evening milking.',
      'Never change fodder abruptly — transition over 5–7 days to prevent rumen upset or bloat.',
      'Add 100g soaked fenugreek (methi) / fennel or 50g bypass fat daily for high-yielding cows/buffaloes in early-mid lactation.',
      'Keep milking times fixed (exact 12-hour interval) and ensure calm, stress-free handling.'
    ],
    recommended_products: LIVESTOCK_PRODUCTS.filter(p =>
      p.species.includes(species) && ['chelated_mineral_mix', 'liquid_calcium_tonic', 'probiotic_rumen_booster', 'broad_spectrum_dewormer'].includes(p.id)
    )
  };
}

function analyzeOrRecommendBreeds({
  mode = 'recommend', // 'identify' | 'recommend'
  animalType = 'cow',
  visualDescription = '',
  coatColor = '',
  earType = '',
  hornShape = '',
  climate = 'hot_dry', // hot_dry | humid_coastal | moderate | hilly_cool
  budget = 'medium', // low | medium | high
  goal = 'milk_volume', // milk_volume | a2_fat | meat_breeding | draught_work | backyard_eggs
  fodder = 'moderate' // abundant | moderate | scarce
}) {
  const species = animalType.toLowerCase();
  const pool = LIVESTOCK_BREEDS.filter(b => b.species === species);

  if (mode === 'identify') {
    const query = `${visualDescription} ${coatColor} ${earType} ${hornShape}`.toLowerCase();
    const scored = pool.map(breed => {
      let score = 0;
      const matchedTraits = [];
      const searchable = [
        breed.name,
        breed.coat_color,
        breed.horn_shape,
        breed.ear_type,
        ...breed.visual_markers
      ].join(' ').toLowerCase();

      const words = query.split(/[\s,;]+/).filter(w => w.length > 2);
      for (const w of words) {
        if (searchable.includes(w)) {
          score += 2;
          matchedTraits.push(w);
        }
      }
      if (coatColor && breed.coat_color.toLowerCase().includes(coatColor.toLowerCase())) score += 4;
      if (earType && breed.ear_type.toLowerCase().includes(earType.toLowerCase())) score += 4;
      if (hornShape && breed.horn_shape.toLowerCase().includes(hornShape.toLowerCase())) score += 4;

      return { breed, score, matchedTraits: [...new Set(matchedTraits)] };
    }).sort((a, b) => b.score - a.score);

    const best = scored[0] || { breed: pool[0], score: 1, matchedTraits: [] };
    const confidence = Math.min(93, Math.max(62, 62 + best.score * 4));

    return {
      mode: 'identify',
      animalType: species,
      confidence,
      identified_breed: best.breed,
      matched_traits: best.matchedTraits,
      other_possibilities: scored.slice(1, 3).map(s => s.breed),
      recommendation_fit_note: best.breed.mistake_warning || `${best.breed.name} has ${best.breed.heat_tolerance} heat tolerance and ${best.breed.maintenance_cost} maintenance cost.`
    };
  }

  // Mode: Recommend best breed based on farm profile
  const ranked = pool.map(breed => {
    let score = 50;
    const reasons = [];

    if (breed.best_climates.includes(climate)) {
      score += 20;
      reasons.push(`Well-suited for ${climate.replace('_', ' & ')} climate`);
    } else {
      score -= 18;
    }

    if (breed.ideal_for.includes(goal)) {
      score += 20;
      reasons.push(`Matches your goal (${goal.replace('_', ' ')})`);
    }

    if (budget === 'low') {
      if (breed.maintenance_cost.includes('Low')) {
        score += 15;
        reasons.push('Low feed & veterinary upkeep fits small budget');
      } else if (breed.maintenance_cost === 'High') {
        score -= 25;
      }
    } else if (budget === 'medium') {
      if (!breed.maintenance_cost.includes('High')) score += 8;
    } else {
      score += 5;
    }

    if (fodder === 'scarce' && breed.maintenance_cost.includes('High')) {
      score -= 15;
    }

    return {
      ...breed,
      suitability_score: Math.min(98, Math.max(35, score)),
      fit_reasons: reasons.length > 0 ? reasons : [`Strong ${breed.disease_resistance} disease resistance`]
    };
  }).sort((a, b) => b.suitability_score - a.suitability_score);

  return {
    mode: 'recommend',
    animalType: species,
    farm_profile: { climate, budget, goal, fodder },
    top_recommendations: ranked.slice(0, 3),
    climate_mistake_alert: (species === 'cow' && climate === 'hot_dry' && budget !== 'high')
      ? 'Important Caution: Avoid pure Holstein Friesian (HF) cows in hot/dry villages on a small-medium budget—they suffer severe heat stress and mastitis. Indigenous Sahiwal / Gir or hardy Jersey crossbreeds are far more profitable.'
      : null
  };
}

module.exports = {
  ANIMAL_CATEGORIES,
  LIVESTOCK_DISEASES,
  LIVESTOCK_BREEDS,
  LIVESTOCK_PRODUCTS,
  analyzeLivestockHealth,
  calculateMilkRationPlan,
  analyzeOrRecommendBreeds
};
