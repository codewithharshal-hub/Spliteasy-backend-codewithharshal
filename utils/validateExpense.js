import { equalShares } from './shares.js'

export const CATEGORY_IDS = ['food', 'travel', 'rent', 'fun', 'shopping', 'other']
const MODES = ['equal', 'exact', 'percent']

export const isId = (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)
const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

// Checks the request body. Returns { error } or { data } with clean values only.
export function parseExpense(body) {
    if (!isPlainObject(body)) return { error: 'Send the expense as JSON' }

    const title = typeof body.title === 'string' ? body.title.trim() : ''
    if (!title) return { error: 'Title is required' }
    if (title.length > 60) return { error: 'Title can be at most 60 characters' }

    const { amount } = body
    if (!Number.isInteger(amount) || amount < 1)
        return { error: 'Amount must be a whole number of paise, 1 or more' }

    if (!isId(body.paidBy)) return { error: 'paidBy must be a valid person id' }
    if (!Array.isArray(body.splitAmong) || body.splitAmong.length === 0 || !body.splitAmong.every(isId))
        return { error: 'splitAmong must be a non-empty list of person ids' }
    const splitAmong = [...new Set(body.splitAmong)]

    const mode = body.mode ?? 'equal'
    if (!MODES.includes(mode)) return { error: 'mode must be equal, exact or percent' }

    const category = body.category ?? 'other'
    if (!CATEGORY_IDS.includes(category)) return { error: `category must be one of: ${CATEGORY_IDS.join(', ')}` }

    const date = body.date ?? ''
    if (typeof date !== 'string' || (date !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(date)))
        return { error: 'date must look like 2026-12-10' }

    let shares
    if (body.shares === undefined) {
        if (mode !== 'equal') return { error: 'shares are required for an exact or percent split' }
        shares = equalShares(amount, splitAmong)
    } else {
        if (!isPlainObject(body.shares)) return { error: 'shares must be an object of person id to paise' }
        const keys = Object.keys(body.shares)
        if (keys.length !== splitAmong.length || !keys.every((k) => splitAmong.includes(k)))
            return { error: 'shares must have one entry for each person in splitAmong' }
        if (!keys.every((k) => Number.isInteger(body.shares[k]) && body.shares[k] >= 0))
            return { error: 'every share must be a whole number of paise, 0 or more' }
        const sum = keys.reduce((total, k) => total + body.shares[k], 0)
        if (sum !== amount) return { error: `shares add up to ${sum} but the amount is ${amount}` }
        shares = body.shares
    }

    // What the user typed in the exact/percent boxes, kept so the form can be filled again on edit
    const values = {}
    if (body.values !== undefined) {
        if (!isPlainObject(body.values)) return { error: 'values must be an object' }
        for (const id of splitAmong) {
            const v = body.values[id]
            if (typeof v === 'number' || (typeof v === 'string' && v.length <= 20)) values[id] = v
        }
    }

    const groupId = typeof body.groupId === 'string' ? body.groupId.trim().slice(0, 64) : ''

    return { data: { title, amount, paidBy: body.paidBy, splitAmong, mode, category, date, shares, values, groupId } }
}