import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LeadDetails } from "@/components/lead-details"
import { Button } from "@/components/ui/button"
import { ArrowLeftIcon, EditIcon } from "lucide-react"
import Link from "next/link"

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  const { id } = await params

  // Fetch buyer details
  const { data: buyer, error: buyerError } = await supabase.from("buyers").select("*").eq("id", id).single()

  if (buyerError || !buyer) {
    notFound()
  }

  const { data: history, error: historyError } = await supabase
    .from("buyer_history")
    .select(`
      id,
      diff,
      changedAt,
      changedBy
    `)
    .eq("buyerId", id)
    .order("changedAt", { ascending: false })
    .limit(5) // Only get last 5 changes as specified

  if (historyError) {
    console.error("Error fetching history:", historyError)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <Link href="/buyers">
                <ArrowLeftIcon className="w-4 h-4 mr-2" />
                Back to Leads
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">{buyer.fullName}</h1>
              <p className="text-muted-foreground">Lead Details</p>
            </div>
          </div>
          <Button asChild>
            <Link href={`/buyers/${id}/edit`}>
              <EditIcon className="w-4 h-4 mr-2" />
              Edit Lead
            </Link>
          </Button>
        </div>

        <LeadDetails buyer={buyer} history={history || []} />
      </div>
    </div>
  )
}
