import { format, parseISO } from 'date-fns'
import { ticketQueries, type Ticket } from '@/queries/ticketQueries'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from './ui/button'
import { toast } from '@/hooks/use-toast'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog'
import QRCode from 'react-qr-code';
import { Printer } from "lucide-react";

interface TicketListProps {
    tickets: Ticket[]
    userId: string
}

interface TicketReceiptProps {
    ticket: Ticket
}

const TicketReceipt = ({ ticket }: TicketReceiptProps) => {
    // Create a unique string for QR code
    const qrCodeData = JSON.stringify({
        ticketId: ticket.id,
        transactionCode: ticket.order.transactionCode,
        movieTitle: ticket.movie.title,
        date: ticket.movie.schedule.date,
        seats: ticket.seats.map(seat => seat.seatNo).join(', '),
        studio: ticket.movie.studio
    });

const handlePrint = () => {
        const printContent = document.getElementById('receipt-content')?.innerHTML;
        const originalContent = document.body.innerHTML;

        // Create print-specific styles
        const printStyles = `
            <style>
                body {
                    padding: 20px;
                    font-family: Arial, sans-serif;
                }
                #print-receipt {
                    max-width: 400px;
                    margin: 0 auto;
                }
                @page {
                    size: auto;
                    margin: 0mm;
                }
                @media print {
                    body {
                        margin: 0;
                        padding: 20px;
                    }
                }
            </style>
        `;

        // Set only receipt content for printing
        document.body.innerHTML = `
            ${printStyles}
            <div id="print-receipt">
                ${printContent}
            </div>
        `;

        window.print();

        // Restore original content
        document.body.innerHTML = originalContent;
    };


    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="ml-2">
                    Receipt
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Movie Ticket Receipt</DialogTitle>
                </DialogHeader>
                <div id="receipt-content" className="p-6 space-y-6 bg-white rounded-lg">
                    <div className="text-center">
                        <h2 className="text-xl font-bold">Cinema Ticket</h2>
                        <p className="text-sm text-gray-500">Transaction #{ticket.order.transactionCode}</p>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <h3 className="font-semibold">{ticket.movie.title}</h3>
                            <p className="text-sm text-gray-600">{ticket.movie.genre}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <p className="text-gray-500">Date</p>
                                <p>{format(parseISO(ticket.movie.schedule.date), 'MMMM d, yyyy')}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Time</p>
                                <p>{format(parseISO(ticket.movie.schedule.startTime), 'h:mm a')}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Studio</p>
                                <p>{ticket.movie.studio}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Seats</p>
                                <p>{ticket.seats.map(seat => seat.seatNo).join(', ')}</p>
                            </div>
                        </div>
                        
                        <div className="border-t pt-4">
                            <div className="flex justify-between">
                                <span className="font-semibold">Total Amount</span>
                                <span className="font-semibold">${Number(ticket.order.totalAmount)}</span>
                            </div>
                            <p className="text-sm text-gray-500 mt-1">Paid via {ticket.order.paymentMethod}</p>
                        </div>
                        
                        <div className="flex justify-center pt-4">
                            <QRCode
                                value={qrCodeData}
                                size={120}
                                level="H"
                                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            />
                        </div>
                        
                        <p className="text-xs text-center text-gray-500">
                            Please present this QR code at the theater entrance
                        </p>
                    </div>
                </div>
                <Button onClick={handlePrint} className="w-full">
                    <Printer className="w-4 h-4 mr-2" />
                    Print Receipt
                </Button>
            </DialogContent>
        </Dialog>
    );
};

export function TicketList({ tickets, userId}: TicketListProps) {

    const queryClient = useQueryClient()
    const mutation = ticketQueries.usePayTicketMutation()
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL'>('CREDIT_CARD');

    if (!tickets.length) {
        return (
            <div className="text-center text-muted-foreground">
                No tickets found. Book a movie to see your tickets here.
            </div>
        )
    }

    return (
        <div className="grid gap-6">
            {tickets.map((ticket) => (
                <Card key={ticket.id}>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>{ticket.movie.title}</CardTitle>
                                <CardDescription>{ticket.movie.genre}</CardDescription>
                            </div>
                            <Badge variant={ticket.order.paymentStatus === 'PAID' ? 'default' : 'secondary'}>
                                {ticket.order.paymentStatus}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-6">
                            <div className="grid gap-2">
                                <div className="text-sm font-medium">Showtime Details</div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <div className="text-muted-foreground">Date</div>
                                        <div>{format(parseISO(ticket.movie.schedule.date), 'MMMM d, yyyy')}</div>
                                    </div>
                                    <div>
                                        <div className="text-muted-foreground">Time</div>
                                        <div>
                                            {format(parseISO(ticket.movie.schedule.startTime), 'h:mm a')} -
                                            {format(parseISO(ticket.movie.schedule.endTime), 'h:mm a')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <div className="text-sm font-medium">Booking Details</div>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Transaction Code</TableHead>
                                            <TableHead>Seats</TableHead>
                                            <TableHead>Studio</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        <TableRow>
                                            <TableCell>{ticket.order.transactionCode}</TableCell>
                                            <TableCell>{ticket.seats.map(seat => seat.seatNo).join(', ')}</TableCell>
                                            <TableCell>{ticket.movie.studio}</TableCell>
                                            <TableCell className="text-right">
                                                ${Number(ticket.order.totalAmount)}
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="payment-method" className="text-sm font-medium">Payment Method</label>
                                <select
                                    id="payment-method"
                                    value={selectedPaymentMethod}
                                    onChange={(e) => setSelectedPaymentMethod(e.target.value as 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL')}
                                    className="border rounded p-2"
                                >
                                    <option value="CREDIT_CARD">Credit Card</option>
                                    <option value="DEBIT_CARD">Debit Card</option>
                                    <option value="PAYPAL">PayPal</option>
                                </select>
                            </div>
                        </div>
                        <Button key={ticket.id} className='mt-8 ml-0' onClick={() => mutation.mutate({
                            ticketId: ticket.id,
                            paymentMethod: selectedPaymentMethod
                        }, {
                            onSuccess: () => {
                                queryClient.invalidateQueries({ queryKey: ['tickets', 'user', userId] }, {

                                })
                                toast({
                                    title: 'Payment successful',
                                    description: 'Your payment was successful',
                                })
                            },
                            onError: (error) => toast({ title: 'Payment failed', description: error.message, variant: 'destructive' }),
                        })}
                            disabled={ticket.order.paymentStatus === 'PAID' || mutation.isPending}
                        >
                            {mutation.isPending ? 'Processing...' : 'Pay'}
                        </Button>
                        {ticket.order.paymentStatus === 'PAID' && (
                                <TicketReceipt ticket={ticket} />
                        )}
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}