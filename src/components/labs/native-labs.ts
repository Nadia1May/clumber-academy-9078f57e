import type { ComponentType } from "react";
import { ParticleSimulator } from "./particle-simulator";
import { MicroscopeSimulator } from "./microscope-simulator";

/** Labs rebuilt as native components, keyed by lab slug. Others fall back to the sandboxed frame. */
export const nativeLabs: Record<string, ComponentType> = {
  "states-of-matter-particle-explorer": ParticleSimulator,
  "light-microscope": MicroscopeSimulator,
};
