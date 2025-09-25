import { format, parseISO } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface UserTicketsListProps {
  users: {
    id: string;
    name: string;
    email: string;
    orders: {
      id: string;
      paymentDate: string;
      totalAmount: string;
      transactionCode: string;
      ticket: {
        id: string;
        price: string;
        purchaseTime: string;
        movie: {
          title: string;
          schedule: {
            date: string;
            startTime: string;
            endTime: string;
          };
          studio: {
            name: string;
          };
        };
        SeatBooking: {
          seat: {
            seatNo: string;
          };
        }[];
      };
    }[];
  }[];
}

export function UserTicketsList({ users }: UserTicketsListProps) {
  return (
    <div className="grid gap-6">
      {users.map((user) => (
        <Card key={user.id}>
          <CardHeader>
            <CardTitle>{user.name} ({user.email})</CardTitle>
          </CardHeader>
          <CardContent>
            {user.orders.map((order) => (
              <div key={order.id} className="mb-4">
                <h3 className="font-semibold">Transaction: {order.transactionCode}</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Movie</TableHead>
                      <TableHead>Schedule</TableHead>
                      <TableHead>Studio</TableHead>
                      <TableHead>Seats</TableHead>
                      <TableHead>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>{order.ticket.movie.title}</TableCell>
                      <TableCell>
                        {format(parseISO(order.ticket.movie.schedule.date), 'MMMM d, yyyy')}<br />
                        {format(parseISO(order.ticket.movie.schedule.startTime), 'h:mm a')} - {format(parseISO(order.ticket.movie.schedule.endTime), 'h:mm a')}
                      </TableCell>
                      <TableCell>{order.ticket.movie.studio.name}</TableCell>
                      <TableCell>{order.ticket.SeatBooking.map(seat => seat.seat.seatNo).join(', ')}</TableCell>
                      <TableCell>${order.totalAmount}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}