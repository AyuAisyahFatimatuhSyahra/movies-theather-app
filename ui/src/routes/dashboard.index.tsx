import { MovieList } from '@/components/MovieListAdmin'
import { createFileRoute } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { DashboardShell } from '@/components/container/dashboard'
import { useNavigate } from '@tanstack/react-router'
import { authClient } from '@/lib/auth'

export const Route = createFileRoute('/dashboard/')({ 
  loader: async ({ context: { authClient }, navigate }) => {
    const session = await authClient.getSession()
    console.log(session.data.user)
    if (!session.data?.user?.id || session.data.user.role !== 'admin') {
      navigate({
        to: '/login'
      })
    }

  },
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate({ from: '/dashboard' })

  return (
    <DashboardShell>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Manage your movies</p>
        </div>
        <Button onClick={() => void navigate({ to: '/dashboard/movie' })}>
          Create Movie
        </Button>
      </div>
      <MovieList />
    </DashboardShell>
  )
}
