import { PROVINCES, type ProvinceCode } from "./tax/rates2026";

export interface ProvinceState {
  province: ProvinceCode;
  /** Whether they chose it themselves, which location never overrides. */
  picked: boolean;
  /** Whether they seem to be in Quebec, which isn't supported yet. */
  inQuebec: boolean;
}

export const initialProvince: ProvinceState = { province: "ON", picked: false, inQuebec: false };

const isProvince = (code: unknown): code is ProvinceCode =>
  typeof code === "string" && Object.hasOwn(PROVINCES, code);

/** Applies the reply from /api/region. Anywhere it doesn't recognize leaves the state as it was. */
export function locate(state: ProvinceState, reply: unknown): ProvinceState {
  if (state.picked || typeof reply !== "object" || reply === null) return state;
  const { country, regionCode } = reply as { country?: unknown; regionCode?: unknown };
  if (country !== "CA") return state;
  if (regionCode === "QC") return { ...state, inQuebec: true };
  return isProvince(regionCode) ? { ...state, province: regionCode } : state;
}
