import { Router, Request, Response } from 'express'
import { pool } from '../db'

const router = Router()

const parseId = (req: Request): number | null => {
  const id = Number(req.params.id)
  return Number.isInteger(id) && id > 0 ? id : null
}

// READ all
router.get('/', async (_req: Request, res: Response) => {
  const { rows } = await pool.query('SELECT * FROM todos ORDER BY created_at DESC, id DESC')
  res.json(rows)
})

// READ one
router.get('/:id', async (req: Request, res: Response) => {
  const id = parseId(req)
  if (!id) return res.status(400).json({ message: 'Invalid id' })
  const { rows } = await pool.query('SELECT * FROM todos WHERE id = $1', [id])
  if (!rows[0]) return res.status(404).json({ message: 'Todo not found' })
  res.json(rows[0])
})

// CREATE
router.post('/', async (req: Request, res: Response) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : ''
  if (!title || title.length > 255) {
    return res.status(400).json({ message: 'title is required (max 255 chars)' })
  }
  const { rows } = await pool.query('INSERT INTO todos (title) VALUES ($1) RETURNING *', [title])
  res.status(201).json(rows[0])
})

// UPDATE (title and/or completed)
const update = async (req: Request, res: Response) => {
  const id = parseId(req)
  if (!id) return res.status(400).json({ message: 'Invalid id' })

  const { title, completed } = req.body ?? {}
  if (title !== undefined && (typeof title !== 'string' || !title.trim() || title.length > 255)) {
    return res.status(400).json({ message: 'title must be a non-empty string (max 255 chars)' })
  }
  if (completed !== undefined && typeof completed !== 'boolean') {
    return res.status(400).json({ message: 'completed must be boolean' })
  }
  if (title === undefined && completed === undefined) {
    return res.status(400).json({ message: 'Nothing to update' })
  }

  const { rows } = await pool.query(
    `UPDATE todos
        SET title = COALESCE($1, title),
            completed = COALESCE($2, completed),
            updated_at = NOW()
      WHERE id = $3
      RETURNING *`,
    [title !== undefined ? title.trim() : null, completed ?? null, id]
  )
  if (!rows[0]) return res.status(404).json({ message: 'Todo not found' })
  res.json(rows[0])
}
router.put('/:id', update)
router.patch('/:id', update)

// DELETE
router.delete('/:id', async (req: Request, res: Response) => {
  const id = parseId(req)
  if (!id) return res.status(400).json({ message: 'Invalid id' })
  const { rowCount } = await pool.query('DELETE FROM todos WHERE id = $1', [id])
  if (!rowCount) return res.status(404).json({ message: 'Todo not found' })
  res.status(204).send()
})

export default router
