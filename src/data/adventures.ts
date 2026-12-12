export type City =
  | "Rishikesh"
  | "Tehri"
  | "Mussoorie"
  | "Jaipur"
  | "Mount Abu"
  | "Jim Corbett";

export type VibeTag =
  | "First-Timers"
  | "Adrenaline"
  | "Solo-Friendly"
  | "Weekend Escape"
  | "College Crew";

export interface Badge {
  slug: string;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export interface TravelerProfile {
  id: string;
  clientToken?: string;
  displayName: string;
  age: number;
  homeCity: string;
  avatar: string;
  bio: string;
  instagramHandle?: string;
  vibes: VibeTag[];
  tripsCompleted: number;
  isVerified: boolean;
  badges: string[]; // badge slugs
}

export const BADGE_CATALOG: Badge[] = [
  {
    slug: "first-timer",
    name: "First-Timer",
    icon: "🌱",
    description: "Taking the leap on their first Bucketlistt adventure",
    color: "#10B981",
  },
  {
    slug: "no-flake",
    name: "No-Flake Host",
    icon: "🔥",
    description: "Opened a live squad so solo travelers don't go alone",
    color: "#E63928",
  },
  {
    slug: "solo-pioneer",
    name: "Solo Pioneer",
    icon: "🎒",
    description: "Dropped into a stranger squad instead of waiting on friends",
    color: "#FFD233",
  },
  {
    slug: "adrenaline-junkie",
    name: "83m Club",
    icon: "🪂",
    description: "Down for high-adrenaline jumps, swings, and flights",
    color: "#8B5CF6",
  },
  {
    slug: "icebreaker",
    name: "Icebreaker",
    icon: "💬",
    description: "First to coordinate cabs, buses, and chai in squad chat",
    color: "#0EA5E9",
  },
];

export interface SquadMember {
  id: string;
  name: string;
  age: number;
  fromCity: string;
  avatar: string;
  vibeNote: string;
  verified?: boolean;
  isHost?: boolean;
  badges?: string[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  avatar: string;
  text: string;
  time: string;
}

export interface AdventureSquad {
  id: string;
  title: string;
  adventureType: string;
  city: City;
  spotName: string;
  dateLabel: string;
  dateBucket: "This Weekend" | "Next Weekend" | "Flexible";
  timeSlot: string;
  totalPrice: number;
  depositPrice: number; // 10% on Bucketlistt
  maxMembers: number;
  vibes: VibeTag[];
  coldFeetReassurance: string;
  bucketlisttPath: string;
  members: SquadMember[];
  chat: ChatMessage[];
  accentColor: string;
}

export interface AdventureTemplate {
  id: string;
  title: string;
  adventureType: string;
  city: City;
  spotName: string;
  totalPrice: number;
  depositPrice: number;
  coldFeetReassurance: string;
  bucketlisttPath: string;
  accentColor: string;
}

export const CITIES: City[] = [
  "Rishikesh",
  "Tehri",
  "Mussoorie",
  "Jaipur",
  "Mount Abu",
  "Jim Corbett",
];

export const VIBE_TAGS: VibeTag[] = [
  "First-Timers",
  "Adrenaline",
  "Solo-Friendly",
  "Weekend Escape",
  "College Crew",
];

export const AVATAR_OPTIONS = ["🪂", "🏄", "🧗", "🦁", "🎒", "⚡", "🔥", "🌊", "🏔️", "😎"];

export const ADVENTURE_TEMPLATES: AdventureTemplate[] = [
  {
    id: "tpl-bungee-rishikesh",
    title: "83m Bungee Jump",
    adventureType: "Bungee",
    city: "Rishikesh",
    spotName: "Mohanchatti Jump Zone",
    totalPrice: 3700,
    depositPrice: 370,
    coldFeetReassurance: "Jump masters from New Zealand, 100% harness check & GoPro reel included.",
    bucketlisttPath: "rishikesh/bungee-jumping",
    accentColor: "#E63928",
  },
  {
    id: "tpl-rafting-rishikesh",
    title: "16km Ganga River Rafting",
    adventureType: "Rafting",
    city: "Rishikesh",
    spotName: "Shivpuri to Laxman Jhula",
    totalPrice: 1200,
    depositPrice: 120,
    coldFeetReassurance: "Certified river guides + life jackets. Non-swimmers welcome!",
    bucketlisttPath: "rishikesh/river-rafting",
    accentColor: "#0EA5E9",
  },
  {
    id: "tpl-paragliding-mussoorie",
    title: "Tandem Paragliding",
    adventureType: "Paragliding",
    city: "Mussoorie",
    spotName: "Kempty Valley Ridge",
    totalPrice: 2800,
    depositPrice: 280,
    coldFeetReassurance: "Fly with a licensed tandem pilot—zero experience needed.",
    bucketlisttPath: "mussoorie/paragliding",
    accentColor: "#8B5CF6",
  },
  {
    id: "tpl-tehri-jet",
    title: "Jet Ski + Giant Swing",
    adventureType: "Water & Air",
    city: "Tehri",
    spotName: "Tehri Lake Adventure Hub",
    totalPrice: 2400,
    depositPrice: 240,
    coldFeetReassurance: "Calm lake waters + safety boat on standby the entire slot.",
    bucketlisttPath: "tehri",
    accentColor: "#10B981",
  },
  {
    id: "tpl-corbett-safari",
    title: "Sunrise Gypsy Safari",
    adventureType: "Safari",
    city: "Jim Corbett",
    spotName: "Bijrani / Jhirna Gate",
    totalPrice: 2200,
    depositPrice: 220,
    coldFeetReassurance: "Split the 6-seater Gypsy cost with 5 other solo travelers!",
    bucketlisttPath: "jim-corbett",
    accentColor: "#F59E0B",
  },
  {
    id: "tpl-jaipur-zipline",
    title: "Fort Zipline & Rappelling",
    adventureType: "Zipline",
    city: "Jaipur",
    spotName: "Nahargarh Ridge",
    totalPrice: 1800,
    depositPrice: 180,
    coldFeetReassurance: "Dual-cable safety lines with trained instructors at both ends.",
    bucketlisttPath: "jaipur",
    accentColor: "#EC4899",
  },
  {
    id: "tpl-mountabu-trek",
    title: "Sunset Cliff Rappelling",
    adventureType: "Rappelling",
    city: "Mount Abu",
    spotName: "Toad Rock Trail",
    totalPrice: 1500,
    depositPrice: 150,
    coldFeetReassurance: "Beginner-friendly 60ft descent with belay backup.",
    bucketlisttPath: "mount-abu",
    accentColor: "#F97316",
  },
];

export const INITIAL_SQUADS: AdventureSquad[] = [
  {
    id: "sq-rishikesh-bungee-sat",
    title: "83m Bungee Jump",
    adventureType: "Bungee",
    city: "Rishikesh",
    spotName: "Mohanchatti Jump Zone",
    dateLabel: "Sat, Dec 19",
    dateBucket: "This Weekend",
    timeSlot: "10:30 AM Slot",
    totalPrice: 3700,
    depositPrice: 370,
    maxMembers: 5,
    vibes: ["First-Timers", "Solo-Friendly", "Adrenaline"],
    coldFeetReassurance: "Jump masters from New Zealand, dual ankle+chest harness & GoPro reel.",
    bucketlisttPath: "rishikesh/bungee-jumping",
    accentColor: "#E63928",
    members: [
      {
        id: "m1",
        name: "Aarav",
        age: 22,
        fromCity: "Delhi",
        avatar: "🪂",
        vibeNote: "My group flaked twice. Going anyway!",
        verified: true,
        isHost: true,
      },
      {
        id: "m2",
        name: "Sneha",
        age: 23,
        fromCity: "Noida",
        avatar: "⚡",
        vibeNote: "Terrified of heights but peer pressure helps 😂",
        verified: true,
      },
      {
        id: "m3",
        name: "Kabir",
        age: 21,
        fromCity: "Chandigarh",
        avatar: "🔥",
        vibeNote: "Bringing a GoPro + chai after!",
        verified: true,
      },
    ],
    chat: [
      {
        id: "c1",
        sender: "Aarav",
        avatar: "🪂",
        text: "Taking the Friday night Volvo from Kashmiri Gate—anyone else?",
        time: "2h ago",
      },
      {
        id: "c2",
        sender: "Sneha",
        avatar: "⚡",
        text: "Me! Let's share a cab from Tapovan to Mohanchatti at 9:15 AM.",
        time: "45m ago",
      },
    ],
  },
  {
    id: "sq-rishikesh-rafting-sun",
    title: "16km Ganga River Rafting",
    adventureType: "Rafting",
    city: "Rishikesh",
    spotName: "Shivpuri to Laxman Jhula",
    dateLabel: "Sun, Dec 20",
    dateBucket: "This Weekend",
    timeSlot: "09:00 AM Slot",
    totalPrice: 1200,
    depositPrice: 120,
    maxMembers: 6,
    vibes: ["College Crew", "Solo-Friendly", "Weekend Escape"],
    coldFeetReassurance: "Certified river guide in every raft + full life jackets.",
    bucketlisttPath: "rishikesh/river-rafting",
    accentColor: "#0EA5E9",
    members: [
      {
        id: "m4",
        name: "Riya",
        age: 20,
        fromCity: "Gurgaon",
        avatar: "🌊",
        vibeNote: "Need 3 more so we fill one full raft!",
        verified: true,
        isHost: true,
      },
      {
        id: "m5",
        name: "Dev",
        age: 24,
        fromCity: "Jaipur",
        avatar: "🏄",
        vibeNote: "First time rafting, hyped for Roller Coaster rapid",
        verified: true,
      },
      {
        id: "m6",
        name: "Ananya",
        age: 22,
        fromCity: "Delhi",
        avatar: "🎒",
        vibeNote: "Solo backpacker staying at Zostel Tapovan",
        verified: false,
      },
    ],
    chat: [
      {
        id: "c3",
        sender: "Riya",
        avatar: "🌊",
        text: "If we hit 6 people we get our own private raft instead of waiting!",
        time: "1h ago",
      },
    ],
  },
  {
    id: "sq-corbett-safari-sat",
    title: "Sunrise Gypsy Safari",
    adventureType: "Safari",
    city: "Jim Corbett",
    spotName: "Bijrani Gate",
    dateLabel: "Sat, Dec 19",
    dateBucket: "This Weekend",
    timeSlot: "06:00 AM Slot",
    totalPrice: 2200,
    depositPrice: 220,
    maxMembers: 6,
    vibes: ["Solo-Friendly", "Weekend Escape"],
    coldFeetReassurance: "Sharing a 6-seater Gypsy cuts solo cost by 70%!",
    bucketlisttPath: "jim-corbett",
    accentColor: "#F59E0B",
    members: [
      {
        id: "m7",
        name: "Vikram",
        age: 27,
        fromCity: "Bengaluru",
        avatar: "🦁",
        vibeNote: "Wildlife photographer, 4 seats open in our Gypsy",
        verified: true,
        isHost: true,
      },
      {
        id: "m8",
        name: "Meera",
        age: 25,
        fromCity: "Lucknow",
        avatar: "🏔️",
        vibeNote: "Remote-working from Ramnagar this week",
        verified: true,
      },
    ],
    chat: [
      {
        id: "c4",
        sender: "Vikram",
        avatar: "🦁",
        text: "Gate opens at 6 AM sharp—pickups around Dhikuli at 5:30 AM.",
        time: "3h ago",
      },
    ],
  },
  {
    id: "sq-mussoorie-para-next",
    title: "Tandem Paragliding",
    adventureType: "Paragliding",
    city: "Mussoorie",
    spotName: "Kempty Valley Ridge",
    dateLabel: "Sat, Dec 26",
    dateBucket: "Next Weekend",
    timeSlot: "11:30 AM Slot",
    totalPrice: 2800,
    depositPrice: 280,
    maxMembers: 4,
    vibes: ["First-Timers", "Adrenaline", "Solo-Friendly"],
    coldFeetReassurance: "Pilot handles takeoff & landing—you just run 5 steps!",
    bucketlisttPath: "mussoorie/paragliding",
    accentColor: "#8B5CF6",
    members: [
      {
        id: "m9",
        name: "Ishaan",
        age: 23,
        fromCity: "Pune",
        avatar: "😎",
        vibeNote: "Year-end bucket list check!",
        verified: true,
        isHost: true,
      },
      {
        id: "m10",
        name: "Tanya",
        age: 22,
        fromCity: "Dehradun",
        avatar: "🪂",
        vibeNote: "Local here—can show everyone the best momo spot after",
        verified: true,
      },
    ],
    chat: [
      {
        id: "c5",
        sender: "Tanya",
        avatar: "🪂",
        text: "Morning thermals at 11:30 AM are super smooth for first-timers.",
        time: "5h ago",
      },
    ],
  },
  {
    id: "sq-tehri-lake-next",
    title: "Jet Ski + Giant Swing",
    adventureType: "Water & Air",
    city: "Tehri",
    spotName: "Tehri Lake Adventure Hub",
    dateLabel: "Sun, Dec 27",
    dateBucket: "Next Weekend",
    timeSlot: "01:00 PM Slot",
    totalPrice: 2400,
    depositPrice: 240,
    maxMembers: 5,
    vibes: ["Adrenaline", "College Crew"],
    coldFeetReassurance: "Safety boat + life jackets included for all water rides.",
    bucketlisttPath: "tehri",
    accentColor: "#10B981",
    members: [
      {
        id: "m11",
        name: "Rohan",
        age: 21,
        fromCity: "Delhi",
        avatar: "🧗",
        vibeNote: "2 of us from DTU, looking for 3 more for group vibes",
        verified: true,
        isHost: true,
      },
      {
        id: "m12",
        name: "Nikhil",
        age: 21,
        fromCity: "Delhi",
        avatar: "🔥",
        vibeNote: "No flaking allowed!!",
        verified: true,
      },
    ],
    chat: [],
  },
];

export const BUCKETLISTT_TEAM_TAG =
  "utm_source=thenextbet&utm_medium=dropin_app&utm_campaign=aniket_squad";

export function buildBucketlisttUrl(path: string, squadId: string): string {
  const cleanPath = path.replace(/^\/+/, "");
  return `https://bucketlistt.com/${cleanPath}?${BUCKETLISTT_TEAM_TAG}&squad=${encodeURIComponent(
    squadId
  )}`;
}
