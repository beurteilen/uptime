// Mini-Game 1: Wordle (350+ curated common 5-letter English words)
(function () {
  const WORDS = [
    "ABOUT","ABOVE","ACTOR","ACUTE","ADMIT","ADOPT","ADULT","AFTER","AGAIN","AGENT",
    "AGREE","AHEAD","ALARM","ALBUM","ALERT","ALIEN","ALIGN","ALIKE","ALIVE","ALLEY",
    "ALLOW","ALONE","ALONG","ALTER","AMBER","AMEND","AMONG","AMPLE","ANGEL","ANGER",
    "ANGLE","ANGRY","ANKLE","APART","APPLE","APPLY","ARENA","ARGUE","ARISE","ARMOR",
    "AROMA","ARRAY","ARROW","ASIDE","ASSET","ATLAS","AUDIO","AUDIT","AVOID","AWAKE",
    "AWARD","AWARE","BADGE","BADLY","BAKER","BASIC","BASIN","BASIS","BATCH","BEACH",
    "BEARD","BEAST","BEGIN","BEING","BELLY","BELOW","BENCH","BERRY","BIRTH","BLACK",
    "BLADE","BLAME","BLANK","BLAST","BLAZE","BLEED","BLEND","BLESS","BLIND","BLINK",
    "BLOCK","BLOOD","BLOOM","BOARD","BOAST","BONUS","BOOST","BOOTH","BOUND","BRAIN",
    "BRAKE","BRAND","BRASS","BRAVE","BREAD","BREAK","BREED","BRICK","BRIDE","BRIEF",
    "BRING","BRISK","BROAD","BROKE","BROOK","BROOM","BROWN","BRUSH","BUILD","BUILT",
    "BUNCH","BURST","BUYER","CABIN","CABLE","CAMEL","CANDY","CANOE","CARGO","CARRY",
    "CARVE","CATCH","CAUSE","CEDAR","CHAIN","CHAIR","CHALK","CHAMP","CHANT","CHAOS",
    "CHARM","CHART","CHASE","CHEAP","CHEAT","CHECK","CHEEK","CHEER","CHESS","CHEST",
    "CHIEF","CHILD","CHILI","CHILL","CHIMP","CHINA","CHIRP","CHOIR","CHOKE","CHORD",
    "CHORE","CHOSE","CHUNK","CIDER","CIGAR","CINCH","CIVIC","CIVIL","CLAIM","CLAMP",
    "CLANG","CLASH","CLASP","CLASS","CLEAN","CLEAR","CLERK","CLICK","CLIFF","CLIMB",
    "CLING","CLINK","CLOAK","CLOCK","CLONE","CLOSE","CLOTH","CLOUD","CLOUT","CLOWN",
    "COACH","COAST","COBRA","COCOA","COLON","COLOR","COMET","COMIC","COMMA","CONCH",
    "CORAL","COUCH","COUGH","COULD","COUNT","COURT","COVER","CRACK","CRAFT","CRAMP",
    "CRANE","CRANK","CRASH","CRATE","CRAVE","CRAWL","CRAZE","CRAZY","CREAK","CREAM",
    "CREED","CREEK","CREEP","CREST","CRIME","CRIMP","CRISP","CROAK","CROOK","CROSS",
    "CROWD","CROWN","CRUDE","CRUEL","CRUMB","CRUSH","CRUST","CRYPT","CUBIC","CURRY",
    "CURSE","CURVE","CYBER","CYCLE","DAILY","DAIRY","DAISY","DANCE","DANDY","DATED",
    "DEALT","DEATH","DEBIT","DEBUG","DEBUT","DECAL","DECAY","DECOR","DECOY","DEFER",
    "DEITY","DELAY","DELTA","DELVE","DEMON","DENIM","DENSE","DEPOT","DEPTH","DERBY",
    "DETER","DETOX","DEVIL","DIARY","DIGIT","DINER","DINGO","DIODE","DIRTY","DISCO",
    "DITCH","DITTO","DIVER","DIZZY","DODGE","DOGMA","DOING","DONOR","DONUT","DOUBT",
    "DOUGH","DOWDY","DOZEN","DRAFT","DRAIN","DRAKE","DRAMA","DRANK","DRAPE","DRAWL",
    "DRAWN","DREAD","DREAM","DRESS","DRIED","DRIER","DRIFT","DRILL","DRINK","DRIVE",
    "DROID","DROLL","DRONE","DROOL","DROOP","DROSS","DROVE","DROWN","DRUID","DRUNK",
    "DRYER","DUCHY","DULLY","DUMMY","DUMPY","DUNCE","DUSKY","DUSTY","DUTCH","DUVET",
    "DWARF","DWELL","DWELT","DYING","EAGER","EAGLE","EARLY","EARTH","EASEL","EATEN",
    "EATER","EBONY","ECLAT","EDICT","EDIFY","EERIE","EIGHT","EJECT","ELATE","ELBOW",
    "ELDER","ELECT","ELEGY","ELFIN","ELIDE","ELITE","ELOPE","ELUDE","EMAIL","EMBER",
    "EMCEE","EMPTY","ENACT","ENDOW","ENEMA","ENEMY","ENJOY","ENNUI","ENSUE","ENTER",
    "ENTRY","ENVOY","EPOCH","EPOXY","EQUAL","EQUIP","ERASE","ERECT","ERODE","ERROR",
    "ERUPT","ESSAY","ESTER","ETHER","ETHIC","ETHOS","EVADE","EVENT","EVERY","EVICT",
    "EVOKE","EXACT","EXALT","EXCEL","EXERT","EXILE","EXIST","EXPEL","EXTOL","EXTRA",
    "EXULT","EYING","FABLE","FACET","FAINT","FAIRY","FAITH","FALSE","FANCY","FARCE",
    "FATAL","FATTY","FAULT","FAUNA","FAVOR","FEAST","FECAL","FEIGN","FELLA","FELON",
    "FEMME","FEMUR","FENCE","FERAL","FERRY","FETAL","FETCH","FETID","FETUS","FEVER",
    "FEWER","FIBER","FICUS","FIELD","FIEND","FIERY","FIFTH","FIFTY","FIGHT","FILER",
    "FILET","FILLY","FILMY","FILTH","FINAL","FINCH","FINER","FIRST","FISHY","FIXER",
    "FIZZY","FJORD","FLACK","FLAIL","FLAIR","FLAKE","FLAKY","FLAME","FLANK","FLARE",
    "FLASH","FLASK","FLECK","FLEET","FLESH","FLICK","FLIER","FLING","FLINT","FLIRT",
    "FLOAT","FLOCK","FLOOD","FLOOR","FLORA","FLOSS","FLOUR","FLOUT","FLOWN","FLUFF",
    "FLUID","FLUKE","FLUME","FLUNG","FLUNK","FLUSH","FLUTE","FLYER","FOAMY","FOCAL",
    "FOCUS","FOGGY","FOIST","FOLIO","FOLLY","FORAY","FORCE","FORGE","FORGO","FORTE",
    "FORTH","FORTY","FORUM","FOUND","FOYER","FRAIL","FRAME","FRANK","FRAUD","FREAK",
    "FREED","FREER","FRESH","FRIAR","FRIED","FRILL","FRISK","FRITZ","FROCK","FROND",
    "FRONT","FROST","FROTH","FROWN","FROZE","FRUIT","FUDGE","FUGUE","FULLY","FUNGI",
    "FUNKY","FUNNY","FUROR","FURRY","FUSSY","FUZZY","GAFFE","GAILY","GAMER","GAMMA",
    "GAMUT","GASSY","GAUDY","GAUGE","GAUNT","GAUZE","GAVEL","GAWKY","GAYER","GAYLY",
    "GAZER","GECKO","GEEKY","GEESE","GENIE","GENRE","GHOST","GHOUL","GIANT","GIDDY",
    "GIPSY","GIRLY","GIRTH","GIVEN","GIVER","GLADE","GLAND","GLARE","GLASS","GLAZE",
    "GLEAM","GLEAN","GLIDE","GLINT","GLOAT","GLOBE","GLOOM","GLORY","GLOSS","GLOVE",
    "GLYPH","GNASH","GNOME","GODLY","GOING","GOLEM","GOLLY","GONAD","GONER","GOODY",
    "GOOEY","GOOFY","GOOSE","GORGE","GOUGE","GOURD","GRACE","GRADE","GRAFT","GRAIL",
    "GRAIN","GRAND","GRANT","GRAPE","GRAPH","GRASP","GRASS","GRATE","GRAVE","GRAVY",
    "GRAZE","GREAT","GREED","GREEN","GREET","GRIEF","GRILL","GRIME","GRIMY","GRIND",
    "GRIPE","GROAN","GROIN","GROOM","GROPE","GROSS","GROUP","GROUT","GROVE","GROWL",
    "GROWN","GRUEL","GRUFF","GRUNT","GUARD","GUAVA","GUESS","GUEST","GUIDE","GUILD",
    "GUILE","GUILT","GUISE","GULCH","GULLY","GUMBO","GUMMY","GUPPY","GUSTO","GUSTY",
    "GYPSY","HABIT","HAIRY","HALVE","HANDY","HAPPY","HARDY","HAREM","HARPY","HARRY",
    "HARSH","HASTE","HASTY","HATCH","HATER","HAUNT","HAUTE","HAVEN","HAVOC","HAZEL",
    "HEADY","HEARD","HEART","HEATH","HEAVE","HEAVY","HEDGE","HEFTY","HEIST","HELIX",
    "HELLO","HENCE","HERON","HILLY","HINGE","HIPPO","HIPPY","HITCH","HOARD","HOBBY",
    "HOIST","HOLLY","HOMER","HONEY","HONOR","HORDE","HORNY","HORSE","HOTEL","HOTLY",
    "HOUND","HOUSE","HOVEL","HOVER","HOWDY","HUMAN","HUMID","HUMOR","HUMPH","HUMUS",
    "HUNCH","HUNKY","HURRY","HUSKY","HUSSY","HUTCH","HYDRO","HYENA","HYMEN","HYPER",
    "ICILY","ICING","IDEAL","IDIOM","IDIOT","IDLER","IDYLL","IGLOO","ILIAC","IMAGE",
    "IMBUE","IMPEL","IMPLY","INANE","INBOX","INCUR","INDEX","INEPT","INERT","INFER",
    "INGOT","INLAY","INLET","INNER","INPUT","INTER","INTRO","IONIC","IRATE","IRONY",
    "ISLET","ISSUE","ITCHY","IVORY","JAUNT","JAZZY","JELLY","JERKY","JETTY","JEWEL",
    "JIFFY","JOINT","JOIST","JOKER","JOLLY","JOUST","JUDGE","JUICE","JUICY","JUMBO",
    "JUMPY","JUNTA","JUNTO","JUROR","KAPPA","KARMA","KAYAK","KEBAB","KHAKI","KINKY",
    "KIOSK","KITTY","KNACK","KNAVE","KNEAD","KNEED","KNEEL","KNELT","KNIFE","KNOCK",
    "KNOLL","KNOWN","KOALA","KRILL","LABEL","LABOR","LADEN","LADLE","LAGER","LANCE",
    "LANKY","LAPEL","LAPSE","LARGE","LARVA","LASSO","LATCH","LATER","LATHE","LATTE",
    "LAUGH","LAYER","LEACH","LEAFY","LEAKY","LEANT","LEAPT","LEARN","LEASE","LEASH",
    "LEAST","LEAVE","LEDGE","LEECH","LEERY","LEFTY","LEGAL","LEGGY","LEMON","LEMUR",
    "LEPER","LEVEL","LEVER","LIBEL","LIEGE","LIGHT","LIKEN","LILAC","LIMBO","LIMIT",
    "LINEN","LINER","LINGO","LIPID","LITHE","LIVER","LIVID","LLAMA","LOAMY","LOATH",
    "LOBBY","LOCAL","LOCUS","LODGE","LOFTY","LOGIC","LOGIN","LOOPY","LOOSE","LORRY",
    "LOSER","LOUSE","LOUSY","LOVER","LOWER","LOWLY","LOYAL","LUCID","LUCKY","LUMEN",
    "LUMPY","LUNAR","LUNCH","LUNGE","LUPUS","LURCH","LURID","LUSTY","LYING","LYMPH",
    "LYRIC","MACAW","MACHO","MACRO","MADAM","MADLY","MAFIA","MAGIC","MAGMA","MAIZE",
    "MAJOR","MAKER","MAMBO","MAMMA","MAMMY","MANGA","MANGE","MANGO","MANGY","MANIA",
    "MANIC","MANLY","MANOR","MAPLE","MARCH","MARRY","MARSH","MASON","MASSE","MATCH",
    "MATEY","MAUVE","MAXIM","MAYBE","MAYOR","MEALY","MEANT","MEATY","MECCA","MEDAL",
    "MEDIA","MEDIC","MELEE","MELON","MERCY","MERGE","MERIT","MERRY","METAL","METER",
    "METRO","MICRO","MIDGE","MIDST","MIGHT","MILKY","MIMIC","MINCE","MINER","MINIM",
    "MINOR","MINTY","MINUS","MIRTH","MISER","MISSY","MOCHA","MODAL","MODEL","MODEM",
    "MOGUL","MOIST","MOLAR","MOLDY","MONEY","MONTH","MOODY","MOOSE","MORAL","MORON",
    "MORPH","MOSSY","MOTEL","MOTIF","MOTOR","MOTTO","MOULT","MOUND","MOUNT","MOURN",
    "MOUSE","MOUTH","MOVER","MOVIE","MOWER","MUCKY","MUCUS","MUDDY","MULCH","MUMMY",
    "MUNCH","MURAL","MURKY","MUSHY","MUSIC","MUSKY","MUSTY","MYRRH","NADIR","NAIVE",
    "NANNY","NASAL","NASTY","NATAL","NAVAL","NAVEL","NEEDY","NEIGH","NERDY","NERVE",
    "NEVER","NEWER","NEWLY","NICER","NICHE","NIECE","NIGHT","NINJA","NINNY","NINTH",
    "NOBLE","NOBLY","NOISE","NOISY","NOMAD","NOOSE","NORTH","NOSEY","NOTCH","NOVEL",
    "NUDGE","NURSE","NUTTY","NYLON","NYMPH","OAKEN","OBESE","OCCUR","OCEAN","OCTAL",
    "OCTET","ODDER","ODDLY","OFFAL","OFFER","OFTEN","OLDEN","OLDER","OLIVE","OMBRE",
    "OMEGA","ONION","ONSET","OPERA","OPINE","OPIUM","OPTIC","ORBIT","ORDER","ORGAN",
    "OTHER","OTTER","OUGHT","OUNCE","OUTDO","OUTER","OUTGO","OVARY","OVATE","OVERT",
    "OVINE","OVOID","OWING","OWNER","OXIDE","OZONE","PADDY","PAGAN","PAINT","PALER",
    "PALSY","PANEL","PANIC","PANSY","PAPAL","PAPER","PARER","PARKA","PARRY","PARSE",
    "PARTY","PASTA","PASTE","PASTY","PATCH","PATIO","PATSY","PATTY","PAUSE","PAYEE",
    "PAYER","PEACE","PEACH","PEARL","PECAN","PEDAL","PENAL","PENCE","PENNE","PENNY",
    "PERCH","PERIL","PERKY","PESKY","PESTO","PETAL","PETTY","PHASE","PHONE","PHONY",
    "PHOTO","PIANO","PICKY","PIECE","PIETY","PIGGY","PILOT","PINCH","PINEY","PINKY",
    "PINTO","PIPER","PIQUE","PITCH","PITHY","PIVOT","PIXEL","PIXIE","PIZZA","PLACE",
    "PLAID","PLAIN","PLAIT","PLANE","PLANK","PLANT","PLATE","PLAZA","PLEAD","PLEAT",
    "PLIED","PLIER","PLUCK","PLUMB","PLUME","PLUMP","PLUNK","PLUSH","POESY","POINT",
    "POISE","POKER","POLAR","POLKA","POLYP","POOCH","POPPY","PORCH","POSER","POSIT",
    "POSSE","POUCH","POUND","POUTY","POWER","PRANK","PRAWN","PREEN","PRESS","PRICE",
    "PRICK","PRIDE","PRIED","PRIME","PRIMO","PRINT","PRIOR","PRISM","PRIVY","PRIZE",
    "PROBE","PRONE","PRONG","PROOF","PROSE","PROUD","PROVE","PROWL","PROXY","PRUDE",
    "PRUNE","PSALM","PUBIC","PUDGY","PUFFY","PULPY","PULSE","PUNCH","PUPAL","PUPIL",
    "PUPPY","PUREE","PURER","PURGE","PURSE","PUSHY","PUTTY","PYGMY","QUACK","QUAIL",
    "QUAKE","QUALM","QUARK","QUART","QUASH","QUASI","QUEEN","QUEER","QUELL","QUERY",
    "QUEST","QUEUE","QUICK","QUIET","QUILL","QUILT","QUIRK","QUITE","QUOTA","QUOTE",
    "QUOTH","RABBI","RABID","RACER","RADAR","RADII","RADIO","RAINY","RAISE","RAJAH",
    "RALLY","RALPH","RAMEN","RANCH","RANDY","RANGE","RAPID","RARER","RASPY","RATIO",
    "RATTY","RAVEN","RAYON","RAZOR","REACH","REACT","READY","REALM","REARM","REBAR",
    "REBEL","REBUS","REBUT","RECAP","RECUR","RECUT","REEDY","REFER","REFIT","REGAL",
    "REHAB","REIGN","RELAX","RELAY","RELIC","REMIT","RENAL","RENEW","REPAY","REPEL",
    "REPLY","RERUN","RESET","RESIN","RETCH","RETRO","RETRY","REUSE","REVEL","REVUE",
    "RHINO","RHYME","RIDER","RIDGE","RIFLE","RIGHT","RIGID","RIGOR","RINSE","RIPEN",
    "RIPER","RISEN","RISER","RISKY","RIVAL","RIVER","RIVET","ROACH","ROAST","ROBIN",
    "ROBOT","ROCKY","RODEO","ROGER","ROGUE","ROOMY","ROOST","ROTOR","ROUGE","ROUGH",
    "ROUND","ROUSE","ROUTE","ROVER","ROWDY","ROWER","ROYAL","RUDDY","RUDER","RUGBY",
    "RULER","RUMBA","RUMOR","RUPEE","RURAL","RUSTY","SADLY","SAFER","SAINT","SALAD",
    "SALLY","SALON","SALSA","SALTY","SALVE","SALVO","SANDY","SANER","SAPPY","SASSY",
    "SATIN","SATYR","SAUCE","SAUCY","SAUNA","SAUTE","SAVOR","SAVOY","SAVVY","SCALD",
    "SCALE","SCALP","SCALY","SCAMP","SCANT","SCARE","SCARF","SCARY","SCENE","SCENT",
    "SCION","SCOFF","SCOLD","SCONE","SCOOP","SCOPE","SCORE","SCORN","SCOUR","SCOUT",
    "SCOWL","SCRAM","SCRAP","SCREE","SCREW","SCRUB","SCRUM","SCUBA","SEDAN","SEEDY",
    "SEGUE","SEIZE","SEMEN","SENSE","SEPIA","SERIF","SERUM","SERVE","SETUP","SEVEN",
    "SEVER","SEWER","SHACK","SHADE","SHADY","SHAFT","SHAKE","SHAKY","SHALE","SHALL",
    "SHALT","SHAME","SHANK","SHAPE","SHARD","SHARE","SHARK","SHARP","SHAVE","SHAWL",
    "SHEAR","SHEEN","SHEEP","SHEER","SHEET","SHEIK","SHELF","SHELL","SHIED","SHIFT",
    "SHINE","SHINY","SHIRE","SHIRK","SHIRT","SHOAL","SHOCK","SHONE","SHOOK","SHOOT",
    "SHORE","SHORN","SHORT","SHOUT","SHOVE","SHOWN","SHOWY","SHREW","SHRUB","SHRUG",
    "SHUCK","SHUNT","SHUSH","SHYLY","SIEGE","SIEVE","SIGHT","SIGMA","SILKY","SILLY",
    "SINCE","SINEW","SINGE","SIREN","SISSY","SIXTH","SIXTY","SKATE","SKIER","SKIFF",
    "SKILL","SKIMP","SKIRT","SKULK","SKULL","SKUNK","SLACK","SLAIN","SLANG","SLANT",
    "SLASH","SLATE","SLAVE","SLEEK","SLEEP","SLEET","SLEPT","SLICE","SLICK","SLIDE",
    "SLIME","SLIMY","SLING","SLINK","SLOOP","SLOPE","SLOSH","SLOTH","SLUMP","SLUNG",
    "SLUNK","SLURP","SLUSH","SLYLY","SMACK","SMALL","SMART","SMASH","SMEAR","SMELL",
    "SMELT","SMILE","SMIRK","SMITE","SMITH","SMOCK","SMOKE","SMOKY","SMOTE","SNACK",
    "SNAIL","SNAKE","SNAKY","SNARE","SNARL","SNEAK","SNEER","SNIDE","SNIFF","SNIPE",
    "SNOOP","SNORE","SNORT","SNOUT","SNOWY","SNUCK","SNUFF","SOAPY","SOBER","SOGGY",
    "SOLAR","SOLID","SOLVE","SONAR","SONIC","SOOTH","SOOTY","SORRY","SOUND","SOUTH",
    "SOWER","SPACE","SPADE","SPANK","SPARE","SPARK","SPASM","SPAWN","SPEAK","SPEAR",
    "SPECK","SPEED","SPELL","SPELT","SPEND","SPENT","SPERM","SPICE","SPICY","SPIED",
    "SPIEL","SPIKE","SPIKY","SPILL","SPILT","SPINE","SPINY","SPIRE","SPITE","SPLAT",
    "SPLIT","SPOIL","SPOKE","SPOOF","SPOOK","SPOOL","SPOON","SPORE","SPORT","SPOUT",
    "SPRAY","SPREE","SPRIG","SPUNK","SPURN","SPURT","SQUAD","SQUAT","SQUIB","STACK",
    "STAFF","STAGE","STAID","STAIN","STAIR","STAKE","STALE","STALK","STALL","STAMP",
    "STAND","STANK","STARE","STARK","START","STASH","STATE","STAVE","STEAD","STEAK",
    "STEAL","STEAM","STEED","STEEL","STEEP","STEER","STEIN","STERN","STICK","STIFF",
    "STILL","STILT","STING","STINK","STINT","STOCK","STOIC","STOKE","STOLE","STOMP",
    "STONE","STONY","STOOD","STOOL","STOOP","STORE","STORK","STORM","STORY","STOUT",
    "STOVE","STRAP","STRAW","STRAY","STRIP","STRUT","STUCK","STUDY","STUFF","STUMP",
    "STUNG","STUNK","STUNT","STYLE","SUAVE","SUGAR","SUING","SUITE","SULKY","SULLY",
    "SUMAC","SUNNY","SUPER","SURER","SURGE","SURLY","SUSHI","SWAMI","SWAMP","SWARM",
    "SWASH","SWATH","SWEAR","SWEAT","SWEEP","SWEET","SWELL","SWEPT","SWIFT","SWILL",
    "SWINE","SWING","SWIRL","SWISH","SWOON","SWOOP","SWORD","SWORE","SWORN","SWUNG",
    "SYNOD","SYRUP","TABBY","TABLE","TABOO","TACIT","TACKY","TAFFY","TAINT","TAKEN",
    "TAKER","TALLY","TALON","TAMER","TANGO","TANGY","TAPER","TAPIR","TARDY","TAROT",
    "TASTE","TASTY","TATTY","TAUNT","TAWNY","TEACH","TEARY","TEASE","TEDDY","TEETH",
    "TEMPO","TENET","TENOR","TENSE","TENTH","TEPEE","TEPID","TERRA","TERSE","TESTY",
    "THANK","THEFT","THEIR","THEME","THERE","THESE","THETA","THICK","THIEF","THIGH",
    "THING","THINK","THIRD","THONG","THORN","THOSE","THREE","THREW","THROB","THROW",
    "THRUM","THUMB","THUMP","THYME","TIARA","TIBIA","TIDAL","TIGER","TIGHT","TILDE",
    "TIMER","TIMID","TIPSY","TITAN","TITHE","TITLE","TOAST","TODAY","TODDY","TOKEN",
    "TONAL","TONGA","TONIC","TOOTH","TOPAZ","TOPIC","TORCH","TORSO","TORUS","TOTAL",
    "TOTEM","TOUCH","TOUGH","TOWEL","TOWER","TOXIC","TOXIN","TRACE","TRACK","TRACT",
    "TRADE","TRAIL","TRAIN","TRAIT","TRAMP","TRASH","TRAWL","TREAD","TREAT","TREND",
    "TRIAD","TRIAL","TRIBE","TRICE","TRICK","TRIED","TRIPE","TRITE","TROLL","TROOP",
    "TROPE","TROUT","TROVE","TRUCE","TRUCK","TRUER","TRULY","TRUMP","TRUNK","TRUSS",
    "TRUST","TRUTH","TRYST","TUBAL","TUBER","TULIP","TULLE","TUMOR","TUNIC","TURBO",
    "TUTOR","TWANG","TWEAK","TWEED","TWEET","TWICE","TWINE","TWIRL","TWIST","TWIXT",
    "TYING","UDDER","ULCER","ULTRA","UMBRA","UNCLE","UNCUT","UNDER","UNDID","UNDUE",
    "UNFED","UNFIT","UNIFY","UNION","UNITE","UNITY","UNLIT","UNMET","UNSET","UNTIE",
    "UNTIL","UNWED","UNZIP","UPPER","UPSET","URBAN","URINE","USAGE","USHER","USING",
    "USUAL","USURP","UTILE","UTTER","VAGUE","VALET","VALID","VALOR","VALUE","VALVE",
    "VAPID","VAPOR","VAULT","VAUNT","VEGAN","VENOM","VENUE","VERGE","VERSE","VERSO",
    "VERVE","VICAR","VIDEO","VIGIL","VIGOR","VILLA","VINYL","VIOLA","VIPER","VIRAL",
    "VIRUS","VISIT","VISOR","VISTA","VITAL","VIVID","VIXEN","VOCAL","VODKA","VOGUE",
    "VOICE","VOILA","VOMIT","VOTER","VOUCH","VOWEL","VYING","WACKY","WAFER","WAGER",
    "WAGON","WAIST","WAIVE","WALTZ","WARTY","WASTE","WATCH","WATER","WAVER","WAXEN",
    "WEARY","WEAVE","WEDGE","WEEDY","WEIGH","WEIRD","WELCH","WELSH","WENCH","WHACK",
    "WHALE","WHARF","WHEAT","WHEEL","WHELP","WHERE","WHICH","WHIFF","WHILE","WHINE",
    "WHINY","WHIRL","WHISK","WHITE","WHOLE","WHOOP","WHOSE","WIDEN","WIDER","WIDOW",
    "WIDTH","WIELD","WIGHT","WILLY","WIMPY","WINCE","WINCH","WINDY","WISER","WISPY",
    "WITCH","WITTY","WOKEN","WOMAN","WOMEN","WOODY","WOOER","WOOLY","WOOZY","WORDY",
    "WORLD","WORRY","WORSE","WORST","WORTH","WOULD","WOUND","WOVEN","WRACK","WRATH",
    "WREAK","WRECK","WREST","WRING","WRIST","WRITE","WRONG","WROTE","WRUNG","WRYLY",
    "YACHT","YEARN","YEAST","YIELD","YOUNG","YOUTH","ZEBRA","ZESTY","ZONAL"
  ];

  const MAX_GUESSES = 6;
  const WORD_LEN = 5;
  const KEY_ROWS = [
    ["Q","W","E","R","T","Y","U","I","O","P"],
    ["A","S","D","F","G","H","J","K","L"],
    ["ENTER","Z","X","C","V","B","N","M","DEL"]
  ];

  // Official Wordle scoring: exact greens first, then yellows up to remaining target counts
  function scoreGuess(guess, target) {
    const result = ["absent", "absent", "absent", "absent", "absent"];
    const remaining = {};

    for (let i = 0; i < WORD_LEN; i++) {
      if (guess[i] === target[i]) {
        result[i] = "correct";
      } else {
        remaining[target[i]] = (remaining[target[i]] || 0) + 1;
      }
    }

    for (let i = 0; i < WORD_LEN; i++) {
      if (result[i] !== "correct" && remaining[guess[i]] > 0) {
        result[i] = "present";
        remaining[guess[i]] = remaining[guess[i]] - 1;
      }
    }

    return result;
  }

  function rankState(state) {
    if (state === "correct") return 3;
    if (state === "present") return 2;
    if (state === "absent") return 1;
    return 0;
  }

  function mount(container, options) {
    const target = WORDS[Math.floor(options.rng() * WORDS.length)];

    let guesses = [];
    let current = "";
    let finished = false;
    let won = false;

    if (options.savedState && options.savedState.target === target) {
      guesses = options.savedState.guesses || [];
      finished = Boolean(options.savedState.finished);
      won = Boolean(options.savedState.won);
    }

    const wrapper = document.createElement("div");
    wrapper.className = "wordle-wrap";

    const statusEl = document.createElement("p");
    statusEl.className = "game-status";

    const boardEl = document.createElement("div");
    boardEl.className = "wordle-board";

    const keyboardEl = document.createElement("div");
    keyboardEl.className = "wordle-keyboard";

    const footerEl = document.createElement("div");
    footerEl.className = "game-footer";

    wrapper.appendChild(statusEl);
    wrapper.appendChild(boardEl);
    wrapper.appendChild(keyboardEl);
    wrapper.appendChild(footerEl);
    container.appendChild(wrapper);

    function setMessage(msg) {
      statusEl.textContent = msg;
    }

    function save() {
      options.onSave({
        target: target,
        guesses: guesses,
        finished: finished,
        won: won
      });
    }

    function render() {
      // Build keyboard state map
      const keyStates = {};
      for (const g of guesses) {
        const scores = scoreGuess(g, target);
        for (let i = 0; i < WORD_LEN; i++) {
          const ch = g[i];
          if (rankState(scores[i]) > rankState(keyStates[ch])) {
            keyStates[ch] = scores[i];
          }
        }
      }

      // Render 6x5 board
      boardEl.innerHTML = "";
      for (let r = 0; r < MAX_GUESSES; r++) {
        const row = document.createElement("div");
        row.className = "wordle-row";

        const isSubmitted = r < guesses.length;
        const isCurrent = r === guesses.length && !finished;
        const text = isSubmitted ? guesses[r] : (isCurrent ? current : "");
        const scores = isSubmitted ? scoreGuess(text, target) : null;

        for (let c = 0; c < WORD_LEN; c++) {
          const tile = document.createElement("div");
          const ch = text[c] || "";
          tile.className = "wordle-tile" +
            (ch ? " filled" : "") +
            (scores ? " " + scores[c] : "");
          tile.textContent = ch;
          row.appendChild(tile);
        }
        boardEl.appendChild(row);
      }

      // Render keyboard
      keyboardEl.innerHTML = "";
      for (const rowKeys of KEY_ROWS) {
        const rowEl = document.createElement("div");
        rowEl.className = "kb-row";
        for (const key of rowKeys) {
          const btn = document.createElement("button");
          const st = keyStates[key] || "";
          btn.type = "button";
          btn.className = "kb-key" +
            (key.length > 1 ? " wide" : "") +
            (st ? " " + st : "");
          btn.textContent = key === "DEL" ? "⌫" : key;
          btn.disabled = finished;
          btn.addEventListener("click", function () {
            handleInput(key);
          });
          rowEl.appendChild(btn);
        }
        keyboardEl.appendChild(rowEl);
      }

      // Footer / Practice button
      footerEl.innerHTML = "";
      if (finished && options.mode === "practice") {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "secondary-btn";
        nextBtn.textContent = "Play Another Word";
        nextBtn.addEventListener("click", function () {
          options.onNewPractice();
        });
        footerEl.appendChild(nextBtn);
      }
    }

    function submitGuess() {
      if (current.length < WORD_LEN) {
        setMessage("Need 5 letters.");
        return;
      }
      if (!/[AEIOUY]/.test(current)) {
        setMessage("Enter a real 5-letter word.");
        return;
      }

      guesses.push(current);
      const guessWord = current;
      current = "";

      if (guessWord === target) {
        finished = true;
        won = true;
        setMessage("Solved in " + guesses.length + "/" + MAX_GUESSES + "! Word: " + target);
        save();
        render();
        options.onComplete({ won: true, summary: guesses.length + "/6" });
        return;
      }

      if (guesses.length >= MAX_GUESSES) {
        finished = true;
        won = false;
        setMessage("Out of tries! The word was " + target + ".");
        save();
        render();
        options.onComplete({ won: false, summary: "X/6" });
        return;
      }

      setMessage((MAX_GUESSES - guesses.length) + " tries left");
      save();
      render();
    }

    function handleInput(key) {
      if (finished) return;
      if (key === "ENTER") {
        submitGuess();
      } else if (key === "DEL" || key === "BACKSPACE") {
        current = current.slice(0, -1);
        render();
      } else if (/^[A-Z]$/.test(key) && current.length < WORD_LEN) {
        current = current + key;
        render();
      }
    }

    function onKeyDown(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toUpperCase();
      if (key === "ENTER" || key === "BACKSPACE" || /^[A-Z]$/.test(key)) {
        e.preventDefault();
        handleInput(key);
      }
    }

    window.addEventListener("keydown", onKeyDown);

    if (finished) {
      setMessage(won
        ? "Solved today's Wordle in " + guesses.length + "/" + MAX_GUESSES + "! Word: " + target
        : "Today's Wordle ended. The word was " + target + ".");
    } else {
      setMessage(options.mode === "daily"
        ? "Daily Wordle (" + options.dateKey + ") · Guess the 5-letter word"
        : "Practice Wordle · Guess the 5-letter word");
    }

    render();

    return function cleanup() {
      window.removeEventListener("keydown", onKeyDown);
    };
  }

  DailyArcade.registerGame({
    id: "wordle",
    name: "Wordle",
    words: WORDS,
    scoreGuess: scoreGuess,
    mount: mount
  });
})();
