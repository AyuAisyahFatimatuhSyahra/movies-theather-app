import { createFileRoute } from '@tanstack/react-router'
import { DashboardShell } from '@/components/container/dashboard'
import { CreateScheduleForm } from '@/components/CreateScheduleForm'

export const Route = createFileRoute('/dashboard_/schedule_/create')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <DashboardShell>
      <CreateScheduleForm />
    </DashboardShell>
  )
}
