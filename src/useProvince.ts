import { useEffect, useState } from "react";
import { initialProvince, locate } from "./province";
import type { ProvinceCode } from "./tax/rates2026";

/** The province to calculate for: Ontario, then the visitor's location, unless they pick one. */
export function useProvince() {
  const [state, setState] = useState(initialProvince);

  useEffect(() => {
    fetch("/api/region")
      .then((response) => response.json())
      .then((reply: unknown) => setState((current) => locate(current, reply)))
      // Without a location, such as under `pnpm dev`, it stays on Ontario.
      .catch(() => {});
  }, []);

  const pick = (province: ProvinceCode) => setState({ province, picked: true, inQuebec: false });
  return { ...state, pick };
}
