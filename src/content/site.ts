/**
 * Single source of truth for every piece of copy and data on the site.
 * Everything marked DEMO is placeholder content, not verified company fact.
 * Replace values here; components never hard-code figures.
 */

export const brand = {
  name: "Meridian Line",
  short: "MERIDIAN",
  tagline: "Global shipping and logistics solutions that move businesses forward.",
} as const;

/** DEMO contact details. Replace before launch. */
export const contact = {
  email: "hello@meridianline.example",
  phone: "+1 555 010 0100",
  address: "Harbour Road 12, Port Logistics Park",
  hours: "Mon–Fri · 08:00–18:00 UTC",
} as const;

export const hero = {
  headline: "Connecting the world. Delivering beyond.",
  support: "Global shipping and logistics solutions that move businesses forward.",
  primaryCta: { label: "Explore our services", href: "#services" },
  // Opens the visitor's email app until the quote form + email delivery ship.
  secondaryCta: {
    label: "Get a quote",
    href: `mailto:${contact.email}?subject=Quote%20request`,
  },
} as const;

export const nav = [
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "Cargo", href: "#cargo" },
  { label: "Network", href: "#network" },
  { label: "About", href: "#about" },
  { label: "Tracking", href: "#tracking" },
] as const;

/**
 * Still photography — Unsplash License (https://unsplash.com/license).
 * Free to use commercially; photographer credit shown on the image.
 */
export const media = [
  {
    id: "port-crane",
    src: "/images/port-crane.jpg",
    alt: "Gantry cranes over a container terminal at dusk",
    credit: "Photo · Unsplash",
  },
  {
    id: "container-yard",
    src: "/images/container-yard.jpg",
    alt: "Stacked shipping containers in a terminal yard",
    credit: "Photo · Unsplash",
  },
  {
    id: "cargo-ship",
    src: "/images/cargo-ship.jpg",
    alt: "Loaded container ship underway at sea",
    credit: "Photo · Unsplash",
  },
] as const;

export const aboutImage = {
  src: "/images/port-aerial.jpg",
  alt: "Aerial view of a busy container port",
  credit: "Photo · Unsplash",
} as const;

export const services = [
  {
    id: "ocean-freight",
    title: "Ocean Freight",
    blurb: "FCL and LCL sailings on the world's major trade lanes, with space you can plan around.",
    specs: ["FCL", "LCL", "Reefer", "Project cargo"],
  },
  {
    id: "air-freight",
    title: "Air Freight",
    blurb: "Time-critical cargo on scheduled and charter flights, door to door.",
    specs: ["Express", "Consolidated", "Charter"],
  },
  {
    id: "road-transportation",
    title: "Road Transportation",
    blurb: "Full-load and groupage trucking that connects ports, depots and your doorstep.",
    specs: ["FTL", "LTL", "Port drayage"],
  },
  {
    id: "warehousing",
    title: "Warehousing",
    blurb: "Secure storage, cross-docking and pick-and-pack close to the port.",
    specs: ["Bonded", "Cross-dock", "Pick & pack"],
  },
  {
    id: "customs-clearance",
    title: "Customs Clearance",
    blurb: "Documentation, duties and declarations handled so cargo keeps moving.",
    specs: ["Declarations", "Duties", "Compliance"],
  },
  {
    id: "supply-chain-management",
    title: "Supply Chain Management",
    blurb: "One team planning inventory, routes and handovers across every leg.",
    specs: ["Planning", "Visibility", "Vendor mgmt"],
  },
] as const;

export const sections = {
  services: {
    eyebrow: "What we move",
    title: "Six ways to move cargo",
    lede: "One partner across sea, air and road, with the paperwork and storage in between.",
  },
  process: {
    eyebrow: "How it moves",
    title: "From your door to theirs",
    lede: "Six handovers, one owner. Every leg is planned before the cargo leaves.",
  },
  network: {
    eyebrow: "Where we sail",
    title: "A network that circles the globe",
    lede: "Hub ports on every major trade lane. Scroll to follow one voyage around the world.",
  },
  about: {
    eyebrow: "About us",
    statement:
      "We plan freight the way a navigator plans a voyage: route first, weather second, and a clear handover at every port so your cargo never waits on a question.",
  },
  cargo: {
    eyebrow: "The box",
    title: "Built around the container",
    lede: "Standard boxes, special gear. Scroll to stack a bay the way a terminal does.",
  },
  whyUs: {
    eyebrow: "Why Meridian",
    title: "Built for cargo that cannot wait",
  },
  tracking: {
    eyebrow: "Track a shipment",
    title: "Where is my cargo?",
    lede: "Enter a tracking number to see its latest handover. Demo numbers: MRL-482910, MRL-771204.",
  },
  testimonials: {
    eyebrow: "Clients",
    title: "What shippers say",
  },
  cta: {
    eyebrow: "Start a shipment",
    title: "Ready to move your cargo?",
    lede: "Tell us what, where and when. A logistics planner replies within one business day.",
  },
} as const;

/** Container types featured in the 3D cargo bay. */
export const cargoTypes = [
  {
    id: "twenty",
    label: "20′ Standard",
    code: "22G1",
    blurb: "The workhorse box for dense freight and LCL consolidations.",
  },
  {
    id: "forty",
    label: "40′ Standard",
    code: "42G1",
    blurb: "Long-haul FCL capacity on every major trade lane.",
  },
  {
    id: "hc",
    label: "40′ High Cube",
    code: "45G1",
    blurb: "Extra height for voluminous cargo without a second booking.",
  },
  {
    id: "reefer",
    label: "Reefer",
    code: "45R1",
    blurb: "Temperature-controlled for produce, pharma and perishables.",
  },
] as const;

export const journey = [
  { id: "pickup", title: "Pickup", text: "Cargo is collected from your door and checked against the booking." },
  { id: "warehouse", title: "Warehouse", text: "Consolidated, labelled and stored until the vessel cut-off." },
  { id: "port", title: "Port Handling", text: "Containers are gated in, scanned and staged for loading." },
  { id: "ocean", title: "Ocean Transportation", text: "Weeks at sea on the planned lane, tracked leg by leg." },
  { id: "customs", title: "Customs Clearance", text: "Declarations filed and duties settled at the destination port." },
  { id: "delivery", title: "Final Delivery", text: "Last-mile transport to the consignee, with proof of delivery." },
] as const;

/** DEMO figures, configurable. Not presented as verified facts. */
export const stats = [
  { id: "years", value: 25, suffix: "+", label: "Years experience" },
  { id: "countries", value: 100, suffix: "+", label: "Countries" },
  { id: "partners", value: 500, suffix: "+", label: "Global partners" },
  { id: "shipments", value: 10, suffix: "K+", label: "Successful shipments" },
] as const;

export const whyUs = [
  { id: "network", title: "Global Network", text: "Agents and carriers on every major trade lane." },
  { id: "tracking", title: "Real-Time Tracking", text: "See where your cargo is at every stage." },
  { id: "secure", title: "Secure Transportation", text: "Sealed, monitored and insured end to end." },
  { id: "fast", title: "Fast Delivery", text: "Priority routing when the deadline is real." },
  { id: "team", title: "Expert Logistics Team", text: "People who pick up the phone and know the lanes." },
  { id: "reliable", title: "Reliable Operations", text: "Process discipline that keeps schedules honest." },
] as const;

/** DEMO testimonials. Fictional companies and people. */
export const testimonials = [
  {
    id: "t1",
    quote: "Our container left on the sailing we booked and cleared customs a day early.",
    name: "A. Verhoeven",
    role: "Head of Supply Chain",
    company: "Northgate Components (demo)",
  },
  {
    id: "t2",
    quote: "One contact from pickup to delivery. That alone changed how we plan peak season.",
    name: "R. Okafor",
    role: "Operations Director",
    company: "Lumen Home Goods (demo)",
  },
  {
    id: "t3",
    quote: "Clear updates at every handover. We stopped chasing and started planning.",
    name: "S. Lindqvist",
    role: "Logistics Manager",
    company: "Fjord Outdoor (demo)",
  },
] as const;

/** Ports for the globe and route lines. lat/lon in degrees. */
export const ports = [
  { id: "rotterdam", name: "Rotterdam", country: "Netherlands", lat: 51.95, lon: 4.14 },
  { id: "singapore", name: "Singapore", country: "Singapore", lat: 1.26, lon: 103.82 },
  { id: "shanghai", name: "Shanghai", country: "China", lat: 31.23, lon: 121.47 },
  { id: "dubai", name: "Jebel Ali", country: "UAE", lat: 25.01, lon: 55.06 },
  { id: "losangeles", name: "Los Angeles", country: "USA", lat: 33.74, lon: -118.26 },
  { id: "newyork", name: "New York", country: "USA", lat: 40.67, lon: -74.04 },
  { id: "santos", name: "Santos", country: "Brazil", lat: -23.98, lon: -46.3 },
  { id: "durban", name: "Durban", country: "South Africa", lat: -29.87, lon: 31.03 },
] as const;

export type PortId = (typeof ports)[number]["id"];

/** The voyage the globe follows on scroll, in order. Consecutive stops form a leg. */
export const voyage: readonly PortId[] = [
  "rotterdam",
  "dubai",
  "singapore",
  "shanghai",
  "losangeles",
  "santos",
  "durban",
];

/** Lanes drawn permanently, outside the scroll voyage. */
export const staticLanes: readonly (readonly [PortId, PortId])[] = [
  ["rotterdam", "newyork"],
  ["newyork", "santos"],
];

export type TrackingStage = "pickup" | "transit" | "customs" | "delivered";

export type TrackingRecord = {
  number: string;
  origin: string;
  destination: string;
  stage: TrackingStage;
  events: { stage: TrackingStage; label: string; when: string; place: string }[];
};

/** DEMO tracking data until a real tracking API is connected. */
export const demoShipments: TrackingRecord[] = [
  {
    number: "MRL-482910",
    origin: "Shanghai, CN",
    destination: "Rotterdam, NL",
    stage: "customs",
    events: [
      { stage: "pickup", label: "Picked up", when: "02 Nov · 09:12", place: "Shanghai, CN" },
      { stage: "transit", label: "Departed port", when: "05 Nov · 22:40", place: "Yangshan, CN" },
      { stage: "transit", label: "Arrived at port", when: "29 Nov · 06:05", place: "Rotterdam, NL" },
      { stage: "customs", label: "Customs review", when: "30 Nov · 11:30", place: "Rotterdam, NL" },
    ],
  },
  {
    number: "MRL-771204",
    origin: "Los Angeles, US",
    destination: "Singapore, SG",
    stage: "delivered",
    events: [
      { stage: "pickup", label: "Picked up", when: "01 Oct · 14:00", place: "Los Angeles, US" },
      { stage: "transit", label: "Departed port", when: "04 Oct · 18:20", place: "Long Beach, US" },
      { stage: "customs", label: "Cleared customs", when: "25 Oct · 08:45", place: "Singapore, SG" },
      { stage: "delivered", label: "Delivered", when: "26 Oct · 15:10", place: "Singapore, SG" },
    ],
  },
];
