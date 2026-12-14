import mongoose from 'mongoose'

const personSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 40 },
        nameKey: { type: String, required: true }, // lowercase name, used to block duplicates
        groupId: { type: String, default: '', trim: true, maxlength: 64 },
    },
    {
        timestamps: true,
        toJSON: {
            // The React app uses "id", MongoDB stores "_id"
            transform: (_doc, ret) => {
                ret.id = ret._id.toString()
                delete ret._id
                delete ret.__v
                delete ret.nameKey
                return ret
            },
        },
    }
)

// Same name twice in one group is not allowed
personSchema.index({ groupId: 1, nameKey: 1 }, { unique: true })

export default mongoose.model('Person', personSchema)