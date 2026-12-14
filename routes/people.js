import { Router } from 'express'
import Person from '../models/Person.js'
import Expense from '../models/Expense.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { isId } from '../utils/validateExpense.js'

const router = Router()

// Only plain text is accepted, so nobody can sneak in a query like ?groupId[$ne]=x
const groupFilter = (query) => (typeof query.groupId === 'string' ? { groupId: query.groupId } : {})

// 1. List people
router.get('/', asyncHandler(async (req, res) => {
    const people = await Person.find(groupFilter(req.query)).sort({ createdAt: 1 })
    res.json(people)
}))

// 2. Add a person
router.post('/', asyncHandler(async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
    const groupId = typeof req.body?.groupId === 'string' ? req.body.groupId.trim().slice(0, 64) : ''

    if (!name) return res.status(400).json({ message: 'Name is required' })
    if (name.length > 40) return res.status(400).json({ message: 'Name can be at most 40 characters' })

    try {
        const person = await Person.create({ name, nameKey: name.toLowerCase(), groupId })
        res.status(201).json(person)
    } catch (err) {
        if (err.code === 11000) return res.status(409).json({ message: 'This name is already added' })
        throw err
    }
}))

// 3. Delete a person (not allowed while they are part of an expense)
router.delete('/:id', asyncHandler(async (req, res) => {
    const { id } = req.params
    if (!isId(id)) return res.status(400).json({ message: 'Invalid person id' })

    const inUse = await Expense.exists({ $or: [{ paidBy: id }, { splitAmong: id }] })
    if (inUse) return res.status(409).json({ message: "Delete this person's expenses first" })

    const person = await Person.findByIdAndDelete(id)
    if (!person) return res.status(404).json({ message: 'Person not found' })
    res.json({ message: 'Person deleted', id })
}))

export default router