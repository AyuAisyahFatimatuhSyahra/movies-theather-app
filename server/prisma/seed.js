import { PrismaClient } from '@prisma/client'
import { faker } from '@faker-js/faker'
import { addHours, addDays, setHours, setMinutes } from 'date-fns'

const prisma = new PrismaClient()

async function main() {
  // Create genres with more variety
  const genres = await Promise.all([
    prisma.genre.create({ data: { name: 'Action' } }),
    prisma.genre.create({ data: { name: 'Comedy' } }),
    prisma.genre.create({ data: { name: 'Drama' } }),
    prisma.genre.create({ data: { name: 'Horror' } }),
    prisma.genre.create({ data: { name: 'Sci-Fi' } }),
    prisma.genre.create({ data: { name: 'Romance' } }),
    prisma.genre.create({ data: { name: 'Thriller' } }),
    prisma.genre.create({ data: { name: 'Animation' } })
  ])

  // Create studios with seat configurations
  const studios = []
  for (let i = 1; i <= 5; i++) {
    const studio = await prisma.studio.create({
      data: {
        name: `Studio ${i}`,
        seats: {
          create: Array.from({ length: 50 }, (_, index) => ({
            seatNo: `${String.fromCharCode(65 + Math.floor(index / 10))}${(index % 10) + 1}`
          }))
        }
      },
      include: {
        seats: true
      }
    })
    studios.push(studio)
  }

  // Create schedules for the next 14 days
  const schedules = []
  const showtimes = [
    { start: 10, end: 12 }, // Morning show
    { start: 13, end: 15 }, // Early afternoon
    { start: 16, end: 18 }, // Late afternoon
    { start: 19, end: 21 }, // Evening show
    { start: 22, end: 24 }  // Night show
  ]

  for (let i = 0; i < 14; i++) {
    const date = addDays(new Date(), i)
    
    for (const time of showtimes) {
      const startTime = setMinutes(setHours(date, time.start), 0)
      const endTime = setMinutes(setHours(date, time.end), 0)

      const schedule = await prisma.schedule.create({
        data: {
          date,
          startTime,
          endTime
        }
      })
      schedules.push(schedule)
    }
  }

  // Create movies with realistic data
  const movieTitles = Array.from({ length: 20 }, () => ({
    title: faker.music.songName(),
    description: faker.lorem.paragraph(),
    releaseDate: faker.date.between({ 
      from: addDays(new Date(), -30),
      to: addDays(new Date(), 30)
    })
  }))

  // Assign movies to schedules and studios
  for (const movieData of movieTitles) {
    const randomSchedules = faker.helpers.arrayElements(schedules, faker.number.int({ min: 3, max: 10 }))
    const randomStudio = faker.helpers.arrayElement(studios)
    const randomGenre = faker.helpers.arrayElement(genres)

    await prisma.movie.create({
      data: {
        title: movieData.title,
        description: movieData.description,
        releaseDate: movieData.releaseDate,
        genreId: randomGenre.id,
        studioId: randomStudio.id,
        scheduleId: randomSchedules[0].id
      }
    })
  }

  // Create some sample tickets with varying prices
  const movies = await prisma.movie.findMany()
  for (const movie of movies) {
    const ticketCount = faker.number.int({ min: 5, max: 15 })
    for (let i = 0; i < ticketCount; i++) {
      await prisma.ticket.create({
        data: {
          movieId: movie.id,
          price: faker.number.float({ min: 10, max: 20, precision: 0.01 }),
          purchaseTime: faker.date.recent()
        }
      })
    }
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })