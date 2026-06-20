const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const QuestionBank = require('./models/QuestionBank');

const seedUsers = [
  {
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'admin123',
    role: 'admin',
    targetJobRole: 'Software Engineer',
    skills: ['React', 'Node.js', 'MongoDB'],
    experienceLevel: 'senior',
  },
  {
    name: 'Harsh Chauhan',
    email: 'harsh@demo.com',
    password: 'demo123',
    role: 'candidate',
    targetJobRole: 'MERN Developer',
    skills: ['React', 'Node.js', 'MongoDB', 'Express'],
    experienceLevel: 'fresher',
    education: 'MCA, CSVTU 2025',
  },
  {
    name: 'Priya Sharma',
    email: 'priya@demo.com',
    password: 'demo123',
    role: 'candidate',
    targetJobRole: 'Data Analyst',
    skills: ['Python', 'SQL', 'Machine Learning'],
    experienceLevel: 'junior',
    education: 'MCA, NIT Raipur 2024',
  },
];

const seedQuestions = [
  { question: 'Explain the difference between == and === in JavaScript.', jobRole: 'MERN Developer', skill: 'JavaScript', category: 'technical', difficulty: 'beginner', sampleAnswer: '== checks value only (type coercion), === checks both value and type.' },
  { question: 'What is the virtual DOM in React and how does it work?', jobRole: 'MERN Developer', skill: 'React', category: 'technical', difficulty: 'intermediate', sampleAnswer: 'Virtual DOM is a lightweight JS representation of the real DOM. React diffs it and applies minimal updates.' },
  { question: 'Describe the MVC architecture pattern with an example.', jobRole: 'Software Engineer', skill: 'Architecture', category: 'technical', difficulty: 'intermediate', sampleAnswer: 'Model-View-Controller separates data (Model), UI (View), and business logic (Controller).' },
  { question: 'Tell me about a time you overcame a difficult technical challenge.', jobRole: 'Software Engineer', skill: 'Behavioral', category: 'behavioral', difficulty: 'intermediate', sampleAnswer: 'Use the STAR method: Situation, Task, Action, Result.' },
  { question: 'What is indexing in MongoDB and when should you use it?', jobRole: 'MERN Developer', skill: 'MongoDB', category: 'technical', difficulty: 'intermediate', sampleAnswer: 'Indexes speed up queries. Use on frequently queried fields. Trade-off: slower writes.' },
  { question: 'Explain the difference between supervised and unsupervised learning.', jobRole: 'Data Analyst', skill: 'Machine Learning', category: 'technical', difficulty: 'beginner', sampleAnswer: 'Supervised uses labeled data; unsupervised finds patterns in unlabeled data.' },
  { question: 'What are your salary expectations?', jobRole: 'Software Engineer', skill: 'HR', category: 'hr', difficulty: 'beginner', sampleAnswer: 'Research market rates and give a range based on your skills and location.' },
  { question: 'What is JWT and how does authentication work?', jobRole: 'MERN Developer', skill: 'Node.js', category: 'technical', difficulty: 'intermediate', sampleAnswer: 'JWT is a signed token with header.payload.signature used for stateless auth.' },
  { question: 'Design a REST API for a blog application.', jobRole: 'Full Stack Developer', skill: 'REST APIs', category: 'technical', difficulty: 'advanced', sampleAnswer: 'Define resources: /posts, /users, /comments with CRUD operations via HTTP verbs.' },
  { question: 'Where do you see yourself in 5 years?', jobRole: 'Software Engineer', skill: 'HR', category: 'hr', difficulty: 'beginner', sampleAnswer: 'Show ambition aligned with company growth and your learning trajectory.' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing
  await User.deleteMany({});
  await QuestionBank.deleteMany({});
  console.log('Cleared existing data');

  // Create users (passwords hashed by pre-save hook)
  const users = await User.insertMany(seedUsers.map(u => ({ ...u })));

  // Re-insert with hashed passwords
  await User.deleteMany({});
  for (const u of seedUsers) {
    const hashed = await bcrypt.hash(u.password, 12);
    await User.create({ ...u, password: hashed });
  }
  console.log(`Created ${seedUsers.length} users`);

  const adminUser = await User.findOne({ role: 'admin' });
  await QuestionBank.insertMany(seedQuestions.map(q => ({ ...q, createdBy: adminUser._id })));
  console.log(`Created ${seedQuestions.length} sample questions`);

  console.log('\n✅ Seed complete!');
  console.log('Admin login:  admin@demo.com / admin123');
  console.log('Demo login:   harsh@demo.com / demo123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
