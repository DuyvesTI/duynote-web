import type { PlanId } from "@/lib/db/schema";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyMinutes: number;
  monthlyQuotaSeconds: number;
  priceClpMonthly: number;
  priceUsdMonthly: number;
  features: string[];
}

export function getQuotaGraceSeconds(): number {
  const parsed = Number(process.env.QUOTA_GRACE_SECONDS ?? "600");
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 600;
}

export function getPlanQuotaSeconds(planId: PlanId): number {
  if (planId === "pro_15h") {
    const parsed = Number(process.env.QUOTA_PRO_15H_SECONDS ?? "54000");
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 54000;
  }
  const parsed = Number(process.env.QUOTA_TRIAL_SECONDS ?? "3600");
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 3600;
}

export const PLANS: Record<PlanId, PlanDefinition> = {
  trial: {
    id: "trial",
    name: "Plan Trial",
    tagline: "Ideal para probar DuyNote Web App en tus primeras reuniones",
    monthlyMinutes: 60,
    monthlyQuotaSeconds: 3600,
    priceClpMonthly: 0,
    priceUsdMonthly: 0,
    features: [
      "60 minutos de transcripción IA al mes",
      "Grabación de Micrófono + Pestaña (Meet / Zoom / Teams)",
      "4 plantillas de minutas en streaming en vivo",
      "Respaldo offline en IndexedDB y visor Diff",
    ],
  },
  pro_15h: {
    id: "pro_15h",
    name: "DuyNote Pro 15h",
    tagline: "Para profesionales y equipos que graban reuniones todos los días",
    monthlyMinutes: 900,
    monthlyQuotaSeconds: 54000,
    priceClpMonthly: 12990,
    priceUsdMonthly: 14,
    features: [
      "900 minutos (15 horas) de transcripción IA al mes",
      "Prioridad en Groq Whisper Turbo / Deepgram Nova-3",
      "Minutas con fallback automático entre modelos LLM",
      "Margen de gracia de 10 min para no cortar reuniones en curso",
      "Historial completo de revisiones y búsqueda Full-Text",
    ],
  },
};
