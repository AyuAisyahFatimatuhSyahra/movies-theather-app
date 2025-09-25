import { Calendar } from "@/components/ui/calendar"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const SAMPLE_SCHEDULES = [
  {
    id: "1",
    movieTitle: "Inception",
    studio: "Studio 1",
    startTime: "10:00",
    endTime: "12:28",
  },
  {
    id: "2",
    movieTitle: "The Dark Knight",
    studio: "Studio 2",
    startTime: "13:00",
    endTime: "15:32",
  },
]

export function MovieSchedule() {
  return (
    <div className="space-y-4">
      <Calendar className="rounded-md border" />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Movie</TableHead>
            <TableHead>Studio</TableHead>
            <TableHead>Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {SAMPLE_SCHEDULES.map((schedule) => (
            <TableRow key={schedule.id}>
              <TableCell>{schedule.movieTitle}</TableCell>
              <TableCell>{schedule.studio}</TableCell>
              <TableCell>
                {schedule.startTime} - {schedule.endTime}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

