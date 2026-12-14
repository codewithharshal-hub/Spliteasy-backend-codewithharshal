import express from 'express'
import cors from 'cors'
import peopleRouter from './routes/people.js'
import expensesRouter from './routes/expenses.js'

const app = express()

// Only these websites may call the API (comma separated list in .env)
const allowed = (process.env.CLIENT_URL || '').split(',').map((s) => s.trim()).filter(Boolean)
app.use(cors({ origin: allowed.length ? allowed : true }))
app.use(express.json({ limit: '100kb' }))

app.get('/', (req, res) => res.json({ message: 'SplitEasy API is running' }))
app.use('/api/people', peopleRouter)
app.use('/api/expenses', expensesRouter)

// Unknown URL
app.use((req, res) => {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
})

// Any error thrown above ends up here
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Request body is not valid JSON' })
    if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: err.message })
    if (err.code === 11000) return res.status(409).json({ message: 'This already exists' })
    console.error(err)
    res.status(500).json({ message: 'Something went wrong on the server' })
})

export default app