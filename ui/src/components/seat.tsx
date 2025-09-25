import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SeatProps {
  id: string
  seatNo: string
  status: 'AVAILABLE' | 'BOOKED'
  selected: boolean
  onSelect: (id: string) => void
}

export function Seat({ id, seatNo, status, selected, onSelect }: SeatProps) {
  return (
    <Button
      variant={status === 'BOOKED' ? 'secondary' : selected ? 'default' : 'outline'}
      size="sm"
      className={cn(
        'w-10 h-10',
        status === 'BOOKED' && 'opacity-50 cursor-not-allowed',
        selected && 'ring-2 ring-primary'
      )}
      disabled={status === 'BOOKED'}
      onClick={() => onSelect(id)}
    >
      {seatNo}
    </Button>
  )
}