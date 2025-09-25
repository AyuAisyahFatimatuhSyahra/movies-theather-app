import { Bell, Menu, User, UserCircle } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { useNavigate, Link } from '@tanstack/react-router'
import { authClient } from '@/lib/auth'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"


export function Shell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate({ from: '/' })
  const session = authClient.useSession()
  const isAdmin = session.data?.user?.role === 'admin'

  const handleLogout = () => {
    authClient.signOut()
    navigate({ to: '/' })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to='/'>
            <h1 className="text-2xl font-bold">Cinema Booking</h1>
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => void navigate({ to: '/tickets' })}>Tickets</Button>
            {
              isAdmin && (
                <Button variant="ghost" onClick={() => void navigate({ to: '/dashboard' })}>Dashboard</Button>
              )
            }
            {session.data ? (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Button variant="ghost">
                    <UserCircle className="mr-2 h-4 w-4" />
                    {session.data.user.name || session.data.user.email}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent sideOffset={8}>
                  <DropdownMenuItem onSelect={handleLogout}>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={() => navigate({ to: '/login' })} variant="ghost">
                <UserCircle className="mr-2 h-4 w-4" />
                Login
              </Button>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  )
}