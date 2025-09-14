import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LeadsList } from "@/components/leads-list"
import { Button } from "@/components/ui/button"
import { PlusIcon, ArrowLeftIcon } from "lucide-react"
import Link from "next/link"

interface SearchParams {
  search?: string
  status?: string
  city?: string // added city filter
  propertyType?: string // added propertyType filter
  timeline?: string // added timeline filter
  page?: string
  sort?: string
  order?: string
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  const params = await searchParams
  const page = Number.parseInt(params.page || "1")
  const pageSize = 10
  const offset = (page - 1) * pageSize

  // Build query with correct field names
  let query = supabase.from("buyers").select(`
      id,
      fullName,
      email,
      phone,
      city,
      propertyType,
      bhk,
      purpose,
      timeline,
      budgetMin,
      budgetMax,
      status,
      source,
      notes,
      tags,
      created_at,
      updatedAt
    `)

  if (params.search) {
    query = query.or(`fullName.ilike.%${params.search}%,phone.ilike.%${params.search}%,email.ilike.%${params.search}%`)
  }

  if (params.status) {
    query = query.eq("status", params.status)
  }

  if (params.city) {
    query = query.eq("city", params.city)
  }

  if (params.propertyType) {
    query = query.eq("propertyType", params.propertyType)
  }

  if (params.timeline) {
    query = query.eq("timeline", params.timeline)
  }

  const sortField = params.sort || "updatedAt"
  const sortOrder = params.order === "asc" ? { ascending: true } : { ascending: false }
  query = query.order(sortField, sortOrder)

  // Apply pagination
  query = query.range(offset, offset + pageSize - 1)

  const { data: buyers, error: buyersError } = await query

  if (buyersError) {
    console.error("Error fetching buyers:", buyersError)
  }

  // Get total count for pagination
  const { count } = await supabase.from("buyers").select("*", { count: "exact", head: true })

  const totalPages = Math.ceil((count || 0) / pageSize)

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard">
                <ArrowLeftIcon className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">All Leads</h1>
              <p className="text-muted-foreground">Manage and search through your buyer leads</p>
            </div>
          </div>
          <Button asChild>
            <Link href="/buyers/new">
              <PlusIcon className="w-4 h-4 mr-2" />
              Add Lead
            </Link>
          </Button>
        </div>

        <LeadsList
          buyers={buyers || []}
          currentPage={page}
          totalPages={totalPages}
          totalCount={count || 0}
          searchParams={params}
        />
      </div>
    </div>
  )
}
