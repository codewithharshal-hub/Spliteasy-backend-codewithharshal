import mongoose from 'mongoose'

export default async function connectDB() {
    const uri = process.env.MONGODB_URI
    if (!uri) throw new Error('MONGODB_URI is missing. Add it to the .env file.')

    // Give up after 10 seconds instead of hanging forever
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
    console.log(`MongoDB connected: ${mongoose.connection.name}`)
}