const express = require('express')
const mongoose = require('mongoose')
const Task = require('../models/Task')
const auth = require('../middleware/auth')

const router = express.Router()

// All task routes are protected by the JWT auth middleware.
// Ownership rule: a user can only read, update or delete tasks
// where authorId matches their own user id. If a task belongs to
// someone else, the request is rejected with 403 Forbidden.

// helper - load a task and check that it belongs to the logged-in user
async function loadOwnTask(req, res) {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(404).json({ message: 'Task not found' })
    return null
  }

  const task = await Task.findById(id)
  if (!task) {
    res.status(404).json({ message: 'Task not found' })
    return null
  }

  if (task.authorId.toString() !== req.userId) {
    res
      .status(403)
      .json({ message: 'Forbidden: you can only access your own tasks' })
    return null
  }

  return task
}

// POST /api/tasks - create a new task for the logged-in user
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, status } = req.body

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Task title is required' })
    }

    const task = new Task({
      title,
      description: description || '',
      status: status === 'Completed' ? 'Completed' : 'Pending',
      authorId: req.userId,
    })
    await task.save()

    return res.status(201).json({ message: 'Task created successfully', task })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/tasks - list only the logged-in user's tasks
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ authorId: req.userId }).sort({
      createdAt: -1,
    })
    return res.status(200).json({ tasks })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/tasks/:id - get one of the logged-in user's tasks
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await loadOwnTask(req, res)
    if (!task) {
      return
    }
    return res.status(200).json({ task })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// PUT /api/tasks/:id - update one of the logged-in user's tasks
router.put('/:id', auth, async (req, res) => {
  try {
    const task = await loadOwnTask(req, res)
    if (!task) {
      return
    }

    const { title, description, status } = req.body

    if (title !== undefined) {
      if (title.trim() === '') {
        return res.status(400).json({ message: 'Task title is required' })
      }
      task.title = title
    }
    if (description !== undefined) {
      task.description = description
    }
    if (status === 'Pending' || status === 'Completed') {
      task.status = status
    }

    await task.save()

    return res.status(200).json({ message: 'Task updated successfully', task })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /api/tasks/:id - delete one of the logged-in user's tasks
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await loadOwnTask(req, res)
    if (!task) {
      return
    }

    await task.deleteOne()

    return res.status(200).json({ message: 'Task deleted successfully' })
  } catch (error) {
    return res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
