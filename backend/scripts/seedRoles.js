require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Role = require('../models/Role');

const roles = [
  {
    value: 'frontend',
    label: 'Frontend Developer',
    description: 'HTML, CSS, JavaScript, React, Vue, performance & accessibility.',
    icon: '🎨',
    topics: ['React', 'JavaScript', 'CSS', 'TypeScript', 'Performance', 'Accessibility'],
    sortOrder: 0,
  },
  {
    value: 'backend',
    label: 'Backend Developer',
    description: 'Node.js, databases, REST APIs, authentication & server architecture.',
    icon: '⚙️',
    topics: ['Node.js', 'REST APIs', 'Databases', 'Authentication', 'Caching', 'Security'],
    sortOrder: 1,
  },
  {
    value: 'fullstack',
    label: 'Full Stack Developer',
    description: 'End-to-end development covering both frontend and backend technologies.',
    icon: '🚀',
    topics: ['React', 'Node.js', 'Databases', 'APIs', 'DevOps', 'Architecture'],
    sortOrder: 2,
  },
  {
    value: 'systemdesign',
    label: 'System Design',
    description: 'Scalable architecture, distributed systems, databases & infrastructure.',
    icon: '🏗️',
    topics: ['Scalability', 'Load Balancing', 'Databases', 'Caching', 'Microservices', 'CAP Theorem'],
    sortOrder: 3,
  },
  {
    value: 'hr',
    label: 'HR & Behavioral',
    description: 'Soft skills, leadership, conflict resolution & cultural fit questions.',
    icon: '🤝',
    topics: ['Leadership', 'Teamwork', 'Conflict Resolution', 'Communication', 'Growth Mindset'],
    sortOrder: 4,
  },
];

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  await Role.deleteMany({});
  await Role.insertMany(roles);
  console.log('✅ Roles seeded');
  process.exit(0);
}).catch(err => { console.error(err); process.exit(1); });
