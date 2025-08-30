"use client"

import type React from "react"
import { useCallback, useRef, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import ProbabilityChart from "@/components/probability-chart"
import { analyzeLeafLocally, DemoExamples, type AnalysisResult } from "@/lib/leaf-analyzer"

type UploadState = {
  file?: File
  previewUrl?: string
  loading: boolean
  result?: AnalysisResult
  error?: string
}

export default function Dashboard() {
  const [state, setState] = useState<UploadState>({ loading: false })
  const inputRef = useRef<HTMLInputElement>(null)

  const onFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    const url = URL.createObjectURL(file)
    setState((s) => ({ ...s, file, previewUrl: url, loading: true, error: undefined, result: undefined }))
    try {
      const result = await analyzeLeafLocally(file)
      setState((s) => ({ ...s, result, loading: false }))
    } catch (e: any) {
      setState((s) => ({ ...s, loading: false, error: e?.message ?? "Analysis failed" }))
    }
  }, [])

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    onFiles(e.dataTransfer.files)
  }

  const hasResult = !!state.result

  return (
    <div className="mx-auto w-full max-w-5xl p-4 md:p-8 font-sans">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-pretty text-2xl font-semibold tracking-tight md:text-3xl">Plant Disease Detection</h1>
          <p className="text-muted-foreground text-sm">
            Upload a leaf photo to get diagnosis, probabilities, and actionable care steps.
          </p>
        </div>
        <Button variant="outline" onClick={() => inputRef.current?.click()} aria-label="Upload image">
          Upload
        </Button>
      </header>

      <section
        className={cn("rounded-lg border p-4 md:p-6 transition-colors", state.previewUrl ? "bg-card" : "bg-muted/30")}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
        onDrop={handleDrop}
        aria-label="Leaf image uploader"
      >
        <div className="flex flex-col items-center gap-4">
          {state.previewUrl ? (
            <Image
              src={state.previewUrl || "/placeholder.svg?height=400&width=640&query=leaf%20preview"}
              alt="Uploaded leaf preview"
              width={640}
              height={400}
              className="h-auto w-full max-w-xl rounded-md border object-contain"
            />
          ) : (
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Drag and drop an image here, or click Upload.</p>
              <p className="text-xs text-muted-foreground">
                JPG/PNG, clear front/back of a single leaf for best results.
              </p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <Input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={(e) => onFiles(e.target.files)}
              className="hidden"
              aria-label="Choose image file"
            />
            <Button onClick={() => inputRef.current?.click()}>Choose Image</Button>
            <Button variant="secondary" onClick={() => loadDemo(onFiles)}>
              Use Demo
            </Button>
            {state.previewUrl && (
              <Button variant="ghost" onClick={() => setState({ loading: false })}>
                Reset
              </Button>
            )}
          </div>

          {state.loading && (
            <div className="w-full max-w-xl">
              <Progress value={66} className="h-2" />
              <p className="mt-2 text-center text-xs text-muted-foreground">Analyzing leaf…</p>
            </div>
          )}
          {state.error && <p className="text-destructive text-sm">{state.error}</p>}
        </div>
      </section>

      <Separator className="my-6" />

      <section aria-live="polite" className={cn(!hasResult && "opacity-60")}>
        <Tabs defaultValue="summary" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="probabilities">Probabilities</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
          </TabsList>

          {/* Summary */}
          <TabsContent value="summary">
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Diagnosis</CardTitle>
                  <CardDescription>Most likely class</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-emerald-700 text-lg font-medium">{state.result?.diagnosis ?? "—"}</p>
                  <p className="text-sm text-muted-foreground">{state.result?.crop ?? ""}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Confidence</CardTitle>
                  <CardDescription>Top-class probability</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-semibold">
                      {state.result ? Math.round(state.result.confidence * 100) : "—"}%
                    </span>
                    <span className="text-xs text-muted-foreground">top-1</span>
                  </div>
                  <Progress value={state.result ? state.result.confidence * 100 : 0} className="mt-2" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Severity</CardTitle>
                  <CardDescription>Impact on foliage</CardDescription>
                </CardHeader>
                <CardContent>
                  <span className="rounded-md bg-amber-50 px-2 py-1 text-sm font-medium text-amber-700">
                    {state.result?.severity ?? "—"}
                  </span>
                  <ul className="mt-3 list-disc pl-5 text-sm text-muted-foreground">
                    {(state.result?.keyCues ?? []).slice(0, 2).map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Key visual cues</CardTitle>
                  <CardDescription>What led to this classification</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1 pl-5 text-sm">
                    {(state.result?.keyCues ?? ["—"]).map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                  <CardDescription>Context and next steps</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {state.result?.notes ?? "Upload a clear photo of a single leaf (front and back)."}
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Probabilities */}
          <TabsContent value="probabilities">
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Probability breakdown</CardTitle>
                  <CardDescription>Top classes</CardDescription>
                </CardHeader>
                <CardContent>
                  <ProbabilityChart data={state.result?.probabilities ?? []} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Details</CardTitle>
                  <CardDescription>Numbers behind the result</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1 text-sm">
                    {(state.result?.probabilities ?? []).map((p) => (
                      <li key={p.label} className="flex items-center justify-between">
                        <span>{p.label}</span>
                        <span className="font-medium">{Math.round(p.value * 100)}%</span>
                      </li>
                    ))}
                    {!state.result && <li className="text-muted-foreground">—</li>}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Actions */}
          <TabsContent value="actions">
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Immediate actions (24–48h)</CardTitle>
                  <CardDescription>Quick wins to stabilize</CardDescription>
                </CardHeader>
                <CardContent>
                  <ol className="list-decimal space-y-1 pl-5 text-sm">
                    {(state.result?.actionsImmediate ?? ["—"]).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Targeted treatment</CardTitle>
                  <CardDescription>Rotate modes to avoid resistance</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1 pl-5 text-sm">
                    {(state.result?.treatments ?? ["—"]).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>7-day monitoring</CardTitle>
                  <CardDescription>Track trend over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1 pl-5 text-sm">
                    {(state.result?.monitoring ?? ["—"]).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Prevention & escalation</CardTitle>
                  <CardDescription>Reduce recurrence</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="list-disc space-y-1 pl-5 text-sm">
                    {(state.result?.prevention ?? ["—"]).map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  )

  async function loadDemo(cb: (files: FileList) => void) {
    const dt = new DataTransfer()
    // Fetch one of the user's Source URLs and convert to a File so analysis uses a local blob.
    const url = DemoExamples[0].url
    const resp = await fetch(url)
    const blob = await resp.blob()
    const file = new File([blob], "demo-leaf.jpg", { type: blob.type })
    dt.items.add(file)
    cb(dt.files)
  }
}

export { Dashboard as PlantDashboard }
