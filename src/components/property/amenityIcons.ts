import {
  Building2,
  Camera,
  Car,
  Cpu,
  Droplets,
  Dumbbell,
  Home,
  ShieldCheck,
  Trees,
  Waves,
  Zap,
  Anchor,
  type LucideIcon,
} from "lucide-react";
import type { Amenity } from "@/types";

export const AMENITY_ICONS: Record<Amenity, LucideIcon> = {
  pool: Waves,
  parking: Car,
  security: ShieldCheck,
  gym: Dumbbell,
  garden: Trees,
  power: Zap,
  water: Droplets,
  cctv: Camera,
  bq: Home,
  "smart-home": Cpu,
  elevator: Building2,
  waterfront: Anchor,
};
