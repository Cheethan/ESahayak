import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { PlusIcon, UsersIcon, SearchIcon, FileTextIcon, LogOutIcon } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  // Get basic stats
  const { data: buyersCount } = await supabase.from("buyers").select("id", { count: "exact", head: true })

  const { data: recentBuyers } = await supabase
    .from("buyers")
    .select("id, fullName, status, created_at")
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Real Estate CRM</h1>
            <p className="text-muted-foreground">Welcome back, {user.email}</p>
          </div>
          <div className="flex gap-2">
            <form action="/auth/logout" method="post">
              <Button type="submit" variant="outline" size="sm">
                <LogOutIcon className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </form>
            <Button asChild>
              <Link href="/buyers/new">
                <PlusIcon className="w-4 h-4 mr-2" />
                Add Buyer
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/buyers">
                <SearchIcon className="w-4 h-4 mr-2" />
                View All Buyers
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Buyers</CardTitle>
              <UsersIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{buyersCount || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Buyers</CardTitle>
              <FileTextIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {recentBuyers?.filter((b) => ["New", "Contacted", "Qualified", "Visited"].includes(b.status)).length ||
                  0}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Buyers</CardTitle>
            <CardDescription>Your most recently added buyer leads</CardDescription>
          </CardHeader>
          <CardContent>
            {recentBuyers && recentBuyers.length > 0 ? (
              <div className="space-y-4">
                {recentBuyers.map((buyer) => (
                  <div key={buyer.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{buyer.fullName}</p>
                      <p className="text-sm text-muted-foreground">
                        Status: <span className="capitalize">{buyer.status}</span>
                      </p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(buyer.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No buyers yet</p>
                <Button asChild>
                  <Link href="/buyers/new">Create your first buyer lead</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
