"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  CalendarIcon,
  DollarSignIcon,
  HomeIcon,
  MapPinIcon,
  PhoneIcon,
  MailIcon,
  UserIcon,
  ClockIcon,
  TagIcon,
} from "lucide-react"

interface Buyer {
  id: string
  fullName: string
  email: string
  phone: string | null
  city: string | null
  propertyType: string | null
  bhk: string | null
  purpose: string | null
  timeline: string | null
  budgetMin: number | null
  budgetMax: number | null
  status: string
  source: string | null
  notes: string | null
  tags: string[] | null
  created_at: string
  updatedAt: string
}

interface HistoryEntry {
  id: string
  diff: Record<string, { old: any; new: any }>
  changedAt: string
  changedBy: string
}

interface LeadDetailsProps {
  buyer: Buyer
  history: HistoryEntry[]
}

const statusColors = {
  new: "bg-blue-100 text-blue-800",
  contacted: "bg-yellow-100 text-yellow-800",
  qualified: "bg-green-100 text-green-800",
  showing: "bg-purple-100 text-purple-800",
  offer: "bg-orange-100 text-orange-800",
  closed: "bg-emerald-100 text-emerald-800",
  lost: "bg-red-100 text-red-800",
}

const fieldLabels: Record<string, string> = {
  fullName: "Full Name",
  email: "Email",
  phone: "Phone",
  city: "City",
  propertyType: "Property Type",
  bhk: "BHK",
  purpose: "Purpose",
  timeline: "Timeline",
  budgetMin: "Minimum Budget",
  budgetMax: "Maximum Budget",
  status: "Status",
  source: "Source",
  notes: "Notes",
  tags: "Tags",
}

export function LeadDetails({ buyer, history }: LeadDetailsProps) {
  const formatBudget = (min: number | null, max: number | null) => {
    if (!min && !max) return "Not specified"
    if (min && max) return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`
    if (min) return `₹${min.toLocaleString()}+`
    if (max) return `Up to ₹${max.toLocaleString()}`
    return "Not specified"
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const formatHistoryValue = (fieldName: string, value: any) => {
    if (value === null || value === undefined) return "Not set"

    if (fieldName === "budgetMin" || fieldName === "budgetMax") {
      return `₹${Number(value).toLocaleString()}`
    }

    if (Array.isArray(value)) {
      return value.join(", ")
    }

    return String(value)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Details */}
      <div className="lg:col-span-2 space-y-6">
        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="w-5 h-5" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <MailIcon className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{buyer.email}</p>
                </div>
              </div>
              {buyer.phone && (
                <div className="flex items-center gap-3">
                  <PhoneIcon className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{buyer.phone}</p>
                  </div>
                </div>
              )}
            </div>
            {buyer.city && (
              <div className="flex items-center gap-3">
                <MapPinIcon className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">City</p>
                  <p className="font-medium">{buyer.city}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Property Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HomeIcon className="w-5 h-5" />
              Property Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <DollarSignIcon className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="font-medium">{formatBudget(buyer.budgetMin, buyer.budgetMax)}</p>
                </div>
              </div>
              {buyer.propertyType && (
                <div>
                  <p className="text-sm text-muted-foreground">Property Type</p>
                  <p className="font-medium">{buyer.propertyType}</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {buyer.bhk && (
                <div>
                  <p className="text-sm text-muted-foreground">BHK</p>
                  <p className="font-medium">{buyer.bhk}</p>
                </div>
              )}
              {buyer.purpose && (
                <div>
                  <p className="text-sm text-muted-foreground">Purpose</p>
                  <p className="font-medium">{buyer.purpose}</p>
                </div>
              )}
              {buyer.timeline && (
                <div>
                  <p className="text-sm text-muted-foreground">Timeline</p>
                  <p className="font-medium">{buyer.timeline}</p>
                </div>
              )}
            </div>

            {buyer.tags && buyer.tags.length > 0 && (
              <div className="flex items-start gap-3">
                <TagIcon className="w-4 h-4 text-muted-foreground mt-1" />
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Tags</p>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {buyer.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Notes */}
        {buyer.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{buyer.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Status & Source */}
        <Card>
          <CardHeader>
            <CardTitle>Lead Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Current Status</p>
              <Badge className={`${statusColors[buyer.status as keyof typeof statusColors]} border-0`}>
                {buyer.status}
              </Badge>
            </div>
            {buyer.source && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Source</p>
                <p className="font-medium capitalize">{buyer.source.replace("_", " ")}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-medium">{formatDate(buyer.created_at)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="font-medium">{formatDate(buyer.updatedAt)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Change History - Last 5 changes */}
        {history.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClockIcon className="w-5 h-5" />
                Change History
              </CardTitle>
              <CardDescription>Last 5 changes to this lead</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {history.map((entry, index) => (
                  <div key={entry.id}>
                    <div className="text-sm">
                      <p className="text-xs text-muted-foreground mb-2">{formatDate(entry.changedAt)}</p>
                      {Object.entries(entry.diff).map(([fieldName, change]) => (
                        <div key={fieldName} className="mb-2">
                          <p className="font-medium">{fieldLabels[fieldName] || fieldName}</p>
                          <div className="text-muted-foreground">
                            <span className="line-through">{formatHistoryValue(fieldName, change.old)}</span>
                            {" → "}
                            <span>{formatHistoryValue(fieldName, change.new)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {index < history.length - 1 && <Separator className="mt-4" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
