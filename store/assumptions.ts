"use client";

import { create } from "zustand";
import type { Assumptions } from "@/lib/valuation/projections";

interface AssumptionsState {
  assumptions: Assumptions | null;
  base: Assumptions | null;
  setBase: (a: Assumptions) => void;
  update: (patch: Partial<Assumptions>) => void;
  reset: () => void;
}

export const useAssumptions = create<AssumptionsState>((set, get) => ({
  assumptions: null,
  base: null,
  setBase: (a) => set({ base: a, assumptions: a }),
  update: (patch) => {
    const cur = get().assumptions;
    if (!cur) return;
    set({ assumptions: { ...cur, ...patch } });
  },
  reset: () => {
    const base = get().base;
    if (base) set({ assumptions: base });
  },
}));
