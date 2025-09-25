import { createFileRoute } from '@tanstack/react-router'
import { PostErrorComponent } from './movie.$id'
import { movieQueries } from '@/queries/movieQueries'
import { studioQueries } from '@/queries/studioQueries'
import { DashboardShell } from '@/components/container/dashboard'
import { EditStudioForm } from '@/components/editStudioForm'

export const Route = createFileRoute('/dashboard_/studio/$id/edit')({
  component: RouteComponent,
  loader: async ({ context: { queryClient, authClient }, params: { id }, navigate}) => {
    const session = await authClient.getSession()
    if (!session.data?.user?.id || session.data.user.role !== 'admin') {
      navigate({
        to: '/login'
      })
    }
    return queryClient.ensureQueryData(studioQueries.detail(id))
  },
  errorComponent: PostErrorComponent,
})

function RouteComponent() {
  const studioId = Route.useParams().id


  return <DashboardShell>
    <EditStudioForm studioId={studioId} />
  </DashboardShell>
}
