/**
 * roleConfig — dynamic role configuration service.
 *
 * Fetches skill data from the Role collection in MongoDB.
 * Caches results for CACHE_TTL_MS to avoid repeated DB hits.
 * Falls back to built-in defaults if the DB has no data for a role.
 *
 * To add or update a role's skills, update the Role document in the DB
 * (or run scripts/seedRoles.js). The cache refreshes automatically every 5 min.
 */

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

let _cache     = null;
let _cacheTime = 0;

/* ── Hardcoded fallbacks (used when DB has no skills for a role) ──── */
const DEFAULTS = {
  frontend: {
    label: 'Frontend Developer',
    skills: [
      'HTML & CSS: semantic markup, Flexbox, Grid, responsive design, accessibility (ARIA)',
      'JavaScript core: closures, event loop, prototypes, async/await, ES6+ features',
      'React: hooks, reconciliation, context, performance optimisation (memo, useMemo)',
      'TypeScript: types, interfaces, generics, utility types, strict mode',
      'Browser APIs: DOM manipulation, Fetch API, Web Storage, service workers',
      'Performance: lazy loading, code splitting, Core Web Vitals, Lighthouse',
      'Testing: Jest, React Testing Library, unit vs integration vs e2e',
      'Build tooling: Webpack, Vite, tree-shaking, module bundling, Babel',
      'State management: Redux, Zustand, React Query, optimistic updates',
      'CSS architecture: Tailwind, CSS Modules, styled-components, design tokens',
    ],
    codingTopics: [
      'Implement a debounce / throttle function from scratch',
      'Write a custom React hook: useLocalStorage, useFetch, or useDebounce',
      'Implement event delegation without a framework',
      'Build a memoization utility function',
      'Write a promise-based queue with concurrency limit',
      'Flatten a deeply nested object or array recursively',
      'Implement a pub/sub event emitter class',
    ],
    behavioralTopics: [
      'Collaborating with designers on pixel-perfect UI under deadline',
      'Handling cross-browser compatibility bugs in production',
      'Balancing performance vs feature delivery in a sprint',
    ],
  },
  backend: {
    label: 'Backend Developer',
    skills: [
      'REST API design: HTTP verbs, status codes, versioning, pagination, HATEOAS',
      'Node.js internals: event loop, streams, cluster mode, worker threads, libuv',
      'Databases: SQL vs NoSQL trade-offs, indexing strategies, query optimisation, transactions',
      'Authentication & authorisation: JWT, OAuth2, RBAC, refresh tokens, session management',
      'Caching: Redis patterns, TTL, cache invalidation, cache-aside vs write-through',
      'Message queues: RabbitMQ / Kafka — when to use, ordering guarantees, dead-letter queues',
      'Security: SQL injection, XSS, CSRF, rate limiting, input sanitisation, OWASP Top 10',
      'API performance: N+1 queries, connection pooling, database indexes, query plans',
      'Microservices: service boundaries, inter-service communication, saga pattern, API gateway',
      'Observability: structured logging, distributed tracing, metrics, alerting',
    ],
    codingTopics: [
      'Design and implement an Express rate-limiter middleware',
      'Write a middleware chain: auth → request logging → error handler',
      'Implement a background job queue with retry and backoff',
      'Write an efficient batch-insert function for MongoDB / PostgreSQL',
      'Implement a cache-aside pattern with automatic TTL expiry',
      'Design a URL shortener: data model + API endpoints',
      'Write a pagination helper (cursor-based vs offset-based)',
    ],
    behavioralTopics: [
      'Diagnosing and resolving a production outage under pressure',
      'Migrating a live database schema with zero downtime',
      'Pushing back on a poor technical decision in a team setting',
    ],
  },
  fullstack: {
    label: 'Full Stack Developer',
    skills: [
      'React / frontend: hooks, state management, performance, SSR vs CSR trade-offs',
      'Node.js / Express: REST API design, middleware, error handling',
      'Database design: schema normalisation, indexes, relationships (SQL) or embedding (NoSQL)',
      'Authentication: JWT lifecycle, refresh tokens, protected routes both sides',
      'Full-stack data flow: request lifecycle, loading states, error boundaries',
      'DevOps basics: CI/CD pipelines, Docker, environment management, 12-factor apps',
      'TypeScript across stack: shared types, Zod validation, strict null checks',
      'Testing strategy: unit (Jest), integration (Supertest), e2e (Playwright/Cypress)',
      'Performance: bundle size, code splitting, database query cost, caching layers',
      'Real-time: WebSockets vs SSE vs polling — when to use each',
    ],
    codingTopics: [
      'Design a full-stack feature end-to-end: data model → API → React UI',
      'Implement JWT auth: sign/verify on backend + protected route on frontend',
      'Build a real-time notification system using Server-Sent Events',
      'Write a reusable React data-fetching hook with caching and deduplication',
      'Implement optimistic UI updates with rollback on error',
      'Design file upload: multipart form → backend → cloud storage',
    ],
    behavioralTopics: [
      'Context-switching between frontend and backend within the same day',
      'Estimating full-stack feature complexity for a sprint',
      'Managing tech debt across both layers of the stack',
    ],
  },
  systemdesign: {
    label: 'System Design',
    skills: [
      'Scalability: horizontal vs vertical scaling, stateless services, auto-scaling',
      'Load balancing: round-robin, least-connections, consistent hashing, sticky sessions',
      'Database scaling: read replicas, sharding strategies, multi-region replication',
      'Caching at scale: CDN, Redis cluster, cache stampede prevention, TTL strategies',
      'CAP theorem & consistency models: strong, eventual, causal, read-your-writes',
      'Message queues & event-driven design: Kafka, fan-out, ordering, at-least-once delivery',
      'API design at scale: REST vs GraphQL vs gRPC, API gateway, rate limiting',
      'Distributed patterns: saga, CQRS, event sourcing, circuit breaker, bulkhead',
      'Search infrastructure: Elasticsearch, inverted indexes, relevance tuning',
      'Observability at scale: metrics pipelines, distributed tracing, SLO/SLA/SLI',
    ],
    codingTopics: [
      'Design a distributed rate limiter using the token-bucket algorithm',
      'Implement consistent hashing for a distributed cache with virtual nodes',
      'Sketch a bloom filter and explain its production use cases',
    ],
    behavioralTopics: [
      'Architecting a system under a tight, non-negotiable deadline',
      'Convincing engineering leadership to adopt a new architectural approach',
      'Leading a post-mortem after a major production incident',
    ],
  },
  hr: {
    label: 'HR & Behavioral',
    skills: [
      'Self-introduction & career narrative: Tell me about yourself, career pivots',
      'Conflict resolution: disagreement with a manager, handling a difficult colleague',
      'Teamwork & collaboration: cross-functional projects, remote team coordination',
      'Leadership & ownership: taking initiative without being asked, leading without authority',
      'Failure & learning: biggest professional mistake, what you learned from it',
      'Adaptability: pivoting under sudden scope change, handling ambiguity',
      'Time management & prioritisation: competing deadlines, saying no professionally',
      'Motivation & fit: why this role, why this company, long-term career goals',
      'Self-awareness: genuine strengths, areas of improvement, feedback you received',
      'Communication: explaining technical complexity to non-technical stakeholders',
    ],
    codingTopics: [],
    behavioralTopics: [
      'Use the STAR method (Situation, Task, Action, Result) for every answer',
      'Be specific — give a real example, not a hypothetical',
      'Show self-awareness and growth mindset',
    ],
  },
  dsa: {
    label: 'Data Structures & Algorithms',
    skills: [
      'Arrays & Strings: two-pointer, sliding window, in-place manipulation, prefix sums',
      'Linked Lists: reversal, cycle detection (Floyd\'s algorithm), merge, dummy-node patterns',
      'Stacks & Queues: monotonic stack, deque, min-stack, BFS queue patterns',
      'Trees & BSTs: DFS/BFS traversals, LCA, path problems, binary search tree operations',
      'Heaps & Priority Queues: kth largest/smallest, top-k elements, merge k sorted lists',
      'Hash Maps & Sets: frequency counting, two-sum patterns, grouping anagrams',
      'Graphs: DFS/BFS traversal, topological sort, Dijkstra\'s shortest path, union-find',
      'Dynamic Programming: memoization vs tabulation, 0/1 knapsack, LCS, LIS, coin change',
      'Recursion & Backtracking: N-queens, subsets, permutations, branch pruning',
      'Sorting & Searching: binary search variants, merge sort, quick sort, counting sort',
    ],
    codingTopics: [
      'Two-sum on unsorted array (O(n) using hash map)',
      'Merge two sorted linked lists in-place',
      'Binary search on a sorted rotated array',
      'Valid parentheses using a stack',
      'Level-order traversal (BFS) of a binary tree and return levels as 2D array',
      'Number of islands — DFS/BFS on a 2D grid',
      'Longest common subsequence using DP',
      'Coin change — minimum coins to reach target (DP)',
      'Detect cycle in a directed graph using DFS + visited/rec-stack',
      'Sliding window maximum using a deque (O(n))',
      'Kth largest element using a min-heap (O(n log k))',
      'Serialize and deserialize a binary tree',
    ],
    behavioralTopics: [
      'Explaining your approach before writing code',
      'Identifying and handling edge cases systematically',
      'Optimising from brute force to optimal step-by-step',
    ],
  },
};

/* ── Helpers ──────────────────────────────────────────────────────── */

/** Merge DB role doc with hardcoded defaults. DB fields win if non-empty. */
function mergeWithDefault(dbRole) {
  const def = DEFAULTS[dbRole.value] || {
    label: dbRole.label,
    skills: dbRole.topics || [],
    codingTopics: [],
    behavioralTopics: [],
  };
  return {
    value:            dbRole.value,
    label:            dbRole.label            || def.label,
    skills:           dbRole.skills?.length   ? dbRole.skills           : def.skills,
    codingTopics:     dbRole.codingTopics?.length ? dbRole.codingTopics : def.codingTopics,
    behavioralTopics: dbRole.behavioralTopics?.length ? dbRole.behavioralTopics : def.behavioralTopics,
  };
}

/**
 * Load all active roles from DB (with TTL cache).
 * Returns a map: { [value]: { label, skills, codingTopics, behavioralTopics } }
 */
async function loadRoleMap() {
  const now = Date.now();
  if (_cache && now - _cacheTime < CACHE_TTL_MS) return _cache;

  try {
    const Role = require('../models/Role');
    const dbRoles = await Role.find({ isActive: true }).lean();

    const map = {};
    // Seed defaults first so roles not in DB still work
    for (const [key, def] of Object.entries(DEFAULTS)) {
      map[key] = { value: key, ...def };
    }
    // DB values override defaults
    for (const r of dbRoles) {
      map[r.value] = mergeWithDefault(r);
    }

    _cache     = map;
    _cacheTime = now;
    return map;
  } catch (err) {
    // DB unavailable — return defaults
    if (_cache) return _cache; // stale cache is better than nothing
    return Object.fromEntries(
      Object.entries(DEFAULTS).map(([k, v]) => [k, { value: k, ...v }])
    );
  }
}

/** Force-clear the cache (call after admin updates a role). */
function invalidateCache() {
  _cache     = null;
  _cacheTime = 0;
}

/**
 * Build a question distribution plan for a session.
 * Returns an array of { type, skill } — one entry per question index.
 *
 * Types: 'conceptual' | 'practical' | 'coding' | 'design' | 'scenario' | 'behavioral'
 */
function buildQuestionPlan(roleData, difficulty, totalQuestions) {
  const isHR        = roleData.value === 'hr';
  const isSysDesign = roleData.value === 'systemdesign';
  const isDSA       = roleData.value === 'dsa';
  const plan        = [];

  for (let i = 0; i < totalQuestions; i++) {
    const pct = i / Math.max(totalQuestions - 1, 1);
    let type, pool;

    if (isHR) {
      type = 'behavioral';
      pool = roleData.behavioralTopics.length ? roleData.behavioralTopics : roleData.skills;
    } else if (isDSA) {
      // DSA: first question conceptual, rest are coding problems
      if (i === 0) {
        type = 'conceptual'; pool = roleData.skills;
      } else {
        type = 'coding'; pool = roleData.codingTopics.length ? roleData.codingTopics : roleData.skills;
      }
    } else if (isSysDesign) {
      if (roleData.codingTopics.length && i === Math.floor(totalQuestions * 0.75)) {
        type = 'coding';
        pool = roleData.codingTopics;
      } else {
        type = 'design';
        pool = roleData.skills;
      }
    } else {
      if (pct <= 0.25) {
        type = 'conceptual'; pool = roleData.skills;
      } else if (pct <= 0.55) {
        type = 'practical';  pool = roleData.skills;
      } else if (pct <= 0.75 && roleData.codingTopics.length) {
        type = 'coding';     pool = roleData.codingTopics;
      } else if (pct <= 0.9) {
        type = 'scenario';   pool = roleData.skills;
      } else {
        type = 'behavioral'; pool = roleData.behavioralTopics.length ? roleData.behavioralTopics : roleData.skills;
      }
    }

    const skill = pool[i % pool.length] || roleData.skills[0] || 'general knowledge';
    plan.push({ type, skill });
  }

  return plan;
}

module.exports = { loadRoleMap, buildQuestionPlan, invalidateCache, DEFAULTS };
