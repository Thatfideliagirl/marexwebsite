// Single source for account/brand-specific values. Anything null is hidden in the UI.
// Later these move into the admin (Supabase "site_settings") so the client can edit them.
export const site = {
  brand: "MAREX",
  legalName: "Marine Experts Shipping Company Ltd",
  description:
    "Shipping agency, manning and marine logistics for shipowners, vessel operators and offshore companies — run from Port Harcourt, Nigeria.",
  address: "Km 10 Eleme-Akpajo Expressway, Port Harcourt, Rivers State, Nigeria",
  phone: null as string | null,
  whatsapp: null as string | null,
  email: null as string | null,
  social: { instagram: null, facebook: null, linkedin: null } as Record<string, string | null>,
  coords: { lat: "04°49′N", lon: "007°03′E" },
};

export const nav = [
  { href: "/#bridge", label: "The Bridge" },
  { href: "/#lines", label: "Lines of Work" },
  { href: "/#how", label: "How We Work" },
  { href: "/#faq", label: "Before You Ask" },
  { href: "/#hail", label: "Hail Us" },
];

export const lines = [
  {
    n: "01", slug: "agency", title: "Port & Agency", kicker: "Marine / Shipping Agency",
    blurb: "Everything a vessel needs on arrival, set up before it reaches the berth: clearance, documents, authorities, crew changes and the ship-to-shore chatter in between.",
    items: ["Vessel & port agency", "Clearance and documentation", "Port call coordination", "Crew change coordination", "Marine consultancy"],
  },
  {
    n: "02", slug: "manning", title: "Crew", kicker: "Manning Agency",
    blurb: "Officers, ratings and offshore personnel — sourced, verified and placed. Certificates are checked before anyone is put forward, and the paperwork follows them aboard.",
    items: ["Seafarer recruitment & placement", "Vessel crew supply", "Certification verification", "Offshore & onshore manpower", "Welfare & personnel admin"],
  },
  {
    n: "03", slug: "logistics", title: "Logistics", kicker: "Marine Logistics Services",
    blurb: "Spares, provisions and equipment moved where the vessel or the project needs them, with cargo and material movement coordinated from quayside to site.",
    items: ["Ship chandelling & provisions", "Spare parts sourcing & delivery", "Port & terminal logistics", "Offshore logistics coordination", "Project logistics support"],
  },
];

export const faqs = [
  { group: "Shipowners & operators", q: "How do I request a quotation?", a: "Use the quote form and pick the service you need. It asks only for what that service requires — vessel and port-call details for agency, rank and joining dates for crew. Pricing is by quotation, based on your requirements; there is no fixed price list." },
  { group: "Shipowners & operators", q: "What should I send for a port-call enquiry?", a: "Vessel name and type, the port, expected arrival and departure, and what you need from us. Anything else — cargo details, crew changes, special requirements — helps, but the first message can be short." },
  { group: "Shipowners & operators", q: "Do you cover offshore as well as port work?", a: "Offshore and onshore logistics and manpower are part of our logistics and manning lines. Tell us the scope in the quote form and we will confirm exactly what we can support." },
  { group: "Seafarers", q: "How do I apply for a position?", a: "Use the Sign On page. You submit your rank, sea-going experience and contact details, and upload your CV and certificates in one go." },
  { group: "Seafarers", q: "Who can see my CV and certificates?", a: "Only authorised recruitment staff. Uploaded documents are stored privately and are never publicly accessible. You are asked for consent before you submit." },
  { group: "Partners", q: "Can we work with you as a partner or supplier?", a: "Yes. Send us a note through Hail Us describing what you offer and the vessels or projects you serve." },
];
