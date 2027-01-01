// The Partner Offers' sample copy: one record per sample business (in the order of Brands.profiles), each with
// its banner lines and the two offers it can make, a game-day one and an affiliate one. Copied from the
// developer's partner-copy.js by docs/ui/graphics-studio-parity/port-tools/port_partner.py. Every offer is
// illustrative.

export interface PartnerOfferCopy {
  benefit: string;
  qualifier: string;
  terms: string[];
  description: string;
  code: string;
}

export interface PartnerCopyRecord {
  line1: string;
  line2: string;
  highlight: string;
  // What the sample photo shows, for the offer's image description.
  alt: string;
  game_day: PartnerOfferCopy;
  affiliate: PartnerOfferCopy;
}

export const PartnerCopy: PartnerCopyRecord[] = [
  {
    "line1": "READY FOR",
    "line2": "THE",
    "highlight": "SEASON",
    "alt": "Sports medicine clinician in teal scrubs",
    "game_day": {
      "benefit": "OPEN HOUSE",
      "qualifier": "a family clinic tour",
      "terms": [
        "Valid on game days through Aug 31",
        "Families welcome, no appointment needed",
        "Show your pass at the welcome desk"
      ],
      "description": "Bring your questions to our sports medicine team before the season begins.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE GUIDE",
      "qualifier": "a sports physical checklist",
      "terms": [
        "Available to all families through Aug 31",
        "Open the guide from your Wallet",
        "No purchase or referral fee"
      ],
      "description": "Download a checklist of what to bring to your athlete’s next sports physical.",
      "code": ""
    }
  },
  {
    "line1": "HOME GAMES",
    "line2": "ROAD",
    "highlight": "TRIPS",
    "alt": "Family looking at a house from the driveway",
    "game_day": {
      "benefit": "DROP-IN Q&A",
      "qualifier": "a home and auto workshop",
      "terms": [
        "Valid on game days through Aug 31",
        "Open to all fans, no policy required",
        "Present your pass at the booth"
      ],
      "description": "Bring your questions about home and auto insurance to our game day booth.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE TOOLKIT",
      "qualifier": "your home inventory workbook",
      "terms": [
        "Available to all households through Aug 31",
        "Download the workbook from your Wallet",
        "No purchase or referral fee"
      ],
      "description": "Use our room-by-room worksheet to make a record of your belongings.",
      "code": ""
    }
  },
  {
    "line1": "BIG GRINS",
    "line2": "IN THE",
    "highlight": "STANDS",
    "alt": "Smiling dental professional in a treatment room",
    "game_day": {
      "benefit": "SMILE DAY",
      "qualifier": "a behind-the-scenes dental tour",
      "terms": [
        "Valid on game days through Aug 31",
        "Family tours only, no exam included",
        "Show your pass at reception"
      ],
      "description": "Bring the kids along to meet our dental team and explore the office.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE CHART",
      "qualifier": "a printable brushing tracker",
      "terms": [
        "Available to all families through Aug 31",
        "Open the chart from your Wallet",
        "No purchase or referral fee"
      ],
      "description": "Print a weekly brushing chart for each member of the family.",
      "code": ""
    }
  },
  {
    "line1": "DRIVING MORE",
    "line2": "THAN",
    "highlight": "GAMES",
    "alt": "Young soccer player and family packing a blue SUV",
    "game_day": {
      "benefit": "$300 OFF",
      "qualifier": "your next vehicle purchase",
      "terms": [
        "Valid on eligible vehicles through Aug 31",
        "One offer per family",
        "Show your pass before signing"
      ],
      "description": "For the families behind every ride to practice. Claim once to save to your Wallet.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$40 OFF",
      "qualifier": "a roof rack or cargo liner",
      "terms": [
        "Valid through Aug 31, one per household",
        "Enter your code on accessory orders over $200",
        "We may earn a commission on purchases."
      ],
      "description": "Get your car ready for a season of sports bags, folding chairs and road trips.",
      "code": "ROAD40"
    }
  },
  {
    "line1": "TEAM COLORS",
    "line2": "ALL",
    "highlight": "WEEK",
    "alt": "Fan in a burnt orange hoodie",
    "game_day": {
      "benefit": "25% OFF",
      "qualifier": "a game day hoodie",
      "terms": [
        "Valid on game days through Aug 31",
        "One hoodie per fan from the team rack",
        "Show this pass at checkout"
      ],
      "description": "Wear your colors from the first whistle to the ride home.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE SHIPPING",
      "qualifier": "apparel orders of $50 or more",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code for standard shipping",
        "We may earn a commission on purchases."
      ],
      "description": "Pick your hoodie, add a cap and get the whole order shipped to your door.",
      "code": "COURT50"
    }
  },
  {
    "line1": "TURN UP",
    "line2": "THE",
    "highlight": "CROWD",
    "alt": "Silver wireless headphones on a violet background",
    "game_day": {
      "benefit": "20% OFF",
      "qualifier": "select wireless headphones",
      "terms": [
        "Valid on game days through Aug 31",
        "One pair per ticket holder",
        "Show your ticket and pass at checkout"
      ],
      "description": "Pick the pair for your pregame playlist at the arena pop-up.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$15 OFF",
      "qualifier": "a portable speaker",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code on speakers over $75",
        "We may earn a commission on purchases."
      ],
      "description": "Take the team playlist to your next tailgate with a portable speaker.",
      "code": "AUDIO15"
    }
  },
  {
    "line1": "FIND YOUR",
    "line2": "NEXT",
    "highlight": "GEAR",
    "alt": "Bright green running shoe on a dark backdrop",
    "game_day": {
      "benefit": "15% OFF",
      "qualifier": "select training shoes",
      "terms": [
        "Valid on game days through Aug 31",
        "One pair per guest, in store only",
        "Present this pass before payment"
      ],
      "description": "Try on your next pair at our game day shoe fitting.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE SOCKS",
      "qualifier": "with a pair of running shoes",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add socks and shoes, then enter the code",
        "We may earn a commission on purchases."
      ],
      "description": "Save a pair of cushioned socks for the next long run.",
      "code": "MILES"
    }
  },
  {
    "line1": "PLAN FOR",
    "line2": "EVERY",
    "highlight": "SEASON",
    "alt": "A customer holding a green payment card",
    "game_day": {
      "benefit": "FREE WORKSHOP",
      "qualifier": "a family budget session",
      "terms": [
        "Valid on game days through Aug 31",
        "No membership or account required",
        "Show your pass at the workshop desk"
      ],
      "description": "Map out equipment, travel and registration costs with a family budgeting coach.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE PLANNER",
      "qualifier": "a tournament budget workbook",
      "terms": [
        "Open to all families through Aug 31",
        "Open the workbook from your Wallet",
        "No purchase or referral fee"
      ],
      "description": "Plan for lodging, meals and gas before the next tournament trip.",
      "code": ""
    }
  },
  {
    "line1": "TRAIN WITH",
    "line2": "THE",
    "highlight": "TEAM",
    "alt": "Athlete lifting kettlebells in a training gym",
    "game_day": {
      "benefit": "FREE DAY PASS",
      "qualifier": "one coached gym session",
      "terms": [
        "Valid on game days through Aug 31",
        "First visit only, ages 18 and up",
        "Check in with this pass at the desk"
      ],
      "description": "Join a coach for a small-group workout before the home game.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$20 OFF",
      "qualifier": "a four-class training pack",
      "terms": [
        "Valid through Aug 31, one per household",
        "Enter your code for a first pack, ages 18+",
        "We may earn a commission on purchases."
      ],
      "description": "Try four strength classes on a schedule that works around your team’s games.",
      "code": "TRAIN20"
    }
  },
  {
    "line1": "ROAD GAME",
    "line2": "HOME",
    "highlight": "COMFORT",
    "alt": "Resort swimming pool lined with palm trees",
    "game_day": {
      "benefit": "15% OFF",
      "qualifier": "a tournament weekend stay",
      "terms": [
        "Valid on game days through Aug 31",
        "Select rooms for registered teams",
        "Call to book and mention your code"
      ],
      "description": "Stay close to the action with a team rate for visiting families.",
      "code": "AWAY15"
    },
    "affiliate": {
      "benefit": "THIRD NIGHT $49",
      "qualifier": "on select weekend stays",
      "terms": [
        "Valid through Aug 31, one per household",
        "Book three eligible nights using your code",
        "We may earn a commission on purchases."
      ],
      "description": "Make it a long weekend when you book two nights at the standard rate.",
      "code": "NIGHT3"
    }
  },
  {
    "line1": "BUILD FOR",
    "line2": "THE HOME",
    "highlight": "TEAM",
    "alt": "Yellow power drill and tools on a workbench",
    "game_day": {
      "benefit": "FREE ESTIMATE",
      "qualifier": "one home repair project",
      "terms": [
        "Valid on game days through Aug 31",
        "Local homeowners, one estimate per home",
        "Show your pass at our stadium booth"
      ],
      "description": "Meet our crew at the game and book a walk-through for your next repair.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$25 OFF",
      "qualifier": "a home tool kit",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code on tool kits over $100",
        "We may earn a commission on purchases."
      ],
      "description": "Get the basic tools for your next weekend project in one box.",
      "code": "KIT25"
    }
  },
  {
    "line1": "FILL THE",
    "line2": "TEAM",
    "highlight": "COOLER",
    "alt": "Bag of groceries filled with fresh vegetables",
    "game_day": {
      "benefit": "$10 OFF",
      "qualifier": "a grocery order of $60 or more",
      "terms": [
        "Valid on game days through Aug 31",
        "One trip per household, in store only",
        "Show your pass before payment"
      ],
      "description": "Pick up fruit, snacks and cold drinks for the whole sideline.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE PICKUP",
      "qualifier": "online orders of $35 or more",
      "terms": [
        "Valid through Aug 31, one per household",
        "Enter the code when choosing a pickup slot",
        "We may earn a commission on purchases."
      ],
      "description": "Load your cart before practice and pick it up on your way home.",
      "code": "GROVE35"
    }
  },
  {
    "line1": "AFTER THE GAME",
    "line2": "STACK",
    "highlight": "IT UP",
    "alt": "Double cheeseburger on a toasted bun",
    "game_day": {
      "benefit": "2 FOR $16",
      "qualifier": "two classic cheeseburgers",
      "terms": [
        "Valid on game days through Aug 31",
        "Classic burgers only, one pair per guest",
        "Show this pass at the counter"
      ],
      "description": "Grab a burger for yourself and a second one for your favorite fan.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE FRIES",
      "qualifier": "with any burger combo",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add fries and a combo, then enter your code",
        "We may earn a commission on purchases."
      ],
      "description": "Add a side of seasoned fries to your next pickup order.",
      "code": "STACKED"
    }
  },
  {
    "line1": "ONE TEAM",
    "line2": "TWO",
    "highlight": "PIES",
    "alt": "Slice of hot pepperoni pizza with melted cheese",
    "game_day": {
      "benefit": "2 FOR $24",
      "qualifier": "two large one-topping pizzas",
      "terms": [
        "Valid on game days through Aug 31",
        "One deal per family, carryout only",
        "Show this pass when you order"
      ],
      "description": "Bring home a pair of hot pies for the postgame crowd.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$5 OFF",
      "qualifier": "pizza delivery orders over $30",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use the code online, delivery fees apply",
        "We may earn a commission on purchases."
      ],
      "description": "Order from the stands and have dinner delivered after the final whistle.",
      "code": "SLICE5"
    }
  },
  {
    "line1": "TACO TIME",
    "line2": "AFTER",
    "highlight": "KICKOFF",
    "alt": "Three street tacos with fresh lime wedges",
    "game_day": {
      "benefit": "3 FOR $9",
      "qualifier": "three street tacos",
      "terms": [
        "Valid on game days through Aug 31",
        "Choose from the game day menu",
        "Show this pass before you order"
      ],
      "description": "Pick your own trio of tacos at the stadium stand.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE GUAC",
      "qualifier": "with a taco kit for four",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add the kit and enter your code at checkout",
        "We may earn a commission on purchases."
      ],
      "description": "Set up a taco bar at home with an extra side of guacamole.",
      "code": "GUAC4"
    }
  },
  {
    "line1": "WINGS FOR",
    "line2": "THE WHOLE",
    "highlight": "CREW",
    "alt": "Crispy glazed chicken wings and dipping sauce",
    "game_day": {
      "benefit": "12 FOR $12",
      "qualifier": "a dozen classic wings",
      "terms": [
        "Valid on game days through Aug 31",
        "One dozen per guest, classic flavors only",
        "Show this pass at the counter"
      ],
      "description": "Split a dozen wings with a friend and pick your favorite sauce.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$8 OFF",
      "qualifier": "a 30-wing party tray",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code on an online pickup order",
        "We may earn a commission on purchases."
      ],
      "description": "Feed the watch party with three flavors of wings in one tray.",
      "code": "WINGS8"
    }
  },
  {
    "line1": "EARLY GAME",
    "line2": "FIRST",
    "highlight": "SIP",
    "alt": "Iced latte on a café counter",
    "game_day": {
      "benefit": "2 FOR 1",
      "qualifier": "two iced lattes",
      "terms": [
        "Valid on game days through Aug 31",
        "Equal or smaller size, before noon",
        "Show this pass to the barista"
      ],
      "description": "Bring your carpool crew. Buy one iced latte and the second is on us.",
      "code": ""
    },
    "affiliate": {
      "benefit": "15% OFF",
      "qualifier": "your first bag of coffee",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code on a first online order",
        "We may earn a commission on purchases."
      ],
      "description": "Brew the house blend at home before your next early kickoff.",
      "code": "BREW15"
    }
  },
  {
    "line1": "MAKE IT",
    "line2": "A",
    "highlight": "DOUBLE",
    "alt": "Pink ice cream scoops in a waffle cone",
    "game_day": {
      "benefit": "FREE SCOOP",
      "qualifier": "with a regular cone",
      "terms": [
        "Valid on game days through Aug 31",
        "One extra scoop per paid cone",
        "Show your pass before choosing flavors"
      ],
      "description": "Celebrate the final whistle with a second scoop in a flavor of your choice.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$6 OFF",
      "qualifier": "a four-pint bundle",
      "terms": [
        "Valid through Aug 31, one per household",
        "Apply the code to a four-pint pickup order",
        "We may earn a commission on purchases."
      ],
      "description": "Mix and match four pints for the freezer and save on the set.",
      "code": "PINT6"
    }
  },
  {
    "line1": "GOOD GAME",
    "line2": "GREAT",
    "highlight": "ROLLS",
    "alt": "Assorted sushi rolls on a dark plate",
    "game_day": {
      "benefit": "20% OFF",
      "qualifier": "two or more signature rolls",
      "terms": [
        "Valid on game days through Aug 31",
        "Signature rolls only, one offer per table",
        "Show your pass to your server"
      ],
      "description": "Share sushi rolls with the team after the game.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE EDAMAME",
      "qualifier": "with a sushi platter",
      "terms": [
        "Valid through Aug 31, one per household",
        "Apply the code to a platter order online",
        "We may earn a commission on purchases."
      ],
      "description": "Start the team dinner with steamed edamame on the house.",
      "code": "MORI"
    }
  },
  {
    "line1": "LOW AND SLOW",
    "line2": "AFTER THE",
    "highlight": "GAME",
    "alt": "Slices of smoked beef brisket on a board",
    "game_day": {
      "benefit": "$8 OFF",
      "qualifier": "a brisket platter for four",
      "terms": [
        "Valid on game days through Aug 31",
        "One platter per family, while supplies last",
        "Show your pass at the counter"
      ],
      "description": "Come hungry after the game for smoked brisket and family-size sides.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$12 OFF",
      "qualifier": "a barbecue catering order",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code on catering orders over $120",
        "We may earn a commission on purchases."
      ],
      "description": "Bring pulled pork, brisket and all the fixings to your team banquet.",
      "code": "SMOKE12"
    }
  },
  {
    "line1": "BUILD YOUR",
    "line2": "WINNING",
    "highlight": "BOWL",
    "alt": "Colorful grain bowl with avocado and greens",
    "game_day": {
      "benefit": "$3 OFF",
      "qualifier": "a custom grain bowl",
      "terms": [
        "Valid on game days through Aug 31",
        "One full-size bowl per guest",
        "Show this pass at the salad bar"
      ],
      "description": "Choose a grain, fresh greens and toppings for a quick postgame meal.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE TOPPING",
      "qualifier": "with any salad or bowl",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add one premium topping and use your code",
        "We may earn a commission on purchases."
      ],
      "description": "Add avocado or roasted seeds to your usual order at no extra cost.",
      "code": "GREENS"
    }
  },
  {
    "line1": "BIG GAME",
    "line2": "BIGGER",
    "highlight": "SUBS",
    "alt": "Deli sandwich with lettuce and sliced meats",
    "game_day": {
      "benefit": "FREE SIDE",
      "qualifier": "with a full-size sandwich",
      "terms": [
        "Valid on game days through Aug 31",
        "One standard side per full-size sub",
        "Show your pass when you order"
      ],
      "description": "Choose chips or slaw to go with your game day sub.",
      "code": ""
    },
    "affiliate": {
      "benefit": "10% OFF",
      "qualifier": "a sandwich tray for eight",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use the code when you preorder a tray",
        "We may earn a commission on purchases."
      ],
      "description": "Pack lunch for the away game with a tray of assorted subs.",
      "code": "SUBS10"
    }
  },
  {
    "line1": "BAKED FOR",
    "line2": "THE",
    "highlight": "BLEACHERS",
    "alt": "Golden butter croissants on a plate",
    "game_day": {
      "benefit": "6 FOR $15",
      "qualifier": "a box of butter croissants",
      "terms": [
        "Valid on game days through Aug 31",
        "One box per person, while supplies last",
        "Show this pass at the bakery counter"
      ],
      "description": "Pick up a fresh half-dozen to share before the morning game.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE COOKIE",
      "qualifier": "with a bakery order over $15",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add a cookie and enter the code online",
        "We may earn a commission on purchases."
      ],
      "description": "Make room for a chocolate chip cookie in your pastry box.",
      "code": "CRUMB"
    }
  },
  {
    "line1": "FUEL UP",
    "line2": "BEFORE",
    "highlight": "TIPOFF",
    "alt": "Stack of pancakes with fresh fruit and syrup",
    "game_day": {
      "benefit": "KIDS EAT FREE",
      "qualifier": "with an adult breakfast",
      "terms": [
        "Valid on game days through Aug 31",
        "One child 10 or under per adult entrée",
        "Show this pass to your server before noon"
      ],
      "description": "Start the game day routine with pancakes for your youngest fan.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$5 OFF",
      "qualifier": "a family brunch box",
      "terms": [
        "Valid through Aug 31, one per household",
        "Enter the code when ordering for pickup",
        "We may earn a commission on purchases."
      ],
      "description": "Order a pancake breakfast for four to take to your next tournament.",
      "code": "BRUNCH5"
    }
  },
  {
    "line1": "MEET THE",
    "line2": "MOVEMENT",
    "highlight": "TEAM",
    "alt": "Therapist working with an athlete in a gym",
    "game_day": {
      "benefit": "STUDIO TOUR",
      "qualifier": "a family open house",
      "terms": [
        "Valid on game days through Aug 31",
        "Open to families, no treatment included",
        "Show your pass when you arrive"
      ],
      "description": "Explore the movement lab and meet the therapists behind the scenes.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE JOURNAL",
      "qualifier": "a printable activity log",
      "terms": [
        "Available to all fans through Aug 31",
        "Download your journal from your Wallet",
        "No purchase or referral fee"
      ],
      "description": "Keep a simple record of workouts, rest days and personal goals in one place.",
      "code": ""
    }
  },
  {
    "line1": "SUNNY DAYS",
    "line2": "CLEAR",
    "highlight": "VIEWS",
    "alt": "Brown eyeglass frames on a sunny pink surface",
    "game_day": {
      "benefit": "15% OFF",
      "qualifier": "select sports sunglasses",
      "terms": [
        "Valid on game days through Aug 31",
        "Nonprescription sunglasses only",
        "Show your pass at the store"
      ],
      "description": "Find a pair of shades for long afternoons in the stands.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE CASE",
      "qualifier": "with select sunglasses",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use the code on nonprescription styles",
        "We may earn a commission on purchases."
      ],
      "description": "Keep your sunglasses safe in your sports bag with a hard-shell case.",
      "code": "SHADES"
    }
  },
  {
    "line1": "AFTER PRACTICE",
    "line2": "STUDY",
    "highlight": "TIME",
    "alt": "Colorful stack of school books and pencils",
    "game_day": {
      "benefit": "FREE STUDY HALL",
      "qualifier": "one guided homework session",
      "terms": [
        "Valid on game days through Aug 31",
        "One trial per student with parent consent",
        "Show this pass at check-in"
      ],
      "description": "Meet a tutor and get a jump on assignments before the weekend tournament.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$10 OFF",
      "qualifier": "a month of group tutoring",
      "terms": [
        "Valid through Aug 31, one per household",
        "Parents can use this code on month one",
        "We may earn a commission on purchases."
      ],
      "description": "Build a weekly study routine that fits between practices and games.",
      "code": "STUDY10"
    }
  },
  {
    "line1": "FIND YOUR",
    "line2": "HOME",
    "highlight": "FIELD",
    "alt": "A two-story home with a front lawn",
    "game_day": {
      "benefit": "OPEN HOUSE",
      "qualifier": "a guided neighborhood tour",
      "terms": [
        "Valid on game days through Aug 31",
        "Open to all visitors, no purchase required",
        "Check in at our booth to reserve a tour"
      ],
      "description": "Explore homes near the fields and take home a map of local recreation spots.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE CHECKLIST",
      "qualifier": "a printable moving planner",
      "terms": [
        "Available to all visitors through Aug 31",
        "Get the planner from your Wallet",
        "No purchase or referral fee"
      ],
      "description": "Plan your next move with a room-by-room packing list and calendar.",
      "code": ""
    }
  },
  {
    "line1": "FRESH CUTS",
    "line2": "FOR",
    "highlight": "KICKOFF",
    "alt": "Barber trimming a client’s hair",
    "game_day": {
      "benefit": "$5 OFF",
      "qualifier": "a game day haircut",
      "terms": [
        "Valid on game days through Aug 31",
        "One standard haircut per guest",
        "Show your pass before your appointment"
      ],
      "description": "Get a fresh cut on your way to the stadium.",
      "code": ""
    },
    "affiliate": {
      "benefit": "15% OFF",
      "qualifier": "barber shop styling products",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code online for select hair products",
        "We may earn a commission on purchases."
      ],
      "description": "Take your favorite styling cream or pomade home between cuts.",
      "code": "STYLE15"
    }
  },
  {
    "line1": "ROAD GAMES",
    "line2": "START",
    "highlight": "HERE",
    "alt": "Technician fitting a wheel in an auto shop",
    "game_day": {
      "benefit": "$20 OFF",
      "qualifier": "a four-wheel alignment",
      "terms": [
        "Valid on game days through Aug 31",
        "One alignment per vehicle, appointment needed",
        "Present the pass at service check-in"
      ],
      "description": "Get your car ready for a full schedule of away games.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$50 OFF",
      "qualifier": "a set of four tires",
      "terms": [
        "Valid through Aug 31, one per household",
        "Enter the code on select tires before tax",
        "We may earn a commission on purchases."
      ],
      "description": "Choose a matching set of four tires for the family car.",
      "code": "TIRES50"
    }
  },
  {
    "line1": "FOLLOW THE",
    "line2": "TEAM",
    "highlight": "ANYWHERE",
    "alt": "Airplane wing over the clouds at sunset",
    "game_day": {
      "benefit": "10% OFF",
      "qualifier": "select tournament packages",
      "terms": [
        "Valid on game days through Aug 31",
        "One booking per traveling family",
        "Mention this code when calling to book"
      ],
      "description": "Plan the next away weekend with a package for the whole family.",
      "code": "AWAY10"
    },
    "affiliate": {
      "benefit": "$25 OFF",
      "qualifier": "a rental car for three days",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use the code on rentals of 3 days or more",
        "We may earn a commission on purchases."
      ],
      "description": "Pick up the keys at the airport and drive straight to the tournament.",
      "code": "DRIVE25"
    }
  },
  {
    "line1": "BEST SEAT",
    "line2": "IN THE",
    "highlight": "HOUSE",
    "alt": "Green sofa and accent pillows in a living room",
    "game_day": {
      "benefit": "20% OFF",
      "qualifier": "select living room sofas",
      "terms": [
        "Valid on game days through Aug 31",
        "One select sofa per household",
        "Show your pass in the showroom"
      ],
      "description": "Make room for friends and family at your next watch party.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE DELIVERY",
      "qualifier": "furniture orders over $500",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code in eligible delivery areas",
        "We may earn a commission on purchases."
      ],
      "description": "Get your new watch party setup delivered to your door.",
      "code": "HOME500"
    }
  },
  {
    "line1": "KEEP THE",
    "line2": "BALL",
    "highlight": "ROLLING",
    "alt": "Bowling ball and pins under neon lights",
    "game_day": {
      "benefit": "2 FOR 1",
      "qualifier": "two games of bowling",
      "terms": [
        "Valid on game days through Aug 31",
        "Same bowler, same day, shoes extra",
        "Show your pass at the lane desk"
      ],
      "description": "Trade the stands for the lanes. Your second game is on us.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$10 OFF",
      "qualifier": "a family bowling package",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use the code to book a family lane online",
        "We may earn a commission on purchases."
      ],
      "description": "Reserve a lane and shoes for four for a night out with the family.",
      "code": "LANE10"
    }
  },
  {
    "line1": "FOR FANS",
    "line2": "ON FOUR",
    "highlight": "PAWS",
    "alt": "Golden retriever sitting in the grass",
    "game_day": {
      "benefit": "$8 OFF",
      "qualifier": "pet supplies of $45 or more",
      "terms": [
        "Valid on game days through Aug 31",
        "One in-store order per household",
        "Show your pass at checkout"
      ],
      "description": "Pick up treats and a new leash for the family’s four-legged fan.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE TOY",
      "qualifier": "with a bag of dog food",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add a select toy and food, then use the code",
        "We may earn a commission on purchases."
      ],
      "description": "Add a tug toy to your dog’s next food order for a little extra playtime.",
      "code": "FETCH"
    }
  },
  {
    "line1": "GAME DAY",
    "line2": "STAY",
    "highlight": "CONNECTED",
    "alt": "Blue smartphone with a triple camera",
    "game_day": {
      "benefit": "15% OFF",
      "qualifier": "select phone accessories",
      "terms": [
        "Valid on game days through Aug 31",
        "One accessory per fan at the stadium kiosk",
        "Show the pass before payment"
      ],
      "description": "Bring a spare charger or phone case to the stands.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$10 OFF",
      "qualifier": "a portable charger",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use the code on chargers priced over $40",
        "We may earn a commission on purchases."
      ],
      "description": "Pack a little extra power for doubleheaders and overtime.",
      "code": "POWER10"
    }
  },
  {
    "line1": "SENIOR NIGHT",
    "line2": "IN FULL",
    "highlight": "BLOOM",
    "alt": "Fresh bouquet of colorful flowers in a vase",
    "game_day": {
      "benefit": "$5 OFF",
      "qualifier": "a senior night bouquet",
      "terms": [
        "Valid on game days through Aug 31",
        "One bouquet per senior, preorder required",
        "Show the pass when you collect the flowers"
      ],
      "description": "Pick out flowers in team colors for your graduating athlete.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE VASE",
      "qualifier": "with a bouquet over $35",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add a standard vase and apply the code",
        "We may earn a commission on purchases."
      ],
      "description": "Send flowers and a keepsake glass vase to a favorite coach or volunteer.",
      "code": "BLOOM"
    }
  },
  {
    "line1": "PASTA NIGHT",
    "line2": "TEAM",
    "highlight": "STYLE",
    "alt": "Spaghetti with tomato sauce and fresh basil",
    "game_day": {
      "benefit": "DINNER FOR $32",
      "qualifier": "two pastas and a shared salad",
      "terms": [
        "Valid on game days through Aug 31",
        "One dinner set per pair, dine-in only",
        "Show the pass when ordering"
      ],
      "description": "Share a house salad and pick two favorite pasta dishes after the game.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$7 OFF",
      "qualifier": "a family lasagna tray",
      "terms": [
        "Valid through Aug 31, one per household",
        "Enter the code on a full family tray",
        "We may earn a commission on purchases."
      ],
      "description": "Pick up a baked lasagna for four on the way home from practice.",
      "code": "PASTA7"
    }
  },
  {
    "line1": "AFTER THE GAME",
    "line2": "DOCKSIDE",
    "highlight": "DINNER",
    "alt": "Golden fried shrimp and dipping sauce",
    "game_day": {
      "benefit": "15% OFF",
      "qualifier": "a family seafood platter",
      "terms": [
        "Valid on game days through Aug 31",
        "One family platter per table",
        "Present your pass before the check arrives"
      ],
      "description": "Share a platter of shrimp, fish and fries with your cheering section.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE SIDE",
      "qualifier": "with a shrimp basket",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add the side and enter your pickup code",
        "We may earn a commission on purchases."
      ],
      "description": "Add your choice of slaw or fries to an online shrimp basket order.",
      "code": "CATCH"
    }
  },
  {
    "line1": "A BIG WIN",
    "line2": "CALLS FOR",
    "highlight": "STEAK",
    "alt": "Grilled steak sliced on a cutting board",
    "game_day": {
      "benefit": "$15 OFF",
      "qualifier": "a dinner bill of $75 or more",
      "terms": [
        "Valid on game days through Aug 31",
        "One per table, food subtotal before tax",
        "Show the pass to your server"
      ],
      "description": "Bring the family together for a steak dinner after the last play.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$20 OFF",
      "qualifier": "a grill box for four",
      "terms": [
        "Valid through Aug 31, one per household",
        "Enter the code on a prepaid grill box",
        "We may earn a commission on purchases."
      ],
      "description": "Bring home four steaks and our signature rub for a backyard cookout.",
      "code": "GRILL20"
    }
  },
  {
    "line1": "TAKEOUT FOR",
    "line2": "THE WHOLE",
    "highlight": "TEAM",
    "alt": "Glazed chicken and rice on a red background",
    "game_day": {
      "benefit": "FAMILY MEAL $28",
      "qualifier": "two entrées, rice and rolls",
      "terms": [
        "Valid on game days through Aug 31",
        "One family meal per order, pickup only",
        "Show your pass at the counter"
      ],
      "description": "Choose two house favorites to share with rice and spring rolls.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE DUMPLINGS",
      "qualifier": "on orders of $35 or more",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add a dumpling side and use the code online",
        "We may earn a commission on purchases."
      ],
      "description": "Add a side of steamed dumplings to tonight’s family order.",
      "code": "WOK35"
    }
  },
  {
    "line1": "SPICE UP",
    "line2": "GAME",
    "highlight": "NIGHT",
    "alt": "Pad Thai noodles with shrimp and lime",
    "game_day": {
      "benefit": "$4 OFF",
      "qualifier": "two signature noodle dishes",
      "terms": [
        "Valid on game days through Aug 31",
        "Select noodle entrées only, one per table",
        "Show your pass when ordering"
      ],
      "description": "Pick two noodle dishes and choose the perfect spice level for each.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE THAI TEA",
      "qualifier": "with a curry or noodle bowl",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add one tea and enter the code at checkout",
        "We may earn a commission on purchases."
      ],
      "description": "Pair a favorite dish with a cold Thai iced tea for pickup.",
      "code": "THAITEA"
    }
  },
  {
    "line1": "SHARE A FEAST",
    "line2": "AFTER THE",
    "highlight": "GAME",
    "alt": "Bowl of curry with rice and fresh herbs",
    "game_day": {
      "benefit": "FREE NAAN",
      "qualifier": "with two curry entrées",
      "terms": [
        "Valid on game days through Aug 31",
        "One basket per table, dine-in only",
        "Present the pass to your server"
      ],
      "description": "Share a basket of warm naan with two curries after the game.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$10 OFF",
      "qualifier": "a family biryani feast",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use the code on family trays of $50 or more",
        "We may earn a commission on purchases."
      ],
      "description": "Order a family tray of biryani with cooling raita for your next team night.",
      "code": "FEAST10"
    }
  },
  {
    "line1": "PASS THE",
    "line2": "MEZZE",
    "highlight": "AROUND",
    "alt": "Hummus platter with pita and fresh vegetables",
    "game_day": {
      "benefit": "15% OFF",
      "qualifier": "a shareable mezze platter",
      "terms": [
        "Valid on game days through Aug 31",
        "One full-size platter per group",
        "Show the pass when ordering"
      ],
      "description": "Pass around hummus, warm pita and fresh vegetables after the final whistle.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE HUMMUS",
      "qualifier": "with a family kebab pack",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code on a family pack for four",
        "We may earn a commission on purchases."
      ],
      "description": "Add a side of house hummus to the family’s kebab dinner.",
      "code": "PITA4"
    }
  },
  {
    "line1": "BLEND IT",
    "line2": "FOR THE",
    "highlight": "TEAM",
    "alt": "Three colorful fruit smoothies with straws",
    "game_day": {
      "benefit": "2 FOR 1",
      "qualifier": "two fruit smoothies",
      "terms": [
        "Valid on game days through Aug 31",
        "Second smoothie of equal or lesser value",
        "Show your pass before the order is blended"
      ],
      "description": "Buy a smoothie after the game and give a second one to a teammate.",
      "code": ""
    },
    "affiliate": {
      "benefit": "20% OFF",
      "qualifier": "a six-pack of bottled juices",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code for an online six-pack order",
        "We may earn a commission on purchases."
      ],
      "description": "Stock the fridge with six cold juices for a busy week of practices.",
      "code": "JUICE20"
    }
  },
  {
    "line1": "ISLAND FLAVOR",
    "line2": "AFTER THE",
    "highlight": "MATCH",
    "alt": "Jerk chicken with rice and golden plantains",
    "game_day": {
      "benefit": "COMBO FOR $12",
      "qualifier": "jerk chicken, rice and plantains",
      "terms": [
        "Valid on game days through Aug 31",
        "One combo per guest, while supplies last",
        "Show your pass at the counter"
      ],
      "description": "Take a break after the match with a plate of island favorites.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$9 OFF",
      "qualifier": "a family jerk chicken platter",
      "terms": [
        "Valid through Aug 31, one per household",
        "Apply the code to a family pickup order",
        "We may earn a commission on purchases."
      ],
      "description": "Order jerk chicken and sides for four to share at home.",
      "code": "ISLAND9"
    }
  },
  {
    "line1": "WARM UP",
    "line2": "AFTER THE",
    "highlight": "GAME",
    "alt": "Bowl of ramen with egg and fresh scallions",
    "game_day": {
      "benefit": "FREE TOPPING",
      "qualifier": "with any regular ramen bowl",
      "terms": [
        "Valid on game days through Aug 31",
        "One standard topping per bowl",
        "Show your pass before ordering"
      ],
      "description": "Top off your ramen with an extra egg, mushrooms or bamboo shoots.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$6 OFF",
      "qualifier": "a pair of ramen kits",
      "terms": [
        "Valid through Aug 31, one per household",
        "Enter your code when ordering two kits",
        "We may earn a commission on purchases."
      ],
      "description": "Bring home broth, noodles and toppings for two ready-to-cook bowls.",
      "code": "RAMEN6"
    }
  },
  {
    "line1": "FOLLOW THE",
    "line2": "FOOD",
    "highlight": "TRUCK",
    "alt": "Yellow food truck parked under leafy trees",
    "game_day": {
      "benefit": "$3 OFF",
      "qualifier": "a stadium food truck combo",
      "terms": [
        "Valid on game days through Aug 31",
        "One combo per fan at the stadium stop",
        "Show your pass at the truck window"
      ],
      "description": "Find the yellow truck outside the gates for a quick bite before kickoff.",
      "code": ""
    },
    "affiliate": {
      "benefit": "FREE DRINK",
      "qualifier": "with a preorder over $12",
      "terms": [
        "Valid through Aug 31, one per household",
        "Add a regular drink and use your code",
        "We may earn a commission on purchases."
      ],
      "description": "Skip the line with a mobile order and add a cold drink for pickup.",
      "code": "TRUCK12"
    }
  },
  {
    "line1": "GATHER ROUND",
    "line2": "THE TEAM",
    "highlight": "TABLE",
    "alt": "Sunlit restaurant dining room with booths",
    "game_day": {
      "benefit": "10% OFF",
      "qualifier": "your family dinner",
      "terms": [
        "Valid on game days through Aug 31",
        "One per table, dine-in food only",
        "Show your pass before paying"
      ],
      "description": "Bring the whole cheering section to the table for a postgame meal.",
      "code": ""
    },
    "affiliate": {
      "benefit": "$10 OFF",
      "qualifier": "family takeout over $60",
      "terms": [
        "Valid through Aug 31, one per household",
        "Use your code at online checkout",
        "We may earn a commission on purchases."
      ],
      "description": "Take a family supper home after practice and leave the cooking to us.",
      "code": "TABLE10"
    }
  }
];
