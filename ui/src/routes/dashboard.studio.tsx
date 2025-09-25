import { DashboardShell } from '@/components/container/dashboard'
import { StudioList } from '@/components/StudioList'
import { Button } from '@/components/ui/button'
import { createFileRoute } from '@tanstack/react-router'
import { useNavigate } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/studio')({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate({ from: '/dashboard' })

  return (
    <DashboardShell>
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Manage your Studio</p>
        </div>
        <Button onClick={() => void navigate({ to: '/dashboard/studio/create' })}>
          Create Studio
        </Button>
      </div>
      <StudioList />
    </DashboardShell>
  )
}
