const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// @desc    Get all students (with search)
// @route   GET /api/students
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { studentId: { $regex: search, $options: 'i' } },
        ],
      };
    }

    const students = await Student.find(query).sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get single student by ID
// @route   GET /api/students/:id
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add new student
// @route   POST /api/students
router.post('/', async (req, res) => {
  try {
    const { studentId, name, age, gender, course, phone, email, grade } = req.body;

    // Check if studentId already exists
    const existingStudent = await Student.findOne({ studentId });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student ID already exists' });
    }

    const newStudent = new Student({
      studentId,
      name,
      age,
      gender,
      course,
      phone,
      email,
      grade,
    });

    const savedStudent = await newStudent.save();
    res.status(201).json(savedStudent);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update student
// @route   PUT /api/students/:id
router.put('/:id', async (req, res) => {
  try {
    const { studentId, name, age, gender, course, phone, email, grade } = req.body;

    // Check if studentId is being changed to another student's ID
    if (studentId) {
      const existingStudent = await Student.findOne({ studentId, _id: { $ne: req.params.id } });
      if (existingStudent) {
        return res.status(400).json({ message: 'Student ID already belongs to another record' });
      }
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      { studentId, name, age, gender, course, phone, email, grade },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(updatedStudent);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete student
// @route   DELETE /api/students/:id
router.delete('/:id', async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);
    if (!deletedStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
