import type { StaticImageData } from "next/image";
import osv from "../../public/photos/fleet-osv.jpg";
import crewboat from "../../public/photos/fleet-crewboat.jpg";
import tug from "../../public/photos/fleet-tug.jpg";

// Default fleet entries. Once the admin has fleet entries in Supabase, those replace these.
export type FleetItem = { id: string; name: string; type: string; summary: string; uses: string[]; img: StaticImageData | string };
export const defaultFleet: FleetItem[] = [
  { id: "osv", name: "Offshore supply vessels", type: "OSV", summary: "Deck cargo, fuel, water and stores to offshore sites.", uses: ["Deck cargo and containers", "Fuel and fresh water supply", "Offshore stores runs", "Project support"], img: osv },
  { id: "crew", name: "Crew boats", type: "Crew transfer", summary: "Fast crew transfers between shore and offshore.", uses: ["Crew changes offshore", "Personnel transfers", "Light urgent cargo", "Inspection runs"], img: crewboat },
  { id: "tug", name: "Harbour tugs", type: "Tug", summary: "Berthing, towing and harbour assistance.", uses: ["Berthing and unberthing", "Harbour towing", "Barge moves", "Standby assistance"], img: tug },
];
