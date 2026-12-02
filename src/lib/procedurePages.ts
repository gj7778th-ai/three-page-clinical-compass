import nailEquipment from "@/assets/procedures/nail-equipment.webp.asset.json";
import nailAnatomy from "@/assets/procedures/nail-anatomy.webp.asset.json";
import nailSteps from "@/assets/procedures/nail-steps.webp.asset.json";
import circEquipment from "@/assets/procedures/circ-equipment.webp.asset.json";

/** Illustrated procedure pages: content in public/procedures/<slug>.json, pictures mapped here. */
export const PROCEDURE_PAGES: Record<string, string> = {
  "Ingrown toenail wedge resection": "ingrown-toenail-wedge-resection",
  "Neonatal and adult circumcision": "paediatric-circumcision",
};

export const PROCEDURE_IMAGES: Record<string, { src: string; alt: string }> = {
  "nail-equipment": { src: nailEquipment.url, alt: "Instrument tray for wedge resection with phenolisation" },
  "nail-anatomy": { src: nailAnatomy.url, alt: "Toenail unit anatomy with the wedge to be removed" },
  "nail-steps": { src: nailSteps.url, alt: "Six steps of wedge resection with phenolisation" },
  "circ-equipment": { src: circEquipment.url, alt: "Instruments for infant Plastibell circumcision" },
  "circ-steps": { src: "/procedures/circ-steps.svg", alt: "Schematic steps of Plastibell circumcision" },
};

export type ProcedurePage = {
  slug: string; title: string; synonyms: string[]; review?: string; time: string; overview: string;
  indications: string[]; contraindications: string[]; consent: string[]; equipment: string[]; anatomy: string[];
  steps: { step: string; detail: string }[]; aftercare: string[]; complications: string[]; pitfalls: string[]; tips: string[];
  references: string[]; images: string[];
};
