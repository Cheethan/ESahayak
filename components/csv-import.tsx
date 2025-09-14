"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { UploadIcon, DownloadIcon, CheckCircleIcon, XCircleIcon, AlertCircleIcon } from "lucide-react"

interface CSVRow {
  first_name: string
  last_name: string
  email: string
  phone?: string
  budget_min?: string
  budget_max?: string
  preferred_locations?: string
  property_type?: string
  bedrooms?: string
  bathrooms?: string
  status?: string
  source?: string
  notes?: string
}

interface ImportResult {
  success: number
  errors: Array<{ row: number; error: string; data: CSVRow }>
}

export function CSVImport() {
  const [file, setFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<CSVRow[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [importResult, setImportResult] = useState<ImportResult | null>(null)
  const [progress, setProgress] = useState(0)
  const router = useRouter()

  const downloadTemplate = () => {
    const template = `first_name,last_name,email,phone,budget_min,budget_max,preferred_locations,property_type,bedrooms,bathrooms,status,source,notes
John,Doe,john.doe@example.com,555-0123,250000,500000,"Downtown,Midtown",house,3,2,new,website,"Looking for family home"
Jane,Smith,jane.smith@example.com,555-0124,300000,600000,"Suburbs,Uptown",condo,2,2,contacted,referral,"First time buyer"`

    const blob = new Blob([template], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "leads_template.csv"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  const parseCSV = (text: string): CSVRow[] => {
    const lines = text.split("\n").filter((line) => line.trim())
    if (lines.length < 2) return []

    const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""))
    const rows: CSVRow[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim().replace(/"/g, ""))
      const row: any = {}

      headers.forEach((header, index) => {
        if (values[index]) {
          row[header] = values[index]
        }
      })

      if (row.first_name && row.last_name && row.email) {
        rows.push(row as CSVRow)
      }
    }

    return rows
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    if (!selectedFile.name.endsWith(".csv")) {
      alert("Please select a CSV file")
      return
    }

    setFile(selectedFile)
    setImportResult(null)

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      const parsed = parseCSV(text)
      setCsvData(parsed)
    }
    reader.readAsText(selectedFile)
  }

  const validateRow = (row: CSVRow): string | null => {
    if (!row.first_name || !row.last_name || !row.email) {
      return "Missing required fields: first_name, last_name, email"
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(row.email)) {
      return "Invalid email format"
    }

    if (row.status && !["new", "contacted", "qualified", "showing", "offer", "closed", "lost"].includes(row.status)) {
      return "Invalid status value"
    }

    if (row.property_type && !["house", "condo", "townhouse", "apartment", "other"].includes(row.property_type)) {
      return "Invalid property_type value"
    }

    if (
      row.source &&
      !["website", "referral", "social_media", "advertisement", "walk_in", "other"].includes(row.source)
    ) {
      return "Invalid source value"
    }

    return null
  }

  const handleImport = async () => {
    if (!csvData.length) return

    setIsLoading(true)
    setProgress(0)

    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("User not authenticated")
      }

      const result: ImportResult = { success: 0, errors: [] }

      for (let i = 0; i < csvData.length; i++) {
        const row = csvData[i]
        const validationError = validateRow(row)

        if (validationError) {
          result.errors.push({ row: i + 2, error: validationError, data: row })
          continue
        }

        try {
          const submitData = {
            first_name: row.first_name,
            last_name: row.last_name,
            email: row.email,
            phone: row.phone || null,
            budget_min: row.budget_min ? Number.parseInt(row.budget_min) : null,
            budget_max: row.budget_max ? Number.parseInt(row.budget_max) : null,
            preferred_locations: row.preferred_locations ? row.preferred_locations.split(";") : [],
            property_type: row.property_type || null,
            bedrooms: row.bedrooms ? Number.parseInt(row.bedrooms) : null,
            bathrooms: row.bathrooms ? Number.parseFloat(row.bathrooms) : null,
            status: row.status || "new",
            source: row.source || null,
            notes: row.notes || null,
            created_by: user.id,
            assigned_agent_id: user.id,
          }

          const { error } = await supabase.from("buyers").insert([submitData])

          if (error) {
            result.errors.push({ row: i + 2, error: error.message, data: row })
          } else {
            result.success++
          }
        } catch (error) {
          result.errors.push({
            row: i + 2,
            error: error instanceof Error ? error.message : "Unknown error",
            data: row,
          })
        }

        setProgress(((i + 1) / csvData.length) * 100)
      }

      setImportResult(result)
    } catch (error) {
      console.error("Import error:", error)
      alert("An error occurred during import")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UploadIcon className="w-5 h-5" />
            CSV Import Instructions
          </CardTitle>
          <CardDescription>Follow these steps to import your leads</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">Required Fields</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• first_name</li>
                <li>• last_name</li>
                <li>• email</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Optional Fields</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• phone, budget_min, budget_max</li>
                <li>• preferred_locations (semicolon separated)</li>
                <li>• property_type, bedrooms, bathrooms</li>
                <li>• status, source, notes</li>
              </ul>
            </div>
          </div>
          <Button onClick={downloadTemplate} variant="outline">
            <DownloadIcon className="w-4 h-4 mr-2" />
            Download Template
          </Button>
        </CardContent>
      </Card>

      {/* File Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Upload CSV File</CardTitle>
          <CardDescription>Select a CSV file containing your lead data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="csv-file">CSV File</Label>
            <Input id="csv-file" type="file" accept=".csv" onChange={handleFileChange} />
          </div>

          {file && (
            <Alert>
              <AlertCircleIcon className="h-4 w-4" />
              <AlertDescription>
                File selected: {file.name} ({csvData.length} valid rows found)
              </AlertDescription>
            </Alert>
          )}

          {csvData.length > 0 && !isLoading && !importResult && (
            <Button onClick={handleImport} className="w-full">
              Import {csvData.length} Leads
            </Button>
          )}

          {isLoading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Importing leads...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview */}
      {csvData.length > 0 && !importResult && (
        <Card>
          <CardHeader>
            <CardTitle>Preview ({csvData.length} rows)</CardTitle>
            <CardDescription>Review your data before importing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border max-h-96 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Budget</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {csvData.slice(0, 10).map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        {row.first_name} {row.last_name}
                      </TableCell>
                      <TableCell>{row.email}</TableCell>
                      <TableCell>{row.phone || "—"}</TableCell>
                      <TableCell>
                        {row.budget_min || row.budget_max
                          ? `$${row.budget_min || "0"} - $${row.budget_max || "∞"}`
                          : "—"}
                      </TableCell>
                      <TableCell>{row.status || "new"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {csvData.length > 10 && (
              <p className="text-sm text-muted-foreground mt-2">And {csvData.length - 10} more rows...</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {importResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {importResult.errors.length === 0 ? (
                <CheckCircleIcon className="w-5 h-5 text-green-600" />
              ) : (
                <XCircleIcon className="w-5 h-5 text-red-600" />
              )}
              Import Results
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <CheckCircleIcon className="w-4 h-4 text-green-600" />
                <span>{importResult.success} leads imported successfully</span>
              </div>
              <div className="flex items-center gap-2">
                <XCircleIcon className="w-4 h-4 text-red-600" />
                <span>{importResult.errors.length} errors occurred</span>
              </div>
            </div>

            {importResult.errors.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Errors:</h4>
                <div className="rounded-md border max-h-64 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Row</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Error</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {importResult.errors.map((error, index) => (
                        <TableRow key={index}>
                          <TableCell>{error.row}</TableCell>
                          <TableCell>
                            {error.data.first_name} {error.data.last_name}
                          </TableCell>
                          <TableCell>{error.data.email}</TableCell>
                          <TableCell className="text-red-600 text-sm">{error.error}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={() => router.push("/leads")}>View All Leads</Button>
              <Button
                variant="outline"
                onClick={() => {
                  setFile(null)
                  setCsvData([])
                  setImportResult(null)
                  setProgress(0)
                }}
              >
                Import Another File
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
