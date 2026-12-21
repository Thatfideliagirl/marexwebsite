// Single source for brand/contact values. Anything null is hidden in the UI.
// These move into the admin ("site_settings" in Supabase) so the client can edit them.
export const site = {
  brand: "MAREX",
  legalName: "Marine Experts Shipping Company Ltd",
  description: "Ship agency, crew and marine logistics out of Port Harcourt, Nigeria.",
  address: "Km 10 Eleme-Akpajo Expressway, Port Harcourt, Rivers State, Nigeria",
  addressShort: "Km 10 Eleme-Akpajo Expressway",
  phone: "+234 815 867 8204" as string | null,
  phoneHref: "tel:+2348158678204",
  whatsapp: "https://wa.me/2348158678204" as string | null,
  email: "marexpershipping@gmail.com" as string | null,
  instagram: "https://www.instagram.com/marexshipping" as string | null,
  coords: { lat: "04°49′N", lon: "007°03′E" },
};

export const nav = [
  { href: "/", label: "Home", hint: "Start here" },
  { href: "/about", label: "About", hint: "Who MAREX is" },
  { href: "/services", label: "Services", hint: "Agency, manning and logistics" },
  { href: "/fleet", label: "Fleet", hint: "Vessels and marine resources" },
  { href: "/news", label: "News", hint: "Notices and updates" },
  { href: "/careers", label: "Careers", hint: "Apply as crew" },
  { href: "/contact", label: "Contact", hint: "Call, email or visit" },
];

export type Line = {
  n: string; slug: "agency" | "manning" | "logistics"; title: string; kicker: string;
  line: string; chips: string[]; items: string[];
};
export const lines: Line[] = [
  {
    n: "01", slug: "agency", title: "Shipping Agency", kicker: "Port & vessel agency",
    line: "Clearance, papers and port authorities handled before you reach the berth.",
    chips: ["Port agency", "Clearance", "Crew changes"],
    items: ["Vessel and port agency", "Vessel husbandry", "Clearance and documentation", "Port call coordination", "Crew change coordination", "Cargo documentation", "Liaison with port authorities", "Arrival and departure arrangements", "Ship-to-shore coordination", "Marine consultancy"],
  },
  {
    n: "02", slug: "manning", title: "Manning Agency", kicker: "Crew & seafarers",
    line: "Officers, ratings and offshore personnel. Certificates checked before anyone is put forward.",
    chips: ["Recruitment", "Crew supply", "Cert. checks"],
    items: ["Seafarer recruitment and placement", "Vessel crew supply", "Crew management", "Officer and rating recruitment", "Marine personnel sourcing", "Certification verification", "Crew change arrangements", "Offshore and onshore manpower", "Training coordination", "Personnel admin and welfare"],
  },
  {
    n: "03", slug: "logistics", title: "Marine Logistics", kicker: "Supplies, spares & cargo",
    line: "Spares, stores and equipment moved to the quay, the vessel or the site.",
    chips: ["Chandlery", "Spares", "Project cargo"],
    items: ["Marine transportation", "Procurement support", "Offshore logistics coordination", "Marine equipment supply", "Ship chandelling and provisions", "Spare parts sourcing and delivery", "Port and terminal logistics", "General cargo handling", "Offshore and onshore material movement", "Project logistics support"],
  },
];

export const faqs = [
  { group: "Shipowners & operators", q: "How do I get a quote?", a: "Open Request a Quote and pick a service. The form only asks for what that service needs. Pricing is by quotation; there is no fixed price list." },
  { group: "Shipowners & operators", q: "What do you need for a port call?", a: "Vessel name and type, the port, your ETA and ETD, and what you need from us. Cargo details and crew changes help, but a short first message is fine." },
  { group: "Shipowners & operators", q: "Do you work offshore?", a: "Offshore logistics and manpower sit inside our logistics and crew lines. Tell us the scope and we will confirm what we can support." },
  { group: "Seafarers", q: "How do I apply?", a: "Use the crew application. Add your rank and sea time, then upload your CV and certificates in one go." },
  { group: "Seafarers", q: "Who sees my documents?", a: "Only authorised recruitment staff. Files are stored privately and are never public. We ask for your consent before you submit." },
  { group: "Partners", q: "Can we supply or partner with you?", a: "Yes. Send us a message on the Contact page with what you offer and where you operate." },
];

export const resources = [
  { type: "Offshore Supply Vessel", code: "OSV", icon: "osv", use: "Deck cargo, fuel, water and stores to offshore sites" },
  { type: "Crew Boat", code: "CB", icon: "crew", use: "Fast crew transfers between shore and offshore" },
  { type: "Harbour Tug", code: "TUG", icon: "tug", use: "Berthing, towing and harbour assistance" },
  { type: "Flat-Top Barge", code: "BRG", icon: "barge", use: "Heavy and project cargo on open deck" },
] as const;
