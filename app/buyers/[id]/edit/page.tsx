import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { EditLeadForm } from "@/components/edit-lead-form"
import { Button } from "@/components/ui/button"
import { ArrowLeftIcon } from "lucide-react"
import Link from "next/link"

export default async function EditLeadPage({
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

  // Check if user can edit this lead
  if (buyer.created_by !== user.id && buyer.assigned_agent_id !== user.id) {
    redirect("/buyers")
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/buyers/${id}`}>
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              Back to Details
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Edit {buyer.first_name} {buyer.last_name}
            </h1>
            <p className="text-muted-foreground">Update lead information</p>
          </div>
        </div>

        <div className="max-w-2xl">
          <EditLeadForm buyer={buyer} />
        </div>
      </div>
    </div>
  )
}
