import 'dotenv/config' // must stay the first import, it loads the .env file
import dns from 'node:dns'
import app from './app.js'
import connectDB from './config/db.js'
import Person from './models/Person.js'
import Expense from './models/Expense.js'

// Some networks block the DNS lookup MongoDB Atlas needs, so use Google and Cloudflare DNS
dns.setServers(['8.8.8.8', '1.1.1.1'])

const PORT = process.env.PORT || 5000

try {
    await connectDB()
    await Promise.all([Person.init(), Expense.init()]) // creates the collections and indexes
} catch (err) {
    console.error('Could not start:', err.message)
    console.error('Check: 1) password in MONGODB_URI  2) Atlas Network Access allows your IP  3) internet is on')
    process.exit(1)
}

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))