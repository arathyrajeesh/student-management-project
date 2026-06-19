require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');

const sampleStudents = [
  {
    studentId: 'STU1001',
    name: 'Alice Smith',
    age: 20,
    gender: 'Female',
    course: 'Computer Science',
    phone: '+1 (555) 010-1001',
    email: 'alice.smith@university.edu',
    grade: 'A+',
  },
  {
    studentId: 'STU1002',
    name: 'Bob Johnson',
    age: 21,
    gender: 'Male',
    course: 'Electrical Engineering',
    phone: '+1 (555) 010-1002',
    email: 'bob.johnson@university.edu',
    grade: 'B',
  },
  {
    studentId: 'STU1003',
    name: 'Charlie Brown',
    age: 22,
    gender: 'Male',
    course: 'Mechanical Engineering',
    phone: '+1 (555) 010-1003',
    email: 'charlie.brown@university.edu',
    grade: 'C+',
  },
  {
    studentId: 'STU1004',
    name: 'Diana Prince',
    age: 19,
    gender: 'Female',
    course: 'Data Science',
    phone: '+1 (555) 010-1004',
    email: 'diana.prince@university.edu',
    grade: 'A',
  },
  {
    studentId: 'STU1005',
    name: 'Evan Wright',
    age: 20,
    gender: 'Other',
    course: 'Artificial Intelligence',
    phone: '+1 (555) 010-1005',
    email: 'evan.wright@university.edu',
    grade: 'A-',
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data (optional, let's clear so we start fresh)
    await Student.deleteMany({});
    console.log('Cleared existing student records.');

    // Insert sample data
    await Student.insertMany(sampleStudents);
    console.log('Successfully seeded database with 5 sample students.');

    mongoose.connection.close();
    console.log('Connection closed.');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
