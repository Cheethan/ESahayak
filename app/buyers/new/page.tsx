import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { LeadForm } from "@/components/lead-form"
import { Button } from "@/components/ui/button"
import { ArrowLeftIcon } from "lucide-react"
import Link from "next/link"

export default async function CreateLeadPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Create New Lead</h1>
            <p className="text-muted-foreground">Add a new buyer lead to your CRM</p>
          </div>
        </div>

        <div className="max-w-2xl">
          <LeadForm />
        </div>
      </div>
    </div>
  )
}
