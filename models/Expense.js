import mongoose from 'mongoose'

const expenseSchema = new mongoose.Schema(
    {
        groupId: { type: String, default: '', trim: true, maxlength: 64, index: true },
        title: { type: String, required: true, trim: true, maxlength: 60 },
        amount: { type: Number, required: true, min: 1 }, // paise
        paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Person', required: true },
        splitAmong: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Person' }],
            validate: (list) => list.length > 0,
        },
        mode: { type: String, enum: ['equal', 'exact', 'percent'], default: 'equal' },
        shares: { type: mongoose.Schema.Types.Mixed, required: true }, // { personId: paise }
        values: { type: mongoose.Schema.Types.Mixed, default: {} },
        category: { type: String, default: 'other' },
        date: { type: String, default: '' }, // YYYY-MM-DD
    },
    {
        timestamps: true,
        minimize: false, // keep empty objects like values: {}
        toJSON: {
            transform: (_doc, ret) => {
                ret.id = ret._id.toString()
                delete ret._id
                delete ret.__v
                return ret
            },
        },
    }
)

export default mongoose.model('Expense', expenseSchema)