export type ProbPoint = { label: string; value: number }
export type AnalysisResult = {
  crop: string
  diagnosis: string
  confidence: number // 0..1
  severity: "Low" | "Medium" | "High"
  probabilities: ProbPoint[]
  keyCues: string[]
  actionsImmediate: string[]
  treatments: string[]
  monitoring: string[]
  prevention: string[]
  notes?: string
}

// User-provided sample images (Source URLs)
export const DemoExamples = [
  {
    name: "Demo 1",
    url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/f7d044c0-6900-4624-9c20-fa27aa0911ff___GH_HL%20Leaf%20275.JPG-Vvj8uXmRHgOm8gVqLFSBfw6J9nHZ8g.jpeg",
  },
  {
    name: "Demo 2",
    url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/f6a5a9a3-f9a6-4fad-83c3-2ce3e8618b52___RS_HL%200169.JPG-PXElEwFP4EZ2leIBr0a2ww1BISQdwT.jpeg",
  },
  {
    name: "Demo 3",
    url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/f7df2411-8e50-46e1-b43a-cca357bee1af___GH_HL%20Leaf%20521.1.JPG-53Mew1KuT6RMGeNFUQ3akGco2nOtCM.jpeg",
  },
]

// Simple luminance
function luma(r: number, g: number, b: number) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Lightweight local heuristic so the UI works instantly; replace with a model/API when ready.
export async function analyzeLeafLocally(file: File): Promise<AnalysisResult> {
  const img = await fileToImage(file)
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")!
  const w = (canvas.width = 512)
  const h = (canvas.height = Math.round((img.height / img.width) * 512))
  ctx.drawImage(img, 0, 0, w, h)
  const { data } = ctx.getImageData(0, 0, w, h)

  let green = 0
  let brightSpecks = 0

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i],
      g = data[i + 1],
      b = data[i + 2]
    const Y = luma(r, g, b)
    if (g > r * 0.9 && g > b * 1.1) {
      green++
      if (Y > 185) brightSpecks++
    }
  }

  const speckRatio = green > 0 ? brightSpecks / green : 0

  // Heuristic probabilities
  const mites = clamp(0.35 + 0.9 * speckRatio)
  const thrips = clamp(0.15 + 0.5 * (speckRatio * (1 - mites)))
  const abiotic = clamp(0.1 + 0.2 * (1 - speckRatio))
  let fungal = 1 - (mites + thrips + abiotic)
  fungal = clamp(fungal)

  const raw = [
    { label: "Spider mites", value: mites },
    { label: "Thrips injury", value: thrips },
    { label: "Abiotic (nutrient/water)", value: abiotic },
    { label: "Early fungal leaf spot", value: fungal },
  ]
  const sum = raw.reduce((s, p) => s + p.value, 0)
  const probabilities = raw.map((p) => ({ ...p, value: p.value / sum }))
  const top = probabilities[0]
  const severity: AnalysisResult["severity"] = speckRatio > 0.07 ? "High" : speckRatio > 0.035 ? "Medium" : "Low"

  return {
    crop: "Solanaceous leaf (tomato-like)",
    diagnosis: top.label,
    confidence: top.value,
    severity,
    probabilities,
    keyCues: [
      "Fine pale speckling across green lamina (stippling)",
      "Veins and margins intact; few discrete necrotic spots",
      "Pattern consistent across multiple leaves suggests sap-feeding pest",
    ],
    actionsImmediate: [
      "Inspect undersides with 10–20× lens for mites/eggs/webbing",
      "Strong water spray to leaf undersides; repeat in 2–3 days",
      "Increase humidity to 55–65% if crop tolerates; avoid heat/drought",
      "Apply insecticidal soap or horticultural oil; thoroughly wet undersides",
    ],
    treatments: [
      "If needed and labeled: rotate miticides (abamectin, bifenazate, spiromesifen, spirotetramat, hexythiazox); follow label & PHI",
    ],
    monitoring: [
      "Day 0: baseline mite counts on 5 leaves/plant",
      "Day 2–3: repeat rinse and re-check; reapply contact control",
      "Day 5–7: if counts not down >50%, escalate to a different mode of action",
    ],
    prevention: [
      "Quarantine new plants 10–14 days; inspect with a hand lens",
      "Maintain moderate RH and airflow; reduce dust",
      "Consider beneficial mites in protected culture (P. persimilis, N. californicus)",
    ],
    notes: "Local heuristic for demo only. Replace with a vision model API for production-grade accuracy.",
  }
}

function clamp(n: number) {
  return Math.max(0.001, Math.min(0.999, n))
}

async function fileToImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.src = url
  await new Promise<void>((res, rej) => {
    img.onload = () => res()
    img.onerror = (e) => rej(e)
  })
  return img
}
