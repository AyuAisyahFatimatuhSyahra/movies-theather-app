import { ticketQueries } from '@/queries/ticketQueries'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { Shell } from '@/components/container/shell'
import { TicketList } from '@/components/ticket-list'
import { authClient } from '@/lib/auth'
import { Loader2 } from 'lucide-react'

export const Route = createFileRoute('/tickets')({
  component: TicketsPage,
  loader: async ({ context: { queryClient, authClient }, navigate}) => {
    const session = await authClient.getSession()
    if (!session.data?.user?.id) {
      navigate({
        to: '/login'
      })
    }
    const data = queryClient.ensureQueryData(ticketQueries.userTickets(session.data.user.id))
    return { data, session}
  },
})



function TicketsPage() {
  const { session } = Route.useLoaderData()

  const {data: tickets} = useSuspenseQuery(ticketQueries.userTickets(session.data.user.id))

  return (
    <Shell>
      <div className="flex flex-col gap-8 p-8">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight">My Tickets</h1>
            <p className="text-muted-foreground">
              View your booking history and ticket details
            </p>
          </div>
        </div>
        <TicketList tickets={tickets} userId={session.data.user.id} />
      </div>
    </Shell>
  )
}