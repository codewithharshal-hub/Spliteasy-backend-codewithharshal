import { Router } from 'express'
import Person from '../models/Person.js'
import Expense from '../models/Expense.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { isId, parseExpense } from '../utils/validateExpense.js'

const router = Router()

const groupFilter = (query) => (typeof query.groupId === 'string' ? { groupId: query.groupId } : {})

// Everyone named in the expense must already exist in the same group
async function everyoneExists(data) {
    const people = [...new Set([data.paidBy, ...data.splitAmong])]
    const found = await Person.countDocuments({ _id: { $in: people }, groupId: data.groupId })
    return found === people.length
}

// 4. List expenses, newest first
router.get('/', asyncHandler(async (req, res) => {
    const expenses = await Expense.find(groupFilter(req.query)).sort({ date: -1, createdAt: -1 })
    res.json(expenses)
}))

// 5. Add an expense
router.post('/', asyncHandler(async (req, res) => {
    const { error, data } = parseExpense(req.body)
    if (error) return res.status(400).json({ message: error })
    if (!(await everyoneExists(data)))
        return res.status(400).json({ message: 'Every person must exist in this group' })

    const expense = await Expense.create(data)
    res.status(201).json(expense)
}))

// 6. Edit an expense
router.put('/:id', asyncHandler(async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid expense id' })

    const expense = await Expense.findById(req.params.id)
    if (!expense) return res.status(404).json({ message: 'Expense not found' })

    // An expense never moves to another group
    const { error, data } = parseExpense({ ...req.body, groupId: expense.groupId })
    if (error) return res.status(400).json({ message: error })
    if (!(await everyoneExists(data)))
        return res.status(400).json({ message: 'Every person must exist in this group' })

    expense.set(data)
    await expense.save()
    res.json(expense)
}))

// 7. Delete an expense
router.delete('/:id', asyncHandler(async (req, res) => {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid expense id' })

    const expense = await Expense.findByIdAndDelete(req.params.id)
    if (!expense) return res.status(404).json({ message: 'Expense not found' })
    res.json({ message: 'Expense deleted', id: req.params.id })
}))

export default router