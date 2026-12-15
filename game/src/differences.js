// Authored catalog of 6 districts, 12 scenes, and 120 deterministic spot-the-difference targets.
// Logical panel coordinate space is 600 x 550; both panels derive from the same scene definition.

export const SCENE_W = 600;
export const SCENE_H = 550;

export const DISTRICTS = [
  {
    id: 'market',
    index: 0,
    name: 'Morning Market',
    subtitle: 'Sunlit Terracotta Bazaar',
    timeLimit: 120,
    accent: '#E63946',
    skyTop: '#67C6FF',
    skyBot: '#FFF3C4',
    sceneIndices: [0, 1],
  },
  {
    id: 'harbor',
    index: 1,
    name: 'Noon Harbor',
    subtitle: 'Sparkling Azure Cove',
    timeLimit: 115,
    accent: '#0284C7',
    skyTop: '#38BDF8',
    skyBot: '#E0F7FF',
    sceneIndices: [2, 3],
  },
  {
    id: 'garden',
    index: 2,
    name: 'Glass Garden',
    subtitle: 'Emerald Sun Conservatory',
    timeLimit: 110,
    accent: '#059669',
    skyTop: '#6EE7B7',
    skyBot: '#FEFCE8',
    sceneIndices: [4, 5],
  },
  {
    id: 'station',
    index: 3,
    name: 'Clockwork Station',
    subtitle: 'Brass Atrium Express',
    timeLimit: 105,
    accent: '#D97706',
    skyTop: '#7DD3FC',
    skyBot: '#FEF3C7',
    sceneIndices: [6, 7],
  },
  {
    id: 'village',
    index: 4,
    name: 'Snowfall Village',
    subtitle: 'Crisp Alpine Daylight',
    timeLimit: 100,
    accent: '#2563EB',
    skyTop: '#60A5FA',
    skyBot: '#EFF6FF',
    sceneIndices: [8, 9],
  },
  {
    id: 'observatory',
    index: 5,
    name: 'Sky Observatory',
    subtitle: 'Golden Cloudship Terrace',
    timeLimit: 105,
    accent: '#EA580C',
    skyTop: '#38BDF8',
    skyBot: '#FFF7D6',
    sceneIndices: [10, 11],
  },
];

export const SCENES = [
  // ---- DISTRICT 1: MORNING MARKET (8 + 8 = 16) ----
  {
    id: 'market-1',
    index: 0,
    districtIndex: 0,
    variant: 0,
    name: 'Sunlit Plaza',
    differences: [
      { id: 'mm1_awning', type: 'colour', x: 155, y: 210, r: 48, label: 'Market awning stripe colour', left: '#E63946', right: '#1D6FE8' },
      { id: 'mm1_cat', type: 'missing', x: 162, y: 455, r: 44, label: 'Ginger cat on fruit crate', left: true, right: false },
      { id: 'mm1_flag', type: 'added', x: 468, y: 118, r: 44, label: 'Festival pennant banner', left: false, right: true },
      { id: 'mm1_clock', type: 'detail', x: 300, y: 118, r: 38, label: 'Piazza clock tower time', left: '10:10', right: '04:40' },
      { id: 'mm1_umbrella', type: 'colour', x: 462, y: 252, r: 44, label: 'Flower stall sun umbrella', left: '#FF9F1C', right: '#06B6D4' },
      { id: 'mm1_bird', type: 'move', x: 86, y: 108, r: 36, label: 'Soaring plaza pigeon', left: { dx: 0, dy: 0 }, right: { dx: 54, dy: -22 } },
      { id: 'mm1_fountain', type: 'shape', x: 300, y: 365, r: 42, label: 'Stone fountain crest shape', left: 'arch', right: 'star' },
      { id: 'mm1_basket', type: 'colour', x: 446, y: 455, r: 40, label: 'Foreground citrus basket', left: '#FF6B35', right: '#8B5CF6' },
    ],
  },
  {
    id: 'market-2',
    index: 1,
    districtIndex: 0,
    variant: 1,
    name: "Baker's Alley",
    differences: [
      { id: 'mm2_sign', type: 'colour', x: 145, y: 158, r: 42, label: 'Bakery pretzel sign colour', left: '#D97706', right: '#E11D48' },
      { id: 'mm2_awning', type: 'detail', x: 445, y: 215, r: 44, label: 'Cafe awning trim pattern', left: 'stripes', right: 'scallops' },
      { id: 'mm2_dog', type: 'missing', x: 428, y: 460, r: 40, label: 'Spotted bakery dog', left: true, right: false },
      { id: 'mm2_rooster', type: 'added', x: 300, y: 92, r: 38, label: 'Roof weathervane rooster', left: false, right: true },
      { id: 'mm2_wheel', type: 'shape', x: 162, y: 442, r: 42, label: 'Pastry cart wheel design', left: 'spokes', right: 'solid' },
      { id: 'mm2_lamp', type: 'move', x: 300, y: 235, r: 36, label: 'Hanging alley lamp height', left: { dx: 0, dy: 0 }, right: { dx: 0, dy: -36 } },
      { id: 'mm2_teapot', type: 'colour', x: 308, y: 385, r: 38, label: 'Cafe parasol canopy colour', left: '#0EA5E9', right: '#EC4899' },
      { id: 'mm2_shutter', type: 'detail', x: 142, y: 268, r: 38, label: 'Bakery upper window shutters', left: 'open', right: 'closed' },
    ],
  },

  // ---- DISTRICT 2: NOON HARBOR (9 + 9 = 18) ----
  {
    id: 'harbor-1',
    index: 2,
    districtIndex: 1,
    variant: 0,
    name: 'Lighthouse Cove',
    differences: [
      { id: 'nh1_lighthouse', type: 'colour', x: 112, y: 192, r: 46, label: 'Lighthouse tower stripes', left: '#E63946', right: '#2563EB' },
      { id: 'nh1_sail', type: 'colour', x: 342, y: 268, r: 46, label: 'Center sailboat mainsail', left: '#FFBE0B', right: '#FF4D6D' },
      { id: 'nh1_gull', type: 'missing', x: 495, y: 122, r: 38, label: 'Gliding white seagull', left: true, right: false },
      { id: 'nh1_buoy', type: 'added', x: 185, y: 382, r: 38, label: 'Red floating harbor buoy', left: false, right: true },
      { id: 'nh1_flag', type: 'shape', x: 345, y: 148, r: 38, label: 'Masthead flag silhouette', left: 'triangle', right: 'forked' },
      { id: 'nh1_pelican', type: 'move', x: 478, y: 405, r: 40, label: 'Pelican on pier post', left: { dx: 0, dy: 0 }, right: { dx: -54, dy: 8 } },
      { id: 'nh1_porthole', type: 'detail', x: 336, y: 356, r: 38, label: 'Sailboat hull porthole count', left: 3, right: 2 },
      { id: 'nh1_barrel', type: 'colour', x: 118, y: 472, r: 40, label: 'Pier fish barrel lid', left: '#14B8A6', right: '#F97316' },
      { id: 'nh1_sun', type: 'detail', x: 260, y: 80, r: 38, label: 'Noon sun flare style', left: 'rays', right: 'ring' },
    ],
  },
  {
    id: 'harbor-2',
    index: 3,
    districtIndex: 1,
    variant: 1,
    name: 'Regatta Pier',
    differences: [
      { id: 'nh2_ferry', type: 'colour', x: 195, y: 278, r: 46, label: 'Harbor ferry hull stripe', left: '#10B981', right: '#F59E0B' },
      { id: 'nh2_crane', type: 'shape', x: 482, y: 185, r: 42, label: 'Dock crane suspended load', left: 'crate', right: 'barrel' },
      { id: 'nh2_lifering', type: 'missing', x: 365, y: 446, r: 40, label: 'Orange rescue lifebuoy', left: true, right: false },
      { id: 'nh2_kite', type: 'added', x: 332, y: 102, r: 40, label: 'Coastal diamond kite', left: false, right: true },
      { id: 'nh2_dinghy', type: 'colour', x: 432, y: 320, r: 42, label: 'Foreground dinghy sail', left: '#3B82F6', right: '#EC4899' },
      { id: 'nh2_anchor', type: 'move', x: 108, y: 446, r: 38, label: 'Iron dock anchor position', left: { dx: 0, dy: 0 }, right: { dx: 48, dy: -6 } },
      { id: 'nh2_number', type: 'detail', x: 208, y: 332, r: 38, label: 'Ferry painted bow number', left: '07', right: '04' },
      { id: 'nh2_cloud', type: 'shape', x: 120, y: 92, r: 40, label: 'Harbor cumulus cloud form', left: 'wide', right: 'tall' },
      { id: 'nh2_bucket', type: 'colour', x: 515, y: 465, r: 38, label: 'Fisherman bait bucket', left: '#EF4444', right: '#8B5CF6' },
    ],
  },

  // ---- DISTRICT 3: GLASS GARDEN (10 + 10 = 20) ----
  {
    id: 'garden-1',
    index: 4,
    districtIndex: 2,
    variant: 0,
    name: 'Sun Conservatory',
    differences: [
      { id: 'gg1_tulips', type: 'colour', x: 124, y: 442, r: 44, label: 'Foreground tulip cluster colour', left: '#FF4D6D', right: '#FFD166' },
      { id: 'gg1_finial', type: 'shape', x: 300, y: 86, r: 40, label: 'Glass dome spire finial', left: 'spire', right: 'orb' },
      { id: 'gg1_koi', type: 'colour', x: 300, y: 392, r: 44, label: 'Lotus pond giant koi colour', left: '#FF7B00', right: '#E11D48' },
      { id: 'gg1_butterfly', type: 'missing', x: 468, y: 204, r: 40, label: 'Blue morpho butterfly', left: true, right: false },
      { id: 'gg1_can', type: 'added', x: 484, y: 454, r: 40, label: 'Copper watering can', left: false, right: true },
      { id: 'gg1_sunflower', type: 'detail', x: 116, y: 272, r: 42, label: 'Tall sunflower petal count', left: 12, right: 7 },
      { id: 'gg1_birdhouse', type: 'colour', x: 486, y: 316, r: 40, label: 'Garden painted birdhouse', left: '#0EA5E9', right: '#A855F7' },
      { id: 'gg1_bee', type: 'move', x: 202, y: 212, r: 36, label: 'Hovering honeybee position', left: { dx: 0, dy: 0 }, right: { dx: 46, dy: -26 } },
      { id: 'gg1_pot', type: 'shape', x: 196, y: 356, r: 38, label: 'Terracotta planter shape', left: 'round', right: 'urn' },
      { id: 'gg1_rosette', type: 'detail', x: 396, y: 152, r: 38, label: 'Stained-glass arch rosette', left: 'sun', right: 'leaf' },
    ],
  },
  {
    id: 'garden-2',
    index: 5,
    districtIndex: 2,
    variant: 1,
    name: 'Orchid Pavilion',
    differences: [
      { id: 'gg2_roof', type: 'colour', x: 300, y: 154, r: 46, label: 'Pavilion tiled canopy roof', left: '#10B981', right: '#F97316' },
      { id: 'gg2_peacock', type: 'colour', x: 148, y: 414, r: 46, label: 'Garden peacock tail plumage', left: '#06B6D4', right: '#A855F7' },
      { id: 'gg2_frog', type: 'missing', x: 462, y: 446, r: 38, label: 'Green frog on lily pad', left: true, right: false },
      { id: 'gg2_terrarium', type: 'added', x: 116, y: 204, r: 40, label: 'Hanging glass terrarium', left: false, right: true },
      { id: 'gg2_bench', type: 'detail', x: 304, y: 326, r: 42, label: 'Garden bench backrest slats', left: 'vertical', right: 'lattice' },
      { id: 'gg2_dragonfly', type: 'move', x: 454, y: 244, r: 38, label: 'Emerald dragonfly flight', left: { dx: 0, dy: 0 }, right: { dx: -44, dy: -24 } },
      { id: 'gg2_topiary', type: 'shape', x: 506, y: 352, r: 42, label: 'Trimmed boxwood topiary', left: 'cone', right: 'tiers' },
      { id: 'gg2_orchid', type: 'colour', x: 274, y: 466, r: 40, label: 'Giant foreground orchid', left: '#EC4899', right: '#FACC15' },
      { id: 'gg2_jet', type: 'detail', x: 300, y: 242, r: 38, label: 'Birdbath fountain jet height', left: 'high', right: 'low' },
      { id: 'gg2_sunbird', type: 'missing', x: 444, y: 108, r: 36, label: 'Sunbird on pavilion eaves', left: true, right: false },
    ],
  },

  // ---- DISTRICT 4: CLOCKWORK STATION (11 + 11 = 22) ----
  {
    id: 'station-1',
    index: 6,
    districtIndex: 3,
    variant: 0,
    name: 'Grand Concourse',
    differences: [
      { id: 'cs1_clock', type: 'detail', x: 300, y: 134, r: 46, label: 'Grand atrium clock hands', left: '02:50', right: '08:15' },
      { id: 'cs1_train', type: 'colour', x: 185, y: 324, r: 48, label: 'Express locomotive nose colour', left: '#DC2626', right: '#1D4ED8' },
      { id: 'cs1_trunk', type: 'colour', x: 466, y: 456, r: 42, label: 'Traveler brass-bound trunk', left: '#0D9488', right: '#EAB308' },
      { id: 'cs1_owl', type: 'missing', x: 114, y: 128, r: 38, label: 'Brass clockwork owl', left: true, right: false },
      { id: 'cs1_lamp', type: 'added', x: 494, y: 234, r: 40, label: 'Hanging brass globe lamp', left: false, right: true },
      { id: 'cs1_gear', type: 'shape', x: 446, y: 120, r: 40, label: 'Atrium brass gear teeth', left: 'eight', right: 'four' },
      { id: 'cs1_bell', type: 'move', x: 304, y: 256, r: 38, label: 'Platform signal pendulum', left: { dx: 0, dy: 0 }, right: { dx: 36, dy: 0 } },
      { id: 'cs1_steam', type: 'shape', x: 186, y: 204, r: 40, label: 'Locomotive steam plume', left: 'puffs', right: 'ring' },
      { id: 'cs1_board', type: 'detail', x: 430, y: 320, r: 40, label: 'Departure platform number', left: 'P-3', right: 'P-9' },
      { id: 'cs1_wheel', type: 'colour', x: 132, y: 432, r: 40, label: 'Locomotive drive wheel rim', left: '#F59E0B', right: '#10B981' },
      { id: 'cs1_cap', type: 'missing', x: 326, y: 456, r: 38, label: 'Conductor peaked cap', left: true, right: false },
    ],
  },
  {
    id: 'station-2',
    index: 7,
    districtIndex: 3,
    variant: 1,
    name: 'Express Viaduct',
    differences: [
      { id: 'cs2_loco', type: 'colour', x: 208, y: 316, r: 48, label: 'Express engine cab livery', left: '#E11D48', right: '#0284C7' },
      { id: 'cs2_clock', type: 'detail', x: 470, y: 136, r: 44, label: 'Viaduct clock tower time', left: '11:20', right: '05:45' },
      { id: 'cs2_banner', type: 'colour', x: 344, y: 212, r: 42, label: 'Station arch ribbon banner', left: '#F59E0B', right: '#7C3AED' },
      { id: 'cs2_signal', type: 'colour', x: 516, y: 274, r: 40, label: 'Semaphore track signal light', left: '#16A34A', right: '#EF4444' },
      { id: 'cs2_trolley', type: 'missing', x: 432, y: 456, r: 42, label: 'Brass luggage trolley', left: true, right: false },
      { id: 'cs2_dove', type: 'added', x: 114, y: 128, r: 38, label: 'Clockwork brass dove', left: false, right: true },
      { id: 'cs2_keystone', type: 'shape', x: 300, y: 446, r: 42, label: 'Viaduct arch medallion', left: 'diamond', right: 'circle' },
      { id: 'cs2_cog', type: 'move', x: 256, y: 114, r: 38, label: 'Roof glass sun-cog', left: { dx: 0, dy: 0 }, right: { dx: 44, dy: 14 } },
      { id: 'cs2_headlamp', type: 'detail', x: 102, y: 344, r: 38, label: 'Locomotive headlamp beam', left: 'bright', right: 'off' },
      { id: 'cs2_kiosk', type: 'colour', x: 146, y: 466, r: 40, label: 'Ticket booth canopy colour', left: '#0D9488', right: '#EA580C' },
      { id: 'cs2_funnel', type: 'shape', x: 196, y: 216, r: 38, label: 'Engine smokestack crown', left: 'flared', right: 'flat' },
    ],
  },

  // ---- DISTRICT 5: SNOWFALL VILLAGE (12 + 12 = 24) ----
  {
    id: 'village-1',
    index: 8,
    districtIndex: 4,
    variant: 0,
    name: 'Alpine Square',
    differences: [
      { id: 'sv1_chalet', type: 'colour', x: 154, y: 254, r: 46, label: 'Main alpine chalet timber', left: '#E63946', right: '#2563EB' },
      { id: 'sv1_scarf', type: 'colour', x: 444, y: 394, r: 44, label: 'Snowman scarf and hat band', left: '#EF4444', right: '#10B981' },
      { id: 'sv1_broom', type: 'missing', x: 516, y: 404, r: 40, label: 'Snowman wooden broom', left: true, right: false },
      { id: 'sv1_wreath', type: 'added', x: 154, y: 352, r: 38, label: 'Chalet doorway holly wreath', left: false, right: true },
      { id: 'sv1_topper', type: 'shape', x: 300, y: 174, r: 40, label: 'Village spruce topper', left: 'star', right: 'bell' },
      { id: 'sv1_sled', type: 'colour', x: 256, y: 472, r: 42, label: 'Wooden winter toboggan', left: '#F59E0B', right: '#9333EA' },
      { id: 'sv1_gondola', type: 'move', x: 368, y: 102, r: 40, label: 'Ski-lift gondola cable car', left: { dx: 0, dy: 0 }, right: { dx: 56, dy: -16 } },
      { id: 'sv1_smoke', type: 'detail', x: 112, y: 120, r: 38, label: 'Chimney smoke curl direction', left: 'right', right: 'left' },
      { id: 'sv1_robin', type: 'missing', x: 466, y: 224, r: 38, label: 'Red winter robin on pine', left: true, right: false },
      { id: 'sv1_bauble', type: 'colour', x: 300, y: 290, r: 40, label: 'Giant spruce ornament colour', left: '#FF4D6D', right: '#00BBF9' },
      { id: 'sv1_mittens', type: 'added', x: 94, y: 454, r: 38, label: 'Striped mittens on fence', left: false, right: true },
      { id: 'sv1_window', type: 'shape', x: 456, y: 296, r: 38, label: 'Cottage upper window shape', left: 'round', right: 'arch' },
    ],
  },
  {
    id: 'village-2',
    index: 9,
    districtIndex: 4,
    variant: 1,
    name: 'Glacier Bridge',
    differences: [
      { id: 'sv2_bridge', type: 'colour', x: 300, y: 344, r: 46, label: 'Covered timber bridge roof', left: '#DC2626', right: '#0284C7' },
      { id: 'sv2_fox', type: 'missing', x: 136, y: 456, r: 42, label: 'Orange snowbank fox', left: true, right: false },
      { id: 'sv2_skis', type: 'added', x: 492, y: 440, r: 40, label: 'Yellow alpine ski pair', left: false, right: true },
      { id: 'sv2_door', type: 'colour', x: 126, y: 296, r: 40, label: 'Left snow lodge door', left: '#0D9488', right: '#F97316' },
      { id: 'sv2_icicles', type: 'detail', x: 300, y: 280, r: 40, label: 'Bridge eave icicle count', left: 5, right: 2 },
      { id: 'sv2_eagle', type: 'move', x: 214, y: 104, r: 38, label: 'Gliding alpine golden eagle', left: { dx: 0, dy: 0 }, right: { dx: 54, dy: 18 } },
      { id: 'sv2_pine', type: 'shape', x: 496, y: 264, r: 42, label: 'Snow-laden pine silhouette', left: 'pointed', right: 'rounded' },
      { id: 'sv2_lantern', type: 'colour', x: 386, y: 350, r: 38, label: 'Bridge post lantern glow', left: '#FACC15', right: '#EC4899' },
      { id: 'sv2_skater', type: 'colour', x: 304, y: 460, r: 42, label: 'Frozen creek skater coat', left: '#8B5CF6', right: '#10B981' },
      { id: 'sv2_flag', type: 'detail', x: 456, y: 124, r: 38, label: 'Summit beacon pennant', left: 'striped', right: 'cross' },
      { id: 'sv2_logs', type: 'missing', x: 214, y: 386, r: 36, label: 'Stacked timber firewood', left: true, right: false },
      { id: 'sv2_peak', type: 'shape', x: 116, y: 134, r: 42, label: 'Distant alpine mountain peak', left: 'twin', right: 'single' },
    ],
  },

  // ---- DISTRICT 6: SKY OBSERVATORY (10 + 10 = 20) ----
  {
    id: 'observatory-1',
    index: 10,
    districtIndex: 5,
    variant: 0,
    name: 'Helios Dome',
    differences: [
      { id: 'so1_dome', type: 'colour', x: 296, y: 236, r: 48, label: 'Observatory dome band colour', left: '#F59E0B', right: '#0EA5E9' },
      { id: 'so1_balloon', type: 'colour', x: 116, y: 134, r: 46, label: 'Striped hot-air balloon', left: '#EF4444', right: '#8B5CF6' },
      { id: 'so1_airship', type: 'move', x: 466, y: 124, r: 44, label: 'Drifting brass dirigible', left: { dx: 0, dy: 0 }, right: { dx: -52, dy: 24 } },
      { id: 'so1_finder', type: 'missing', x: 376, y: 154, r: 40, label: 'Telescope brass finder scope', left: true, right: false },
      { id: 'so1_vane', type: 'added', x: 496, y: 314, r: 40, label: 'Golden wind anemometer', left: false, right: true },
      { id: 'so1_orrery', type: 'shape', x: 156, y: 426, r: 44, label: 'Terrace brass astrolabe crest', left: 'sun', right: 'crescent' },
      { id: 'so1_sock', type: 'detail', x: 116, y: 280, r: 38, label: 'Observatory windsock stripes', left: 4, right: 2 },
      { id: 'so1_cat', type: 'missing', x: 432, y: 456, r: 40, label: 'White cat on terrace rail', left: true, right: false },
      { id: 'so1_portal', type: 'shape', x: 296, y: 366, r: 40, label: 'Observatory entry portal', left: 'arch', right: 'hex' },
      { id: 'so1_compass', type: 'colour', x: 296, y: 476, r: 40, label: 'Terrace mosaic compass star', left: '#E11D48', right: '#10B981' },
    ],
  },
  {
    id: 'observatory-2',
    index: 11,
    districtIndex: 5,
    variant: 1,
    name: 'Cloudship Deck',
    differences: [
      { id: 'so2_hull', type: 'colour', x: 300, y: 224, r: 50, label: 'Sky-galleon gasbag colour', left: '#0284C7', right: '#EA580C' },
      { id: 'so2_prop', type: 'detail', x: 466, y: 244, r: 40, label: 'Airship stern propeller blades', left: 4, right: 2 },
      { id: 'so2_bird', type: 'missing', x: 124, y: 114, r: 40, label: 'Soaring white sky-albatross', left: true, right: false },
      { id: 'so2_chest', type: 'added', x: 460, y: 456, r: 40, label: 'Brass navigation chest', left: false, right: true },
      { id: 'so2_balloon', type: 'move', x: 486, y: 114, r: 40, label: 'Yellow weather balloon', left: { dx: 0, dy: 0 }, right: { dx: -48, dy: -16 } },
      { id: 'so2_sundial', type: 'shape', x: 146, y: 436, r: 44, label: 'Deck brass sundial gnomon', left: 'triangle', right: 'ring' },
      { id: 'so2_banner', type: 'colour', x: 300, y: 344, r: 44, label: 'Sky-dock ceremonial pennant', left: '#EC4899', right: '#16A34A' },
      { id: 'so2_spyglass', type: 'colour', x: 286, y: 466, r: 42, label: 'Deck tripod spyglass barrel', left: '#F59E0B', right: '#6366F1' },
      { id: 'so2_portholes', type: 'detail', x: 296, y: 286, r: 38, label: 'Gondola cabin porthole count', left: 4, right: 3 },
      { id: 'so2_beacon', type: 'shape', x: 116, y: 270, r: 42, label: 'Mooring mast beacon crown', left: 'dome', right: 'spire' },
    ],
  },
];

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.differences.length, 0);

/** Return the scene value for a difference on 'left' or 'right' panel. */
export function diffValue(diffMap, id, side) {
  const d = diffMap.get(id);
  if (!d) return null;
  return side === 'left' ? d.left : d.right;
}

/** Return the visual center (x, y) of a difference on a given panel ('left' or 'right'). */
export function diffCenter(diff, side) {
  if (diff.type === 'move') {
    const offset = side === 'left' ? diff.left : diff.right;
    return { x: diff.x + offset.dx, y: diff.y + offset.dy };
  }
  return { x: diff.x, y: diff.y };
}

/**
 * Hit test a click at logical scene coords (sx, sy) on either panel.
 * Checks unfound differences first (returning closest match within radius + generous touch pad),
 * and also reports if the player clicked an already-found difference so they are never penalized.
 */
export function hitTestDifference(scene, sx, sy, foundSet, extraPad = 8) {
  let bestUnfound = null;
  let bestUnfoundDist = Infinity;
  let hitFound = null;

  for (const diff of scene.differences) {
    const padR = diff.r + extraPad;
    const pts = diff.type === 'move'
      ? [diffCenter(diff, 'left'), diffCenter(diff, 'right')]
      : [{ x: diff.x, y: diff.y }];

    let minD = Infinity;
    for (const p of pts) {
      const dist = Math.hypot(sx - p.x, sy - p.y);
      if (dist < minD) minD = dist;
    }

    if (minD <= padR) {
      if (!foundSet.has(diff.id)) {
        if (minD < bestUnfoundDist) {
          bestUnfoundDist = minD;
          bestUnfound = diff;
        }
      } else if (!hitFound) {
        hitFound = diff;
      }
    }
  }

  if (bestUnfound) return { status: 'found', diff: bestUnfound };
  if (hitFound) return { status: 'already', diff: hitFound };
  return { status: 'miss', diff: null };
}
