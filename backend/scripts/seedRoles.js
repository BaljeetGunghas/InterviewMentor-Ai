/**
 * Seed or update Role documents from the DEFAULTS in roleConfig.js.
 * Run once: node backend/scripts/seedRoles.js
 *
 * Safe to re-run — uses upsert so existing docs are updated, not duplicated.
 * After running, the AI question generator will use the DB data automatically.
 */

require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const mongoose = require('mongoose');
const Role     = require('../models/Role');
const { DEFAULTS } = require('../utils/roleConfig');

const SEED = [
  {
    value: 'frontend', label: 'Frontend Developer', icon: '⚛️', sortOrder: 1,
    description: 'HTML, CSS, JavaScript, React, TypeScript, browser APIs, performance',
    topics: ['HTML/CSS', 'JavaScript', 'React', 'TypeScript', 'Performance', 'Testing', 'Build Tools'],
    ...DEFAULTS.frontend,
  },
  {
    value: 'backend', label: 'Backend Developer', icon: '🛠️', sortOrder: 2,
    description: 'Node.js, REST APIs, databases, authentication, caching, security',
    topics: ['Node.js', 'REST API', 'Databases', 'Auth', 'Caching', 'Security', 'Microservices'],
    ...DEFAULTS.backend,
  },
  {
    value: 'fullstack', label: 'Full Stack Developer', icon: '🔗', sortOrder: 3,
    description: 'End-to-end development across frontend and backend with DevOps basics',
    topics: ['React', 'Node.js', 'Databases', 'Auth', 'DevOps', 'TypeScript', 'Testing'],
    ...DEFAULTS.fullstack,
  },
  {
    value: 'systemdesign', label: 'System Design', icon: '🏗️', sortOrder: 4,
    description: 'Scalability, distributed systems, databases, caching, architecture patterns',
    topics: ['Scalability', 'Load Balancing', 'Databases', 'Caching', 'CAP Theorem', 'Queues', 'Patterns'],
    ...DEFAULTS.systemdesign,
  },
  {
    value: 'hr', label: 'HR & Behavioral', icon: '🤝', sortOrder: 5,
    description: 'Soft skills, situational questions, STAR method, career goals',
    topics: ['Self-intro', 'Conflict', 'Teamwork', 'Leadership', 'Failure', 'Communication'],
    ...DEFAULTS.hr,
  },
  {
    value: 'dsa', label: 'Data Structures & Algorithms', icon: '🧮', sortOrder: 6,
    description: 'Arrays, trees, graphs, dynamic programming, sorting, LeetCode-style coding problems',
    topics: ['Arrays', 'Linked Lists', 'Trees', 'Graphs', 'DP', 'Sorting', 'Hash Maps', 'Heaps', 'Backtracking'],
    ...DEFAULTS.dsa,
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  for (const data of SEED) {
    const result = await Role.findOneAndUpdate(
      { value: data.value },
      { $set: data },
      { upsert: true, new: true }
    );
    console.log(`✓ ${result.value} — ${result.skills.length} skills, ${result.codingTopics.length} coding topics`);
  }

  console.log('\nAll roles seeded successfully.');
  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
