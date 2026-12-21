import { deviceBrandLabel } from "@/lib/deviceBrands";

/** Australian brand names beside a generic device medicine (inhalers, implants, insulin pens, autoinjectors). Shows nothing for other medicines. */
export function DeviceBrand({ drug, cls, dose }: { drug: string; cls?: string | undefined; dose?: string | undefined }) {
  const brands = deviceBrandLabel(drug ?? "", cls ?? "", dose ?? "");
  return brands ? <span className="device-brand" data-nohl="" title="Brand names of this device product in Australia"> ({brands})</span> : null;
}
