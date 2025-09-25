import { Button } from "@/components/ui/button"
import { useNavigate, Link } from '@tanstack/react-router'
import { authClient } from '@/lib/auth'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { UserCircle } from 'lucide-react'



export function DashboardShell({children}: {children: React.ReactNode}) {
const navigate = useNavigate({ from: '/' })
  const session = authClient.useSession()
  const isAdmin = session.data?.user?.role === 'admin'

  const handleLogout = () => {
    authClient.signOut()
    navigate({ to: '/' })
  }

  return (
    <>
        <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-gray-100">
        <div className="p-4">
          <Link to='/'>
            <h1 className="text-2xl font-bold text-gray-800">Cinema Booking</h1>
          </Link>
          <nav className="mt-4 space-y-2">
            <Button variant="ghost" className="w-full text-left" onClick={() => void navigate({ to: '/dashboard' })}>
              Manage Movie
            </Button>
            <Button variant="ghost" className="w-full text-left" onClick={() => void navigate({ to: '/dashboard/studio/' })}>
              Manage Studio
            </Button>
            <Button variant="ghost" className="w-full text-left" onClick={() => void navigate({ to: '/dashboard/schedule/' })}>
              Manage Schedule
            </Button>
            <Button variant="ghost" className="w-full text-left" onClick={() => void navigate({ to: '/dashboard/tickets/' })}>
              Ticket History
            </Button>
              {session.data ? (
<DropdownMenu>
  <DropdownMenuTrigger>
    <Button variant="ghost" className="w-full text-left">
      {session.data.user.name || session.data.user.email}
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent sideOffset={8} className="right-0">
    <DropdownMenuItem onSelect={handleLogout}>Logout</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
              ) : (
                <Button onClick={() => navigate({ to: '/login' })} variant="ghost" className="w-full text-left">
                  Login
                </Button>
              )}
          </nav>
        </div>
      </aside>
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-4 bg-gray-50 grid grid-cols-1 gap-8">
        {children}
        </main>
      </div>
    </div>
    </>

  )
}