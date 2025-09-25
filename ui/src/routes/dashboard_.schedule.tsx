import { DashboardShell } from '@/components/container/dashboard'
import { CreateScheduleForm } from '@/components/createScheduleForm'
import { ScheduleList } from '@/components/ScheduleList'
import { Button } from '@/components/ui/button'
import { createFileRoute, useNavigate } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard_/schedule')({
  component: RouteComponent,
})

function RouteComponent() {
  const navigate = useNavigate({ from: '/dashboard' })

  return (
    <DashboardShell>
    <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Manage your Schedule</p>
        </div>
        <Button onClick={() => void navigate({ to: '/dashboard/schedule/create' })}>
          Create Schedule
        </Button>
      </div>
      <ScheduleList />
    </DashboardShell>
  )
}
