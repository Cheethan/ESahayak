"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { DownloadIcon } from "lucide-react"

interface ExportOptions {
  status: string
  source: string
  fields: string[]
}

const availableFields = [
  { id: "first_name", label: "First Name" },
  { id: "last_name", label: "Last Name" },
  { id: "email", label: "Email" },
  { id: "phone", label: "Phone" },
  { id: "budget_min", label: "Min Budget" },
  { id: "budget_max", label: "Max Budget" },
  { id: "preferred_locations", label: "Preferred Locations" },
  { id: "property_type", label: "Property Type" },
  { id: "bedrooms", label: "Bedrooms" },
  { id: "bathrooms", label: "Bathrooms" },
  { id: "status", label: "Status" },
  { id: "source", label: "Source" },
  { id: "notes", label: "Notes" },
  { id: "created_at", label: "Created Date" },
  { id: "updated_at", label: "Updated Date" },
]

export function CSVExport() {
  const [options, setOptions] = useState<ExportOptions>({
    status: "all",
    source: "all",
    fields: ["first_name", "last_name", "email", "phone", "status"],
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleFieldToggle = (fieldId: string, checked: boolean) => {
    setOptions((prev) => ({
      ...prev,
      fields: checked ? [...prev.fields, fieldId] : prev.fields.filter((f) => f !== fieldId),
    }))
  }

  const exportToCSV = async () => {
    setIsLoading(true)

    try {
      const supabase = createClient()
      let query = supabase.from("buyers").select("*")

      // Apply filters
      if (options.status !== "all") {
        query = query.eq("status", options.status)
      }
      if (options.source !== "all") {
        query = query.eq("source", options.source)
      }

      const { data: buyers, error } = await query

      if (error) throw error

      if (!buyers || buyers.length === 0) {
        alert("No data to export")
        return
      }

      // Prepare CSV content
      const headers = options.fields.join(",")
      const rows = buyers.map((buyer) => {
        return options.fields
          .map((field) => {
            let value = buyer[field as keyof typeof buyer]

            // Handle special formatting
            if (field === "preferred_locations" && Array.isArray(value)) {
              value = value.join(";")
            } else if (field === "created_at" || field === "updated_at") {
              value = new Date(value as string).toLocaleDateString()
            } else if (value === null || value === undefined) {
              value = ""
            }

            // Escape commas and quotes
            const stringValue = String(value)
            if (stringValue.includes(",") || stringValue.includes('"')) {
              return `"${stringValue.replace(/"/g, '""')}"`
            }
            return stringValue
          })
          .join(",")
      })

      const csvContent = [headers, ...rows].join("\n")

      // Download file
      const blob = new Blob([csvContent], { type: "text/csv" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `leads_export_${new Date().toISOString().split("T")[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Export error:", error)
      alert("An error occurred during export")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DownloadIcon className="w-5 h-5" />
          Export Leads to CSV
        </CardTitle>
        <CardDescription>Download your leads data as a CSV file</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Filter by Status</Label>
            <Select
              value={options.status}
              onValueChange={(value) => setOptions((prev) => ({ ...prev, status: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="qualified">Qualified</SelectItem>
                <SelectItem value="showing">Showing</SelectItem>
                <SelectItem value="offer">Offer</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="lost">Lost</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Filter by Source</Label>
            <Select
              value={options.source}
              onValueChange={(value) => setOptions((prev) => ({ ...prev, source: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="website">Website</SelectItem>
                <SelectItem value="referral">Referral</SelectItem>
                <SelectItem value="social_media">Social Media</SelectItem>
                <SelectItem value="advertisement">Advertisement</SelectItem>
                <SelectItem value="walk_in">Walk-in</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Field Selection */}
        <div className="space-y-2">
          <Label>Select Fields to Export</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {availableFields.map((field) => (
              <div key={field.id} className="flex items-center space-x-2">
                <Checkbox
                  id={field.id}
                  checked={options.fields.includes(field.id)}
                  onCheckedChange={(checked) => handleFieldToggle(field.id, checked as boolean)}
                />
                <Label htmlFor={field.id} className="text-sm">
                  {field.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <Button onClick={exportToCSV} disabled={isLoading || options.fields.length === 0} className="w-full">
          {isLoading ? "Exporting..." : "Export to CSV"}
        </Button>
      </CardContent>
    </Card>
  )
}
