// Authoritative Indian Farm Hardware, Borewell, Pipe & Irrigation Registry
// Covers standard spec benchmarks, trusted companies, best material type vs what to avoid, & Govt subsidies

const HARDWARE_ITEMS = [
  // ── 1. BOREWELL & MOTORS ──────────────────────────────────────────────────
  {
    id: 'submersible_5hp',
    category: 'Borewell & Motors',
    name: '5 HP Borewell Submersible Pump Set (V4/V6)',
    exactSpec: '3-Phase / V4–V6 • 15 to 25 Stages (for 250–450 ft depth)',
    unit: 'per pump set',
    marketPrice: { min: 21500, max: 32500 },
    mrpRange: { min: 26000, max: 39000 },
    recommendedCompanies: [
      { brand: 'CRI Pumps', why: 'High sand tolerance & widespread village mechanic spare availability' },
      { brand: 'Texmo / Taro', why: 'Best discharge in fluctuating low-voltage rural grids' },
      { brand: 'Kirloskar', why: 'Long-life heavy duty bearings & BEE 5-Star energy efficiency' },
      { brand: 'Lubi', why: 'Strong value-for-money V4/V6 borewell motors' }
    ],
    bestTypeToBuy: 'Pure 100% Copper Winding + Stainless Steel (SS-304) Impeller/Noryl Stages + BEE 5-Star Rated Motor',
    avoidTypeWarning: 'Avoid cheap unbranded Aluminium-winding motors—they overheat and burn coils quickly during rural low-voltage dips.',
    isiStandard: 'IS 8034 / BEE 5-Star',
    subsidyNote: 'Eligible under PM-KUSUM Solar Pump / State Micro-Irrigation power schemes when paired with GST bill.',
    fraudCheckTip: 'Check laser-etched serial plate on motor body & ask for copper winding guarantee card + GST invoice.',
    emoji: '⚙️'
  },
  {
    id: 'submersible_3hp',
    category: 'Borewell & Motors',
    name: '3 HP Borewell Submersible Pump Set (V4)',
    exactSpec: 'Single or 3-Phase • 10 to 16 Stages (for 150–260 ft depth)',
    unit: 'per pump set',
    marketPrice: { min: 14500, max: 22500 },
    mrpRange: { min: 17500, max: 27000 },
    recommendedCompanies: [
      { brand: 'Texmo / Taro', why: 'Runs reliably on 1-Phase rural power with high head lift' },
      { brand: 'CRI Pumps', why: 'Easy rewindable water-filled motor design' },
      { brand: 'Crompton / Kirloskar', why: 'Consistent water output & low power draw' }
    ],
    bestTypeToBuy: 'Water-Filled Rewindable Motor with Pure Copper Rotor/Stator & Built-in Thrust Bearing',
    avoidTypeWarning: 'Avoid oil-filled sealed throwaway units in deep sandy borewells if local mechanics cannot service them.',
    isiStandard: 'IS 8034',
    subsidyNote: 'Check state agriculture horticulture pump subsidies for 2–3 HP small farms.',
    fraudCheckTip: 'Verify stage count matches your borewell depth before lowering—under-staged pumps fail to lift water in summer.',
    emoji: '💧'
  },
  {
    id: 'openwell_monoblock',
    category: 'Borewell & Motors',
    name: '2 HP–3 HP Openwell / Monoblock Surface Pump',
    exactSpec: 'Copper Winding • High Discharge for Wells, Canals & Farm Ponds',
    unit: 'per pump unit',
    marketPrice: { min: 9200, max: 16500 },
    mrpRange: { min: 11500, max: 20500 },
    recommendedCompanies: [
      { brand: 'Kirloskar (KDS / KOS)', why: 'Industry benchmark durability for open wells & ponds' },
      { brand: 'Texmo', why: 'Smooth self-priming suction & handles slightly muddy water well' },
      { brand: 'CRI', why: 'Wide spare seal availability in rural towns' }
    ],
    bestTypeToBuy: 'Submersible Openwell Type (no priming headache when pond/well water rises or drops) with Cast-Iron Pump Body + Brass Impeller',
    avoidTypeWarning: 'Avoid plastic-impeller surface pumps for silt-heavy canal or farm pond water.',
    isiStandard: 'IS 14220 / IS 6595',
    subsidyNote: 'Often bundled cleanly with PMKSY sprinkler irrigation units.',
    fraudCheckTip: 'Confirm pipe flange size (e.g. 2.5" x 2" or 3" x 2.5") matches your existing HDPE delivery line.',
    emoji: '🚰'
  },
  {
    id: 'submersible_cable',
    category: 'Borewell & Motors',
    name: 'Submersible 3-Core Flat Copper Cable (4.0 sq mm)',
    exactSpec: 'Pure Electrolytic Copper • Waterproof PVC Sheath (90m/100m coil)',
    unit: 'per meter (or ₹7,200–₹9,800 per 100m coil)',
    marketPrice: { min: 72, max: 98 },
    mrpRange: { min: 95, max: 128 },
    recommendedCompanies: [
      { brand: 'Finolex Cables', why: 'Crack-free waterproof insulation even after years underwater' },
      { brand: 'Polycab', why: 'True full-gauge copper conductors prevent voltage drop' },
      { brand: 'Havells / RR Kabel', why: 'Accurate thickness & flame/water-retardant outer jacket' }
    ],
    bestTypeToBuy: 'Multi-Strand Flexible Pure Annealed Copper (4.0 sq mm for 5 HP up to 350ft; 6.0 sq mm for 7.5 HP or >400ft)',
    avoidTypeWarning: 'NEVER buy "chor-gauge" local cables or Copper-Clad Aluminium (CCA)—voltage drops down the borewell and burns out the motor!',
    isiStandard: 'IS 694 Waterproof Flat',
    subsidyNote: 'Sold at hardware/electrical dealers.',
    fraudCheckTip: 'Strip 1 cm wire tip at the shop: every strand must be bright orange copper inside (not silvery aluminium) and check weight of 100m coil.',
    emoji: '🔌'
  },
  {
    id: 'auto_starter_panel',
    category: 'Borewell & Motors',
    name: '3-Phase Auto-Start & Dry-Run Motor Starter Panel',
    exactSpec: 'Single-Phase Preventer + Overload Relay + Digital Volt/Amp Meter',
    unit: 'per panel box',
    marketPrice: { min: 2600, max: 5400 },
    mrpRange: { min: 3200, max: 6800 },
    recommendedCompanies: [
      { brand: 'L&T (Lauritz Knudsen)', why: 'Heavy silver-tipped contactors & ultra-accurate thermal overload relay' },
      { brand: 'Bentex / Minilec', why: 'Farmer-favorite reliable dry-run & auto-start protection' },
      { brand: 'C&S Electric', why: 'Good voltage spike protection in rural feeders' }
    ],
    bestTypeToBuy: 'Microcontroller Panel with Auto-Start + Dry-Run Protection + Single-Phase Preventer + Capacitor Bank',
    avoidTypeWarning: 'Avoid bare contactor boxes without single-phase/dry-run protection—1 missing grid phase destroys a ₹28,000 motor in 5 minutes.',
    isiStandard: 'IS/IEC 60947',
    subsidyNote: 'Standard retail item; check compatible Amperage (e.g., 9–14A for 5 HP).',
    fraudCheckTip: 'Test auto-cut voltage thresholds before wiring at the borewell.',
    emoji: '🎛️'
  },

  // ── 2. PIPES & FITTINGS ───────────────────────────────────────────────────
  {
    id: 'hdpe_pipe_75mm',
    category: 'Pipes & Fittings',
    name: 'HDPE Water Delivery Pipe Roll (75mm / 2.5 Inch, PN-6)',
    exactSpec: 'PE-80 / PE-100 Grade • 6 kg/cm² Pressure (100m Coil)',
    unit: 'per meter (₹7,500–₹10,500 per 100m roll)',
    marketPrice: { min: 75, max: 105 },
    mrpRange: { min: 92, max: 130 },
    recommendedCompanies: [
      { brand: 'Supreme Industries', why: 'True virgin PE-100 resin with high burst pressure resistance' },
      { brand: 'Finolex / Jain Irrigation', why: 'UV-stabilized carbon black walls last 12–15+ years outdoors' },
      { brand: 'Prince / Astral', why: 'Uniform wall thickness & tight coupler fit' }
    ],
    bestTypeToBuy: 'PE-100 Virgin Grade IS 4984 Black Pipe (PN-6 for pump delivery; PN-4 only for gravity/low pressure)',
    avoidTypeWarning: 'Avoid cheap "re-processed/scrap black pipe" sold loose without ISI print—it cracks in summer heat within 1 year.',
    isiStandard: 'IS 4984 (PE-80 / PE-100)',
    subsidyNote: 'Covered under PMKSY micro-irrigation mainline subsidy (45%–90%).',
    fraudCheckTip: 'Look for continuous embossed printing every 1 meter showing Manufacturer + IS 4984 + PE-100 + PN-6 + Batch Date.',
    emoji: '➰'
  },
  {
    id: 'pvc_casing_pipe',
    category: 'Pipes & Fittings',
    name: 'Borewell UPVC Casing Pipe (6 Inch / 160mm CS-Medium)',
    exactSpec: 'Blue Threaded UPVC Bore Casing • 10 ft / 3m & 20 ft lengths',
    unit: 'per foot (₹600–₹920 per 3m/10ft pipe)',
    marketPrice: { min: 190, max: 300 },
    mrpRange: { min: 240, max: 360 },
    recommendedCompanies: [
      { brand: 'Ashirvad Pipes', why: 'Top crush strength against underground soil cave-in' },
      { brand: 'Finolex', why: 'Precision V-threads prevent sand leakage into borewell' },
      { brand: 'Supreme / Sudhakar', why: 'Trusted CM/CS heavy casing grades across South & Central India' }
    ],
    bestTypeToBuy: 'CS (Shallow/Medium) up to 250ft; CM / Heavy Ribbed Screen Casing for loose sandy/black-cotton soil',
    avoidTypeWarning: 'NEVER use thin drainage/agri PVC pipes for borewell casing—underground soil pressure crushes it and traps your submersible pump forever!',
    isiStandard: 'IS 12818',
    subsidyNote: 'Check State Minor Irrigation / Free Borewell schemes for SC/ST/small farmers.',
    fraudCheckTip: 'Weigh one full 3m casing pipe at the shop and verify IS 12818 CS/CM mark.',
    emoji: '🔵'
  },
  {
    id: 'column_pipe',
    category: 'Pipes & Fittings',
    name: 'Submersible Column Drop Pipe (1.5" / 2" Heavy UPVC)',
    exactSpec: 'Heavy-Duty Square-Thread Column Pipe with Rubber O-Ring (10 ft)',
    unit: 'per 10-ft pipe',
    marketPrice: { min: 780, max: 1350 },
    mrpRange: { min: 980, max: 1650 },
    recommendedCompanies: [
      { brand: 'Ashirvad (Column Pipe)', why: 'Industry #1 locking biaxial threads & zero-leak O-rings' },
      { brand: 'Supreme / Astral', why: 'High tensile strength holds 5–10 HP pump weight safely' },
      { brand: 'Finolex / Prince', why: 'Smooth inner wall reduces friction & increases water flow' }
    ],
    bestTypeToBuy: 'Medium/Heavy Grade UPVC Column Pipe with Lock-Pin / Circlip Coupler (Schedule 80 for >300 ft depth)',
    avoidTypeWarning: 'Avoid standard glued PVC plumbing pipes inside a borewell—motor torque twists off glue joints and drops the pump down the well.',
    isiStandard: 'ASTM D-1785 / Schedule 40 & 80',
    subsidyNote: 'Always replace worn rubber O-rings when re-installing.',
    fraudCheckTip: 'Check thread depth and rubber O-ring fit—tighten with proper strap wrench, not harsh iron pipe teeth.',
    emoji: '🔩'
  },
  {
    id: 'rigid_pvc_pipe',
    category: 'Pipes & Fittings',
    name: 'Rigid Agri PVC Pipeline (90mm / 3 Inch, 6 kg/cm²)',
    exactSpec: 'Underground Mainline PVC Pipe • 20 ft (6m) Length',
    unit: 'per 20-ft (6m) pipe',
    marketPrice: { min: 740, max: 1080 },
    mrpRange: { min: 920, max: 1350 },
    recommendedCompanies: [
      { brand: 'Finolex', why: 'Consistent wall gauge & clean bell-socket joints' },
      { brand: 'Supreme / Sudhakar', why: 'Long underground life with minimal cracking' },
      { brand: 'Prince / Kisan Mouldings', why: 'Affordable ISI-marked pipeline for long field runs' }
    ],
    bestTypeToBuy: 'Minimum 6 kg/cm² pressure rating if buried <2.5 ft or crossed by tractors; 4 kg/cm² only for open gravity flow',
    avoidTypeWarning: 'Do not buy thin 2.5 kg/cm² grey pipe for pressurized pump lines—one closed valve will burst the underground line.',
    isiStandard: 'IS 4985',
    subsidyNote: 'Subsidized under state pipeline distribution & PMKSY schemes (50% up to cap).',
    fraudCheckTip: 'Bury underground lines at least 2.5–3 ft deep so tractor ploughs do not crack sockets.',
    emoji: '📏'
  },
  {
    id: 'foot_valve_nrv',
    category: 'Pipes & Fittings',
    name: 'Heavy Brass / Cast-Iron Foot Valve & NRV Check Valve (2.5")',
    exactSpec: 'Flanged Non-Return / Foot Valve with Brass Hinge Flap',
    unit: 'per valve',
    marketPrice: { min: 650, max: 1450 },
    mrpRange: { min: 850, max: 1850 },
    recommendedCompanies: [
      { brand: 'Zoloto / Leader', why: 'Zero back-leakage brass seats prevent dry-pump backspin' },
      { brand: 'Kirloskar Valves', why: 'Heavy cast-iron body built for high pump surge pressure' }
    ],
    bestTypeToBuy: 'Full-Bore Brass Flap NRV / Foot Valve with Heavy Rubber Gasket',
    avoidTypeWarning: 'Avoid thin plastic NRVs on high-head borewells—water hammer snaps plastic flaps on pump shutoff.',
    isiStandard: 'IS 4038',
    subsidyNote: 'Small spare part, keeps borewell column safe.',
    fraudCheckTip: 'Check strainer screen hole size on Foot Valves so leaves don’t choke openwell suction.',
    emoji: '🔧'
  },

  // ── 3. DRIP & SPRINKLER SYSTEMS ───────────────────────────────────────────
  {
    id: 'sprinkler_set_1acre',
    category: 'Drip & Sprinklers',
    name: '75mm HDPE Portable Sprinkler Set (1 Acre Full Kit — 30 Pipes)',
    exactSpec: '30 × 6m Pipes (75mm IS 14151) + 5 Metal Nozzles + Risers + Tee/Bend/End-Cap',
    unit: 'per complete 1-acre set',
    marketPrice: { min: 19500, max: 27500 },
    mrpRange: { min: 25000, max: 34000 },
    recommendedCompanies: [
      { brand: 'Jain Irrigation', why: 'Leak-proof quick-action couplers & accurate uniform spray nozzles' },
      { brand: 'Supreme / Finolex Plastro', why: 'Strong HDPE wall handles dragging across rough fields' },
      { brand: 'Kisan / Captain', why: 'Good PMKSY-empanelled budget sprinkler sets' }
    ],
    bestTypeToBuy: '75mm Class-II (3.2 kg/cm²) Quick-Couple Pipe + Brass Twin-Jet Rotating Nozzles (360°)',
    avoidTypeWarning: 'Avoid plastic sprinkler heads in windy sunny fields—brass nozzles distribute evenly and last 3x longer.',
    isiStandard: 'IS 14151 Part 1 & 2',
    subsidyNote: 'PMKSY Per Drop More Crop gives 45%–55% subsidy (up to 75%–90% for SC/ST/small farmers in AP, Telangana, MH, RJ).',
    fraudCheckTip: 'Ensure rubber latch rings inside quick-coupler locks seal tightly under pump pressure without water spray.',
    emoji: '💦'
  },
  {
    id: 'drip_lateral_16mm',
    category: 'Drip & Sprinklers',
    name: '16mm Inline Drip Lateral Coil (500m Roll — 40cm Dripper Spacing)',
    exactSpec: 'Class-II LLDPE Lateral • 2 LPH / 4 LPH Cylindrical Dripper (500m)',
    unit: 'per 500m roll (₹8.5–₹13.5/meter)',
    marketPrice: { min: 4200, max: 6600 },
    mrpRange: { min: 5500, max: 8200 },
    recommendedCompanies: [
      { brand: 'Netafim India', why: 'Pressure-compensated anti-clogging drippers ideal for uneven land' },
      { brand: 'Jain Irrigation', why: 'Top Indian warranty & vast dealer/subsidy network' },
      { brand: 'Finolex Plastro / EPC Mahindra', why: 'Durable LLDPE tubing resists cracking & rodent damage' }
    ],
    bestTypeToBuy: 'Cylindrical Emitting Pipe (Class-II, 1.0–1.2mm wall thickness) with Pressure-Compensating (PC) emitters on sloped land',
    avoidTypeWarning: 'Avoid super-thin 0.4mm flat drip tape for multi-year orchard/vegetable crops—it kinks easily and ants/rats bite through.',
    isiStandard: 'IS 13488',
    subsidyNote: '55%–90% subsidy under PMKSY when purchased from Govt-empanelled drip dealers.',
    fraudCheckTip: 'Ask dealer for IS 13488 print + flow-rate uniformity certificate (40cm spacing for vegetables, 60cm for cotton).',
    emoji: '🌧️'
  },
  {
    id: 'drip_filter_venturi',
    category: 'Drip & Sprinklers',
    name: 'Drip Screen/Disc Filter + Venturi Fertilizer Tank Kit (2 Inch)',
    exactSpec: '120-Mesh Screen/Disc Filter (20–25 m³/hr) + 3/4" Venturi + Pressure Gauge',
    unit: 'per complete head-unit kit',
    marketPrice: { min: 3400, max: 6800 },
    mrpRange: { min: 4500, max: 8500 },
    recommendedCompanies: [
      { brand: 'Automat Industries', why: 'Best-in-class disc filters & precision venturi injectors' },
      { brand: 'Jain / Netafim', why: 'Zero pressure-drop fertigation manifolds' }
    ],
    bestTypeToBuy: 'Disc Filter (for well/borewell) or Gravel Sand Filter (if canal/pond algae water) + Venturi with Bypass Ball Valve',
    avoidTypeWarning: 'NEVER run drip irrigation without a filter—fine sand clogs 500m laterals permanently in one week.',
    isiStandard: 'IS 12785',
    subsidyNote: 'Mandatory head-unit part eligible inside PMKSY drip package.',
    fraudCheckTip: 'Match filter flow capacity (m³/hr) to your pump output so pressure gauge does not drop excessively.',
    emoji: '🧪'
  },
  {
    id: 'raingun_sprinkler',
    category: 'Drip & Sprinklers',
    name: 'Heavy Brass Impact Rain-Gun Sprinkler + Tripod Stand (1.5" / 2")',
    exactSpec: '80–120 ft Throw Radius • Adjustable Part-Circle Gear Drive',
    unit: 'per rain-gun + stand',
    marketPrice: { min: 3800, max: 7200 },
    mrpRange: { min: 4800, max: 9000 },
    recommendedCompanies: [
      { brand: 'Automat / Pyrotech / SIME', why: 'Smooth gear rotation for sugarcane, maize & fodder fields' },
      { brand: 'Jain Irrigation', why: 'Reliable multi-nozzle options for varying pump pressure' }
    ],
    bestTypeToBuy: 'Gear-Driven Heavy Aluminium/Brass Body Rain-Gun with 1.5" Tripod (requires min 5 HP–7.5 HP pump)',
    avoidTypeWarning: 'Do not buy a 2" large rain-gun if you only have a 2–3 HP pump—it needs strong pressure to break droplets finely.',
    isiStandard: 'IS 12232',
    subsidyNote: 'Subsidized as large-volume sprinkler under select state schemes.',
    fraudCheckTip: 'Comes with 3–4 interchangeable nozzle tips (14mm–22mm)—keep spares safe.',
    emoji: '🚿'
  },

  // ── 4. FIELD FENCING & FARM TOOLS ─────────────────────────────────────────
  {
    id: 'barbed_wire',
    category: 'Field Fencing & Tools',
    name: 'GI Hot-Dip Barbed Fencing Wire (12×12 Gauge — 50 kg Bundle)',
    exactSpec: '~380–420 meters per 50 kg Roll • Rust-Resistant Zinc Coating',
    unit: 'per 50 kg roll (₹85–₹108/kg)',
    marketPrice: { min: 4250, max: 5400 },
    mrpRange: { min: 5000, max: 6200 },
    recommendedCompanies: [
      { brand: 'Tata Wiron (Tata Steel)', why: 'Genuine hot-dip zinc coating lasts 10+ monsoons without rusting' },
      { brand: 'JSW / Jindal Wire', why: 'High tensile strength keeps fence tight between stone/cement poles' }
    ],
    bestTypeToBuy: '12×12 Gauge Hot-Dip Galvanized (Heavy GSM Zinc) Wire — 4-point sharp barbs every 3–4 inches',
    avoidTypeWarning: 'Avoid cheap electro-plated shiny local rolls—they look bright at the shop but rust black in the very first monsoon.',
    isiStandard: 'IS 278',
    subsidyNote: 'State Horticulture / Crop Protection Fencing subsidies exist in Rajasthan (Tarbandi), MP & parts of UP/MH.',
    fraudCheckTip: 'Check bundle weight on electronic scale (12x12 gauge Tata roll gives ~400m per 50kg; fake thick-weight coils contain concrete/short meters).',
    emoji: '🚧'
  },
  {
    id: 'solar_jhaka_fence',
    category: 'Field Fencing & Tools',
    name: 'Solar Jhaka Farm Fencing Energizer Kit (Up to 10 Acres)',
    exactSpec: '12V Energizer (8kV–10kV Pulse) + 40W Solar Panel + Battery + Siren',
    unit: 'per energizer kit',
    marketPrice: { min: 4800, max: 8900 },
    mrpRange: { min: 6200, max: 11500 },
    recommendedCompanies: [
      { brand: 'AgriPro / Kisankraft', why: 'Safe non-lethal pulse technology with strong 12Ah lithium/gel battery backup' },
      { brand: 'Surya / PowerFence India', why: 'Built-in tamper siren & automatic night/24h mode' }
    ],
    bestTypeToBuy: 'BIS/ISI Pulsed High-Voltage Low-Current Energizer with Earthing Rod + Siren (safe for humans & animals)',
    avoidTypeWarning: 'NEVER hook AC grid electricity directly to boundary wires—it is illegal, fatal, and causes criminal liability.',
    isiStandard: 'IEC 60335-2-76 Safe Pulse',
    subsidyNote: 'Up to 50% crop protection subsidy available in several states against wild boar/nilgai.',
    fraudCheckTip: 'Always install 3 deep GI earthing rods & plastic corner insulators on poles so pulse does not leak.',
    emoji: '⚡'
  },
  {
    id: 'battery_sprayer_16l',
    category: 'Field Fencing & Tools',
    name: '16L Dual (Battery + Manual) Knapsack Agro Sprayer',
    exactSpec: '12V 12Ah Heavy Battery + Copper Motor Pump + Brass Lance + 4 Nozzles',
    unit: 'per sprayer unit',
    marketPrice: { min: 2200, max: 3900 },
    mrpRange: { min: 2900, max: 4800 },
    recommendedCompanies: [
      { brand: 'Neptune (NF-02 / Dual)', why: 'Strong 100 PSI diaphragm pump & genuine 12Ah long-backup battery' },
      { brand: 'Aspee / Kisankraft / Balwaan', why: 'Thick HDPE tank & easily available brass nozzles/charger spares' }
    ],
    bestTypeToBuy: '2-in-1 Dual Battery + Manual Lever Sprayer with 12V/12Ah Battery & Brass Telescopic Lance',
    avoidTypeWarning: 'Avoid lightweight 12V 8Ah single-mode sprayers with plastic wands—they die mid-field after 6 tanks.',
    isiStandard: 'IS 3062',
    subsidyNote: 'Covered under SMAM (Sub-Mission on Agricultural Mechanization) 40%–50% subsidy.',
    fraudCheckTip: 'Check battery weight (>3.2 kg for real 12Ah) & ensure charger has green auto-cutoff LED.',
    emoji: '🎒'
  },
  {
    id: 'tarpaulin_250gsm',
    category: 'Field Fencing & Tools',
    name: 'Heavy-Duty UV Waterproof Grain Tarpaulin (18 × 24 ft, 250 GSM)',
    exactSpec: 'Virgin Multi-Layer Cross-Laminated HDPE Sheet with Brass Eyelets',
    unit: 'per 18×24 ft sheet',
    marketPrice: { min: 1650, max: 2800 },
    mrpRange: { min: 2200, max: 3600 },
    recommendedCompanies: [
      { brand: 'Silpaulin (Supreme)', why: 'Multi-layer cross-laminated tear-proof sheet lasts 5+ harvests' },
      { brand: 'Tuflex / SRF', why: '100% waterproof heat-welded seams for monsoon grain drying/storage' }
    ],
    bestTypeToBuy: 'Cross-Laminated Multi-Layer Virgin Film (Silpaulin style 150–250 GSM) for drying paddy, chilli & turmeric',
    avoidTypeWarning: 'Avoid thin blue woven sacks stitched together—water seeps through stitch holes during unexpected rain.',
    isiStandard: 'IS 14611 (Multi-layer Cross-Laminated)',
    subsidyNote: 'Supported in post-harvest storage / NFSM farmer kits.',
    fraudCheckTip: 'Hold sheet against sunlight—zero pinholes & welded (not stitched) edges indicate genuine waterproof grade.',
    emoji: '⛺'
  }
];

const HARDWARE_CATEGORIES = [
  'All Categories',
  'Borewell & Motors',
  'Pipes & Fittings',
  'Drip & Sprinklers',
  'Field Fencing & Tools'
];

const ENRICHED_HARDWARE_ITEMS = HARDWARE_ITEMS.map((item) => ({
  ...item,
  image: `/hardware/${item.id}.svg`
}));

module.exports = {
  HARDWARE_ITEMS: ENRICHED_HARDWARE_ITEMS,
  HARDWARE_CATEGORIES
};
