// All static trip content, transcribed from the trip plan PDF.
// Only tick / vote / note state lives in the database.

export const TRIP = {
  title: "Boy Trip: Canberra → Twelve Apostles",
  dates: "Friday 11 – Sunday 13 September 2026",
  tagline: "Four Brothers. One Road. Zero Regrets.",
  departISO: "2026-09-11T09:10:00+10:00",
  returnISO: "2026-09-13T22:00:00+10:00",
  parksUrl: "https://parkstay.vic.gov.au",
  stats: [
    { label: "The Road", value: "~7.5 hrs" },
    { label: "The Crew", value: "4 Legends" },
    { label: "Camp Base", value: "2 Nights" },
    { label: "The Feast", value: "100% Halal" },
  ],
  glance: [
    ["Departure", "Friday 11 Sep, 9:10 AM, Canberra"],
    ["Return", "Sunday 13 Sep, late evening"],
    ["Crew", "4 (3 Desi legends + 1 Russian)"],
    ["Campsite", "Prince Town OR Port Campbell Recreation Reserve"],
    ["Drive", "~7 hours each way (~750 km)"],
    ["Food", "Full halal, cooked by us (Karahi, Tikka, Chai, Pancakes)"],
    ["Vibe", "Campfire. Chai. Twelve Apostles. Boys."],
  ] as const,
};

export type CrewMember = {
  id: string;
  name: string;
  role: string;
  tag: string;
  initials: string;
};

export const CREW: CrewMember[] = [
  { id: "mohammad", name: "Mohammad", role: "The Organiser", tag: "Lead", initials: "M" },
  { id: "amrit", name: "Amrit", role: "Kitchen / Camp", tag: "Kitchen", initials: "A" },
  { id: "maninder", name: "Maninder", role: "Fire & Light", tag: "Fire", initials: "Mn" },
  { id: "andrew", name: "Andrew", role: "Russian Rep — Vibe & Safety", tag: "Vibes", initials: "An" },
];

export const CAMPSITES = [
  {
    id: "princetown",
    label: "Option A",
    name: "Prince Town Recreation Reserve",
    location: "Prince Town, ~10 km from the Twelve Apostles",
    vibe: "Quiet, bush setting, proper nature feel",
    facilities: "Basic (pit toilets, no showers)",
    bestFor: "True bush camping, more secluded",
    recommended: false,
    maps: "https://www.google.com/maps/search/?api=1&query=Princetown+Recreation+Reserve+Victoria",
  },
  {
    id: "portcampbell",
    label: "Option B",
    name: "Port Campbell Recreation Reserve",
    location: "Port Campbell town, ~2 km from the Twelve Apostles",
    vibe: "In town, easy access to shops and café",
    facilities: "Better (flush toilets, BBQs, public amenities)",
    bestFor: "Convenience, easier logistics",
    recommended: true,
    maps: "https://www.google.com/maps/search/?api=1&query=Port+Campbell+Recreation+Reserve",
  },
];

export const REMINDERS = [
  { id: "book", text: "BOOK THE CAMPSITE NOW — parkstay.vic.gov.au. Spring weekends book out fast." },
  { id: "confirm", text: "Confirm the campsite with the boys ASAP so it can be booked immediately." },
  { id: "fuel", text: "Fill up fuel in Canberra or Goulburn before the long drive. Fill the tank the night before." },
  { id: "maps", text: "Download offline Google Maps for the Great Ocean Road — signal is patchy along the coast." },
  { id: "fire", text: "Check the VicEmergency app for the fire danger rating before lighting the campfire each night." },
  { id: "marinate", text: "Marinate the tikka chicken Saturday morning so it soaks all day in the eski." },
  { id: "water", text: "Bring enough drinking water — don't rely solely on campsite tap water." },
  { id: "sunset", text: "Sunset is around 6:00 PM in Victoria in September — plan afternoon sightseeing accordingly." },
  { id: "boardwalk", text: "Stay on boardwalks. The Twelve Apostles cliffs are actively eroding." },
  { id: "spices", text: "Pre-pack spices in labelled zip-lock bags the night before — makes campsite cooking way easier." },
];

export type Stop = {
  id: string;
  time: string;
  at: string; // ISO with Melbourne offset (+10:00 in September)
  title: string;
  meta?: string;
  body: string;
  maps?: string;
  star?: boolean;
};

export type Day = {
  id: string;
  label: string;
  date: string;
  subtitle: string;
  stops: Stop[];
};

const g = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const DAYS: Day[] = [
  {
    id: "friday",
    label: "Friday",
    date: "11 Sep",
    subtitle: "The Drive Down",
    stops: [
      {
        id: "fri-depart",
        time: "9:10 AM",
        at: "2026-09-11T09:10:00+10:00",
        title: "Depart Canberra",
        body: "Car loaded, fuel tank full (fill up the night before). Playlist ready. Snacks on the back seat. Let's go.",
        maps: g("Canberra ACT"),
      },
      {
        id: "fri-goulburn",
        time: "~10:15 AM",
        at: "2026-09-11T10:15:00+10:00",
        title: "Breakfast Stop: Goulburn",
        meta: "~65 km · 1 hr drive · stop 45 min · ~$20–25 pp",
        body: "Pull into Goulburn for a proper sit-down café breakfast on Auburn St. Eggs, toast, coffee, chai. Last real café meal until Sunday!",
        maps: g("Auburn Street Goulburn NSW"),
      },
      {
        id: "fri-road",
        time: "11:00 AM",
        at: "2026-09-11T11:00:00+10:00",
        title: "Back on the Road",
        body: "Hume Hwy → bypass Melbourne via Western Ring Road → Princes Fwy to Geelong. Push through without stopping.",
      },
      {
        id: "fri-melbourne",
        time: "~1:30 PM",
        at: "2026-09-11T13:30:00+10:00",
        title: "Pass Melbourne (Freeway)",
        body: "No stop, stay on the freeway. Toilet stop only if needed at a service station. Keep moving.",
      },
      {
        id: "fri-geelong",
        time: "~2:30 PM",
        at: "2026-09-11T14:30:00+10:00",
        title: "Geelong — Quick 15-min Stop",
        meta: "Fuel + toilet",
        body: "Take the inland route to Port Campbell (faster going in, save the coast for Sunday): Geelong → Colac → Camperdown → Cobden → Port Campbell.",
        maps: g("Geelong VIC"),
      },
      {
        id: "fri-arrive",
        time: "~5:00 PM",
        at: "2026-09-11T17:00:00+10:00",
        title: "Arrive at Campsite",
        meta: "Total drive incl. stops ~7.5 hours",
        body: "You made it!",
        star: true,
      },
      {
        id: "fri-setup",
        time: "5:00–6:00 PM",
        at: "2026-09-11T17:05:00+10:00",
        title: "Set Up Camp",
        body: "Get both tents up in daylight. Establish cooking, sleeping and campfire zones. Unpack the eskies.",
      },
      {
        id: "fri-karahi",
        time: "6:00 PM",
        at: "2026-09-11T18:00:00+10:00",
        title: "Cook Dinner: Chicken Karahi",
        body: "Fire up the gas burner (~40 min). 7:30 PM: dinner under the stars. Eat well, you've earned it.",
      },
      {
        id: "fri-fire",
        time: "8:30 PM",
        at: "2026-09-11T20:30:00+10:00",
        title: "Campfire Night, Round 1",
        body: "Light the campfire. Beers, juice, chai, music, cards. First night in the wild.",
      },
    ],
  },
  {
    id: "saturday",
    label: "Saturday",
    date: "12 Sep",
    subtitle: "The Big Day",
    stops: [
      {
        id: "sat-chai",
        time: "6:30–7:00 AM",
        at: "2026-09-12T06:30:00+10:00",
        title: "Wake Up & Morning Chai",
        body: "Don't sleep in. Gas burner on, chai masala boiling. Cup in hand before a word is spoken. 7:30 AM: eggs + pancakes at camp. 9:00 AM: head out.",
      },
      {
        id: "sat-apostles",
        time: "9:15 AM",
        at: "2026-09-12T09:15:00+10:00",
        title: "Twelve Apostles",
        meta: "~5–10 min from camp · allow 60 min · free entry",
        body: "The main event. Walk the east and west boardwalks via the highway tunnel. Take photos.",
        maps: g("Twelve Apostles Victoria"),
        star: true,
      },
      {
        id: "sat-gibson",
        time: "10:30 AM",
        at: "2026-09-12T10:30:00+10:00",
        title: "Gibson Steps — 86 Steps to Beach",
        meta: "5-min drive · allow 30 min",
        body: "86 steps down to the beach to look up at the Apostles from sea level. Breathtaking.",
        maps: g("Gibson Steps Victoria"),
        star: true,
      },
      {
        id: "sat-lochard",
        time: "11:15 AM",
        at: "2026-09-12T11:15:00+10:00",
        title: "Loch Ard Gorge",
        meta: "2-min drive · allow 45 min",
        body: "1878 shipwreck site. Walk the rim trail and descend to the protected beach inside the gorge.",
        maps: g("Loch Ard Gorge"),
        star: true,
      },
      {
        id: "sat-lunch",
        time: "12:30 PM",
        at: "2026-09-12T12:30:00+10:00",
        title: "Camp Lunch & Rest",
        body: "Cook basmati rice, reheat the leftover karahi (tastes even better on day two). Rest 60–90 min.",
      },
      {
        id: "sat-grotto",
        time: "2:15 PM",
        at: "2026-09-12T14:15:00+10:00",
        title: "The Grotto",
        meta: "Allow 20 min",
        body: "Natural rock arch opening onto the churning sea below. Surreal and photogenic.",
        maps: g("The Grotto Port Campbell"),
      },
      {
        id: "sat-london",
        time: "2:45 PM",
        at: "2026-09-12T14:45:00+10:00",
        title: "London Arch",
        meta: "Allow 20 min",
        body: "The bridge that collapsed in 1990 with tourists on it — they were airlifted off. Great lookout and better story.",
        maps: g("London Arch Victoria"),
      },
      {
        id: "sat-town",
        time: "3:30 PM",
        at: "2026-09-12T15:30:00+10:00",
        title: "Port Campbell Town",
        meta: "Allow 45 min",
        body: "Beach walk, coffee and ice cream.",
        maps: g("Port Campbell VIC"),
      },
      {
        id: "sat-tikka",
        time: "5:00–7:00 PM",
        at: "2026-09-12T17:00:00+10:00",
        title: "Chicken Tikka Feast",
        body: "Cook the marinated chicken skewers on the burner/grill. 7:00 PM: tikka feast with rice and cool raita outside.",
      },
      {
        id: "sat-fire",
        time: "8:30 PM",
        at: "2026-09-12T20:30:00+10:00",
        title: "Campfire Night, Round 2",
        body: "The big one. Crackling fire, beers/juice, chai, speaker, toasted marshmallows, cards. Andrew brings the energy.",
      },
    ],
  },
  {
    id: "sunday",
    label: "Sunday",
    date: "13 Sep",
    subtitle: "The Drive Home",
    stops: [
      {
        id: "sun-wake",
        time: "7:30 AM",
        at: "2026-09-13T07:30:00+10:00",
        title: "Wake Up, Chai + Quick Breakfast",
        body: "Scrambled eggs on toast. Keep it quick — there's a full scenic drive ahead.",
      },
      {
        id: "sun-pack",
        time: "9:00 AM",
        at: "2026-09-13T09:00:00+10:00",
        title: "Pack Up Camp",
        body: "Clean everything up. Leave the site better than you found it. All rubbish bagged and binned before you go.",
      },
      {
        id: "sun-depart",
        time: "10:30 AM",
        at: "2026-09-13T10:30:00+10:00",
        title: "Depart: Great Ocean Road Home",
        body: "Different route back — drive east along the Great Ocean Road. You saved the scenic part for the return. World-class.",
        maps: g("Great Ocean Road"),
        star: true,
      },
      {
        id: "sun-apollo",
        time: "~12:30 PM",
        at: "2026-09-13T12:30:00+10:00",
        title: "Lunch: Apollo Bay",
        meta: "~2 hrs drive · ~$25–35 pp",
        body: "Beautiful coastal town. Casual: Bay Fish N Chips by the water. Sit-down: BaLure Restaurant — seafood & modern Aus.",
        maps: g("Apollo Bay VIC"),
      },
      {
        id: "sun-kennett",
        time: "~2:00 PM",
        at: "2026-09-13T14:00:00+10:00",
        title: "Kennett River — Koala Country",
        body: "Guaranteed sighting in September. Spot 3–4 koalas in the roadside gum trees. Stop the car and look up.",
        maps: g("Kennett River Victoria"),
        star: true,
      },
      {
        id: "sun-lorne",
        time: "~3:00 PM",
        at: "2026-09-13T15:00:00+10:00",
        title: "Lorne",
        body: "Trendy beach town. Quick coffee stop and main street stroll.",
        maps: g("Lorne VIC"),
      },
      {
        id: "sun-gor-end",
        time: "~5:00 PM",
        at: "2026-09-13T17:00:00+10:00",
        title: "GOR Ends → Freeway to Geelong",
        body: "Back on the fast road.",
      },
      {
        id: "sun-dinner",
        time: "~6:00 PM",
        at: "2026-09-13T18:00:00+10:00",
        title: "Dinner: Geelong Waterfront",
        meta: "~$30–40 pp",
        body: "Little Creatures or IGNI at the Geelong waterfront — or Melbourne (Lygon St / Southbank).",
        maps: g("Geelong Waterfront"),
      },
      {
        id: "sun-home",
        time: "~9:30–10:00 PM",
        at: "2026-09-13T21:45:00+10:00",
        title: "Arrive Canberra",
        body: "Home, tired, happy.",
        star: true,
      },
    ],
  },
];

export type Sight = {
  id: string;
  name: string;
  badge: string;
  duration: string;
  body: string;
  maps: string;
};

export const SIGHTS_TOP: Sight[] = [
  {
    id: "apostles",
    name: "Twelve Apostles",
    badge: "Main Event",
    duration: "60 min · free",
    body: "The reason you came. Limestone sea stacks rising out of the Southern Ocean. Walk both the east and west lookout boardwalks (tunnel under the highway). Stunning in morning light.",
    maps: g("Twelve Apostles Victoria"),
  },
  {
    id: "gibson",
    name: "Gibson Steps",
    badge: "86 Steps",
    duration: "30 min",
    body: "5-min drive from the Apostles. Walk 86 cliff steps down to the beach and look up at the stacks from sea level — a completely different, breathtaking perspective.",
    maps: g("Gibson Steps Victoria"),
  },
  {
    id: "lochard",
    name: "Loch Ard Gorge",
    badge: "Shipwreck Site",
    duration: "45 min",
    body: "Named after the 1878 iron clipper that wrecked here. Dramatic rim trail plus a descent to the protected beach inside the gorge. One of Australia's most dramatic spots.",
    maps: g("Loch Ard Gorge"),
  },
  {
    id: "grotto",
    name: "The Grotto",
    badge: "Natural Arch",
    duration: "20 min",
    body: "Natural rock formation with a circular hole opening onto the churning sea below. Short easy walk, highly surreal and photogenic.",
    maps: g("The Grotto Port Campbell"),
  },
  {
    id: "kennett",
    name: "Kennett River",
    badge: "Wild Koalas",
    duration: "Sunday drive back",
    body: "~20 min east of Apollo Bay on the GOR. Wild koalas sit in the roadside grey gums. In September you can spot 5–10 without hiking. Free, wild, brilliant.",
    maps: g("Kennett River Victoria"),
  },
];

export const SIGHTS_BONUS: Sight[] = [
  {
    id: "london",
    name: "London Arch",
    badge: "If time",
    duration: "20 min",
    body: "5 km west of Port Campbell. Used to connect to shore — collapsed in 1990 with tourists on it (airlifted off). Great lookout and story.",
    maps: g("London Arch Victoria"),
  },
  {
    id: "bayofislands",
    name: "Bay of Islands Coastal Park",
    badge: "If time",
    duration: "30 min",
    body: "20 km west of Port Campbell. Less visited, equally dramatic ocean panoramas. The 'Razorback' formation is incredible.",
    maps: g("Bay of Islands Coastal Park Victoria"),
  },
  {
    id: "pcbeach",
    name: "Port Campbell Beach",
    badge: "If time",
    duration: "30 min",
    body: "Walk along the protected town beach at sunset. Simple, calm and beautiful.",
    maps: g("Port Campbell Beach"),
  },
  {
    id: "apollolorne",
    name: "Apollo Bay & Lorne",
    badge: "Sunday",
    duration: "Flexible",
    body: "Charming coastal stops on the way home. Fresh seafood fish & chips, great cafés, nice shops and beautiful beaches.",
    maps: g("Apollo Bay VIC"),
  },
];

export const SCENIC_TIP =
  "Keep your camera ready on Sunday along the Great Ocean Road. The coastline between Apollo Bay and Lorne has some of the best ocean cliff views in the world.";

export type Meal = {
  id: string;
  when: string;
  name: string;
  serves?: string;
  ingredients: string[];
  steps: string[];
};

export const MEALS: Meal[] = [
  {
    id: "karahi",
    when: "Friday Dinner",
    name: "Chicken Karahi",
    serves: "Serves 4",
    ingredients: [
      "1.5 kg halal chicken, bone-in pieces",
      "6 medium fresh tomatoes, roughly chopped",
      "1 full garlic bulb, minced or crushed",
      "1 large thumb fresh ginger, julienned/grated",
      "4–6 green chilies, slit lengthways",
      "1 bunch fresh coriander, roughly chopped",
      "4 tbsp cooking oil",
      "Spices: 1 tsp cumin seeds, 1 tsp red chili, 1 tsp black pepper, ½ tsp turmeric, 1 tsp garam masala, salt",
    ],
    steps: [
      "Heat oil in the karahi / wide pan on the gas burner.",
      "Add cumin seeds — sizzle for 30 seconds.",
      "Add chicken pieces, brown on all sides (~8 min).",
      "Add tomatoes, ginger and garlic — stir and cook down.",
      "Add all dry spices + salt, stir through.",
      "Cover with lid/foil, cook on medium 25–30 min.",
      "Finish: add green chilies + coriander, final stir.",
      "Serve hot with naan or fresh bread.",
    ],
  },
  {
    id: "breakfast",
    when: "Saturday Breakfast",
    name: "Eggs + Pancakes + Chai",
    serves: "Serves 4",
    ingredients: [
      "12 eggs + knob of butter + salt + pepper",
      "Pancake mix (box instructions) + pinch of ground cardamom",
      "1 L full-cream milk + 1 L water",
      "6 tea bags or 2 tbsp loose chai leaves",
      "6 green cardamom pods, lightly crushed",
      "3 tbsp sugar (adjust to taste)",
    ],
    steps: [
      "Scrambled eggs: whisk and scramble in the pan — done in 10 min.",
      "Pancakes: follow box instructions on the gas burner, cardamom in the batter for a desi twist.",
      "Chai: milk + water in a pot with tea, cardamom and sugar.",
      "Bring to boil, reduce heat, simmer 8–10 min. Strain and serve generously.",
    ],
  },
  {
    id: "lunch",
    when: "Saturday Lunch",
    name: "Leftover Karahi + Rice",
    ingredients: ["400 g basmati rice (rinsed)", "Friday night's leftover karahi"],
    steps: [
      "Rinse rice, 1 : 1.5 rice-to-water ratio, lid on, 15 min on low heat.",
      "Reheat Friday night's karahi.",
      "Serve curry over rice. Karahi tastes even better on day two.",
    ],
  },
  {
    id: "tikka",
    when: "Saturday Dinner",
    name: "Chicken Tikka + Rice + Raita",
    serves: "Serves 4",
    ingredients: [
      "1.5 kg halal chicken thighs, cut into large chunks",
      "200 g yogurt + juice of 1 lemon + 2 tbsp oil + salt",
      "1 tbsp tikka masala mix (or 1 tsp each cumin, coriander, red chili, turmeric, garam masala)",
      "Raita: 200 g yogurt + 1 grated cucumber (squeezed) + pinch cumin + salt + mint/coriander",
      "Basmati rice + naan or bread",
    ],
    steps: [
      "Marinate Saturday morning: mix chicken with yogurt, lemon, oil, salt and masala. Seal in a zip-lock and soak in the eski all day.",
      "Mix the raita and chill it in the eski.",
      "Thread marinated chicken onto metal skewers.",
      "Cook on the gas burner in a wide pan (or campfire grill).",
      "Turn regularly for 20–25 min until charred and cooked through.",
      "Serve with freshly cooked basmati rice, cool cucumber raita and warm naan.",
    ],
  },
  {
    id: "sunday-breakfast",
    when: "Sunday Breakfast",
    name: "Quick Eggs on Toast",
    ingredients: ["Remaining eggs", "Bread + butter", "Chai"],
    steps: [
      "Fry or scramble the remaining eggs.",
      "Toast bread in the pan with butter.",
      "Hot cup of chai. Quick, and out for the scenic drive.",
    ],
  },
  {
    id: "marshmallows",
    when: "Both Nights",
    name: "Campfire Marshmallows",
    ingredients: ["2 full bags of marshmallows", "Metal skewers"],
    steps: ["Toast over the fire. Non-negotiable."],
  },
];

export type ChecklistSection = {
  id: string;
  title: string;
  note?: string;
  items: string[];
};

export type CrewList = {
  crewId: string;
  tag: string;
  has?: string[];
  items: string[];
};

export const CREW_LISTS: CrewList[] = [
  {
    crewId: "mohammad",
    tag: "Lead",
    has: ["5-person tent", "3 sleeping bags", "3 mats"],
    items: [
      "Eski #1 (Food)",
      "Large cooking pot & kadai",
      "4× plates, bowls, cups, cutlery sets",
      "Ladle, wooden spoon, tongs, spatula, knife + board",
      "Pre-measured spices in zip-locks",
      "Oil (500 ml)",
      "Lighter ×2",
      "Bags, wrap, foil",
      "Soap + sponge",
    ],
  },
  {
    crewId: "amrit",
    tag: "Kitchen / Camp",
    items: [
      "2–3 person tent (Kmart/BCF ~$60–100)",
      "Own sleeping bag + mat (Kmart ~$50–60)",
      "Camp stove / gas burner (2-burner preferred)",
      "Gas canisters ×3 (full weekend cooking)",
      "Eski #2 — drinks eski",
    ],
  },
  {
    crewId: "maninder",
    tag: "Fire & Light",
    items: [
      "Own sleeping bag + mat (or Mohammad's spare)",
      "Firewood ×2–3 bags (Colac/Camperdown petrol station)",
      "Firestarter cubes or newspaper kindling",
      "Headlamp or torch ×2 (hands-free is best)",
      "Battery-powered camping lantern (essential)",
    ],
  },
  {
    crewId: "andrew",
    tag: "Vibe & Safety",
    items: [
      "Own sleeping bag + mat (or Mohammad's spare)",
      "Basic first aid kit",
      "Hand sanitiser",
      "Bluetooth speaker (critical for vibes)",
      "Trash bags ×6 large",
      "Wet wipes ×2 packs",
      "Extra toilet paper ×2 rolls",
      "Playing cards / game",
    ],
  },
];

export const SLEEPING_NOTE =
  "Mohammad has 3 sleeping bags and 3 mats, covering 3 of the 4 people including himself. The 4th person should bring their own or take a spare if everyone's comfortable with that.";

export const GROCERIES: ChecklistSection[] = [
  {
    id: "protein",
    title: "Protein (Halal)",
    items: ["Halal chicken bone-in 1.5 kg", "Halal chicken thighs 1.5 kg", "Eggs — 18 pack"],
  },
  {
    id: "produce",
    title: "Fresh Produce",
    items: [
      "Tomatoes (8)",
      "Ginger (1)",
      "Garlic (2)",
      "Chilies (10)",
      "Coriander (2)",
      "Mint (1)",
      "Cucumber (1)",
      "Lemons (3)",
      "Bananas & apples (snacks)",
    ],
  },
  {
    id: "pantry",
    title: "Dairy & Pantry",
    items: [
      "Milk 2 L",
      "Butter 200 g",
      "Yogurt 500 g",
      "Cheese",
      "Bread (2)",
      "Naan (8 pk)",
      "Basmati rice 1 kg",
      "Pancake mix",
      "Oil 500 ml",
      "Tea bags / loose leaf",
      "Sugar",
      "Cardamom",
      "Coffee",
      "Marshmallows (2 bags)",
    ],
  },
  {
    id: "snacks",
    title: "Snacks, Drinks & Gear",
    items: [
      "Spices (pre-packed zip-locks)",
      "Chips (3)",
      "Mixed nuts 500 g",
      "Tim Tams (2)",
      "Dark chocolate",
      "Water 12×1.5 L / 2×10 L",
      "Mango juice 2 L",
      "Orange juice 2 L",
      "Coke 12 pk",
      "Beer 2×6 pk",
      "Firestarters",
      "Matches",
      "Paper towels",
      "Trash bags",
      "Metal skewers (8)",
    ],
  },
];

export const GROCERY_NOTE = "Shop Thursday 10th in Canberra.";

export const PERSONAL_PACKING: string[] = [
  "Thermal base layer (top & pants)",
  "Warm fleece / thick jumper ×2",
  "Puffer / heavy winter jacket",
  "Waterproof rain jacket",
  "Walking shoes / trail runners",
  "Thongs / slip-ons for camp",
  "Socks ×4 pairs (merino)",
  "Warm beanie",
  "Sunscreen SPF50 & sunglasses",
  "Phone + charger + power bank",
  "Personal toiletries",
  "Cash $50–100",
  "Medicare card + ID",
];

export const COLD_WARNING =
  "5–8°C night warning: the Victorian coast drops to 5–8°C in September. It will be cold — do not underestimate it.";

export const ALL_STOPS = DAYS.flatMap((d) => d.stops);

// ---------------------------------------------------------------------------
// Budget — planned figures taken from the trip plan (per-person costs × 4 crew)
// ---------------------------------------------------------------------------

export type BudgetLine = {
  id: string;
  label: string;
  note?: string;
  category: ExpenseCategory;
  /** Crew total in dollars. */
  low: number;
  high: number;
};

export type BudgetDay = {
  id: string;
  label: string;
  date: string;
  lines: BudgetLine[];
};

export type ExpenseCategory = "food" | "fuel" | "campsite" | "groceries" | "firewood" | "other";

export const EXPENSE_CATEGORIES: { id: ExpenseCategory; label: string }[] = [
  { id: "food", label: "Food & drinks" },
  { id: "groceries", label: "Groceries" },
  { id: "fuel", label: "Fuel" },
  { id: "campsite", label: "Campsite" },
  { id: "firewood", label: "Firewood" },
  { id: "other", label: "Other" },
];

export const BUDGET: BudgetDay[] = [
  {
    id: "prep",
    label: "Thursday prep",
    date: "10 Sep",
    lines: [
      {
        id: "prep-groceries",
        label: "Grocery run, Canberra",
        note: "Full list — meat, produce, pantry, snacks, drinks",
        category: "groceries",
        low: 180,
        high: 260,
      },
      {
        id: "prep-ice",
        label: "Eski ice + last bits",
        category: "other",
        low: 15,
        high: 30,
      },
    ],
  },
  {
    id: "friday",
    label: "Friday",
    date: "11 Sep",
    lines: [
      {
        id: "fri-fuel",
        label: "Fuel: Canberra → camp",
        note: "Fill in Canberra, top up Goulburn/Geelong",
        category: "fuel",
        low: 110,
        high: 150,
      },
      {
        id: "fri-goulburn",
        label: "Goulburn breakfast",
        note: "$20–25 pp × 4",
        category: "food",
        low: 80,
        high: 100,
      },
      {
        id: "fri-campsite",
        label: "Campsite, 2 nights",
        note: "Parks Victoria booking, unpowered site",
        category: "campsite",
        low: 40,
        high: 70,
      },
      {
        id: "fri-firewood",
        label: "Firewood ×2–3 bags",
        note: "Colac / Camperdown petrol station",
        category: "firewood",
        low: 30,
        high: 50,
      },
    ],
  },
  {
    id: "saturday",
    label: "Saturday",
    date: "12 Sep",
    lines: [
      {
        id: "sat-town",
        label: "Port Campbell town — coffee & snacks",
        category: "food",
        low: 40,
        high: 60,
      },
      {
        id: "sat-extras",
        label: "Extra ice / firewood top-up",
        category: "other",
        low: 20,
        high: 40,
      },
    ],
  },
  {
    id: "sunday",
    label: "Sunday",
    date: "13 Sep",
    lines: [
      {
        id: "sun-apollo",
        label: "Apollo Bay lunch",
        note: "$25–35 pp × 4",
        category: "food",
        low: 100,
        high: 140,
      },
      {
        id: "sun-dinner",
        label: "Geelong waterfront dinner",
        note: "$30–40 pp × 4",
        category: "food",
        low: 120,
        high: 160,
      },
      {
        id: "sun-fuel",
        label: "Fuel: coast → Canberra",
        category: "fuel",
        low: 110,
        high: 150,
      },
    ],
  },
];

export const BUDGET_TOTAL_LOW = BUDGET.reduce(
  (sum, d) => sum + d.lines.reduce((s, l) => s + l.low, 0),
  0,
);
export const BUDGET_TOTAL_HIGH = BUDGET.reduce(
  (sum, d) => sum + d.lines.reduce((s, l) => s + l.high, 0),
  0,
);
