import { DashboardShell } from '@/components/container/dashboard'
import { CreateStudioForm } from '@/components/createStudioForm'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard_/studio/create')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <DashboardShell>
      <CreateStudioForm />
    </DashboardShell>
  )
}
