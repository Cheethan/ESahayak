"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { CSVExport } from "@/components/csv-export"
import {
  SearchIcon,
  MoreHorizontalIcon,
  EyeIcon,
  EditIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  UploadIcon,
  DownloadIcon,
} from "lucide-react"
import Link from "next/link"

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

interface LeadsListProps {
  buyers: Buyer[]
  currentPage: number
  totalPages: number
  totalCount: number
  searchParams: {
    search?: string
    status?: string
    city?: string // added city filter
    propertyType?: string // added propertyType filter
    timeline?: string // added timeline filter
    sort?: string
    order?: string
  }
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

export function LeadsList({ buyers, currentPage, totalPages, totalCount, searchParams }: LeadsListProps) {
  const router = useRouter()
  const urlSearchParams = useSearchParams()
  const [searchTerm, setSearchTerm] = useState(searchParams.search || "")
  const [showExport, setShowExport] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== (searchParams.search || "")) {
        updateSearchParams({ search: searchTerm || undefined })
      }
    }, 500) // 500ms debounce

    return () => clearTimeout(timer)
  }, [searchTerm])

  const updateSearchParams = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(urlSearchParams.toString())

    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
    })

    // Reset to page 1 when filtering
    if (
      updates.search !== undefined ||
      updates.status !== undefined ||
      updates.city !== undefined ||
      updates.propertyType !== undefined ||
      updates.timeline !== undefined
    ) {
      params.delete("page")
    }

    router.push(`/buyers?${params.toString()}`)
  }

  const handleSort = (field: string) => {
    const currentSort = searchParams.sort
    const currentOrder = searchParams.order

    let newOrder = "desc"
    if (currentSort === field && currentOrder === "desc") {
      newOrder = "asc"
    }

    updateSearchParams({ sort: field, order: newOrder })
  }

  const formatBudget = (min: number | null, max: number | null) => {
    if (!min && !max) return "Not specified"
    if (min && max) return `₹${min.toLocaleString()} - ₹${max.toLocaleString()}`
    if (min) return `₹${min.toLocaleString()}+`
    if (max) return `Up to ₹${max.toLocaleString()}`
    return "Not specified"
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <SearchIcon className="w-5 h-5" />
                Search & Filter
              </CardTitle>
              <CardDescription>Find specific leads using search and filters</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" asChild>
                <Link href="/buyers/import">
                  <UploadIcon className="w-4 h-4 mr-2" />
                  Import CSV
                </Link>
              </Button>
              <Button variant="outline" onClick={() => setShowExport(!showExport)}>
                <DownloadIcon className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by name, phone, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              <Select
                value={searchParams.status || "all"}
                onValueChange={(value) => updateSearchParams({ status: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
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

              <Select
                value={searchParams.city || "all"}
                onValueChange={(value) => updateSearchParams({ city: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Cities</SelectItem>
                  <SelectItem value="Mumbai">Mumbai</SelectItem>
                  <SelectItem value="Delhi">Delhi</SelectItem>
                  <SelectItem value="Bangalore">Bangalore</SelectItem>
                  <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                  <SelectItem value="Chennai">Chennai</SelectItem>
                  <SelectItem value="Kolkata">Kolkata</SelectItem>
                  <SelectItem value="Pune">Pune</SelectItem>
                  <SelectItem value="Ahmedabad">Ahmedabad</SelectItem>
                  <SelectItem value="Jaipur">Jaipur</SelectItem>
                  <SelectItem value="Surat">Surat</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={searchParams.propertyType || "all"}
                onValueChange={(value) => updateSearchParams({ propertyType: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Property Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Apartment">Apartment</SelectItem>
                  <SelectItem value="Villa">Villa</SelectItem>
                  <SelectItem value="Plot">Plot</SelectItem>
                  <SelectItem value="Office">Office</SelectItem>
                  <SelectItem value="Shop">Shop</SelectItem>
                  <SelectItem value="Warehouse">Warehouse</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={searchParams.timeline || "all"}
                onValueChange={(value) => updateSearchParams({ timeline: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Timeline" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Timelines</SelectItem>
                  <SelectItem value="Immediate">Immediate</SelectItem>
                  <SelectItem value="1-3 months">1-3 months</SelectItem>
                  <SelectItem value="3-6 months">3-6 months</SelectItem>
                  <SelectItem value="6+ months">6+ months</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={searchParams.source || "all"}
                onValueChange={(value) => updateSearchParams({ source: value === "all" ? undefined : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Sources" />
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
        </CardContent>
      </Card>

      {/* Export Panel */}
      {showExport && <CSVExport />}

      {/* Results */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Leads ({totalCount})</CardTitle>
              <CardDescription>
                Showing {buyers.length} of {totalCount} leads
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {buyers.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No leads found</p>
              <Button asChild>
                <Link href="/buyers/new">Create your first lead</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("fullName")}
                          className="h-auto p-0 font-medium"
                        >
                          Name
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button variant="ghost" onClick={() => handleSort("phone")} className="h-auto p-0 font-medium">
                          Phone
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button variant="ghost" onClick={() => handleSort("city")} className="h-auto p-0 font-medium">
                          City
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("propertyType")}
                          className="h-auto p-0 font-medium"
                        >
                          Property Type
                        </Button>
                      </TableHead>
                      <TableHead>Budget (min–max)</TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("timeline")}
                          className="h-auto p-0 font-medium"
                        >
                          Timeline
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button variant="ghost" onClick={() => handleSort("status")} className="h-auto p-0 font-medium">
                          Status
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => handleSort("updatedAt")}
                          className="h-auto p-0 font-medium"
                        >
                          Updated At
                        </Button>
                      </TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {buyers.map((buyer) => (
                      <TableRow key={buyer.id}>
                        <TableCell>
                          <div className="font-medium">{buyer.fullName}</div>
                          <div className="text-sm text-muted-foreground">{buyer.email}</div>
                        </TableCell>
                        <TableCell className="text-sm">{buyer.phone || "Not provided"}</TableCell>
                        <TableCell className="text-sm">{buyer.city || "Not specified"}</TableCell>
                        <TableCell className="text-sm">
                          <div>{buyer.propertyType || "Not specified"}</div>
                          {buyer.bhk && <div className="text-xs text-muted-foreground">{buyer.bhk}</div>}
                        </TableCell>
                        <TableCell className="text-sm">{formatBudget(buyer.budgetMin, buyer.budgetMax)}</TableCell>
                        <TableCell className="text-sm">{buyer.timeline || "Not specified"}</TableCell>
                        <TableCell>
                          <Badge className={`${statusColors[buyer.status as keyof typeof statusColors]} border-0`}>
                            {buyer.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm">{formatDate(buyer.updatedAt)}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontalIcon className="w-4 h-4 mr-1" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/buyers/${buyer.id}`}>
                                  <EyeIcon className="w-4 h-4 mr-2" />
                                  View Details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/buyers/${buyer.id}/edit`}>
                                  <EditIcon className="w-4 h-4 mr-2" />
                                  Edit Lead
                                </Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage <= 1}
                      onClick={() => updateSearchParams({ page: (currentPage - 1).toString() })}
                    >
                      <ChevronLeftIcon className="w-4 h-4 mr-1" />
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage >= totalPages}
                      onClick={() => updateSearchParams({ page: (currentPage + 1).toString() })}
                    >
                      Next
                      <ChevronRightIcon className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
