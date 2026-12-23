// The skill map. Every topic in content/{sd,hld,lld} belongs to exactly one area;
// `npm run check:content` fails if a topic is missing or listed twice.

export const AREA_IDS = [
  'decomposition',
  'estimation',
  'data',
  'consistency',
  'caching',
  'messaging',
  'reliability',
  'traffic',
  'operations',
  'lld',
] as const

export type AreaId = (typeof AREA_IDS)[number]

export interface Area {
  id: AreaId
  title: string
  blurb: string
  /** Lesson slugs, roughly in the order worth reading them. */
  topics: string[]
}

export const AREAS: Area[] = [
  {
    id: 'decomposition',
    title: 'Requirements & decomposition',
    blurb: 'Scoping the problem and splitting it into parts that can scale and fail separately.',
    topics: [
      'sync-vs-async-communication',
      'fallacies-of-distributed-computing',
      'api-styles',
      'fan-out-write-vs-read',
      'multi-tenancy',
      'full-text-search-architecture',
      'geospatial-indexing',
    ],
  },
  {
    id: 'estimation',
    title: 'Capacity estimation',
    blurb: 'Turning users and usage into QPS, storage, bandwidth and server counts.',
    topics: [
      'back-of-envelope-estimation',
      'storage-and-bandwidth-estimation',
      'server-and-memory-sizing',
      'littles-law',
      'auto-scaling',
      'probabilistic-counters',
    ],
  },
  {
    id: 'data',
    title: 'Data & storage',
    blurb: 'Choosing stores, keys and indexes that match the access pattern.',
    topics: [
      'database-choice-sql-vs-nosql',
      'sharding-strategies',
      'secondary-indexes',
      'consistent-hashing',
      'materialized-views',
      'b-tree',
      'lsm-tree',
      'write-ahead-log',
      'zero-downtime-migrations',
    ],
  },
  {
    id: 'consistency',
    title: 'Consistency & coordination',
    blurb: 'What readers may see, and what it costs to make replicas agree.',
    topics: [
      'consistency-models',
      'cap-theorem',
      'pacelc-theorem',
      'quorum-math',
      'isolation-levels',
      'raft-consensus',
      'distributed-lock',
      'linearizability-vs-serializability',
      'multi-region-active-active',
      'vector-clocks',
      'crdts',
      'hybrid-logical-clocks',
      'flp-impossibility',
      'byzantine-fault-tolerance',
    ],
  },
  {
    id: 'caching',
    title: 'Caching & edge',
    blurb: 'Where to cache, how stale is acceptable, and what happens on a miss.',
    topics: [
      'caching-strategies',
      'cache-stampede',
      'hot-key-mitigation',
      'cdn-architecture',
      'lru-cache',
    ],
  },
  {
    id: 'messaging',
    title: 'Async & workflows',
    blurb: 'Queues, events and multi-step work that survives duplicates and crashes.',
    topics: [
      'event-driven-architecture',
      'message-broker-comparison',
      'idempotent-consumer',
      'outbox-pattern',
      'saga-pattern',
      'change-data-capture',
      'workflow-engines',
      'event-sourcing',
      'push-notifications',
    ],
  },
  {
    id: 'reliability',
    title: 'Reliability & failure',
    blurb: 'Keeping one slow or dead dependency from taking everything down.',
    topics: [
      'retry-patterns',
      'circuit-breaker',
      'backpressure',
      'bulkhead-isolation',
      'slos-and-error-budgets',
      'backups-and-dr',
      'chaos-engineering',
    ],
  },
  {
    id: 'traffic',
    title: 'Traffic & real time',
    blurb: 'Routing, limiting and holding connections open at scale.',
    topics: [
      'load-balancing',
      'rate-limiter-token-bucket',
      'api-gateway',
      'real-time-delivery-patterns',
      'websockets-at-scale',
      'service-discovery',
      'service-mesh',
    ],
  },
  {
    id: 'operations',
    title: 'Security & operations',
    blurb: 'Auth, secrets, safe releases, and knowing what production is doing.',
    topics: [
      'observability-golden-signals',
      'oauth-and-jwt',
      'deployment-strategies',
      'session-management',
      'distributed-tracing',
      'feature-flags',
      'secrets-management',
    ],
  },
  {
    id: 'lld',
    title: 'Low-level design',
    blurb: 'The data structures and concurrency underneath the boxes and arrows.',
    topics: [
      'thread-pool',
      'connection-pool',
      'concurrent-hash-map',
      'snowflake-ids',
      'ring-buffer',
      'skip-list',
      'trie',
      'merkle-tree',
    ],
  },
]

const areaById = new Map(AREAS.map((a) => [a.id, a]))
const areaByTopic = new Map(AREAS.flatMap((a) => a.topics.map((t) => [t, a.id] as const)))

export function getArea(id: AreaId): Area {
  return areaById.get(id)!
}

export function isAreaId(value: string | undefined): value is AreaId {
  return value !== undefined && areaById.has(value as AreaId)
}

/**
 * A rubric item is tagged with either an area id or a topic slug. A topic slug
 * also tells the report which lesson to recommend when the item is missed.
 */
export function resolveSkill(ref: string): { area: AreaId; topic?: string } | undefined {
  if (isAreaId(ref)) return { area: ref }
  const area = areaByTopic.get(ref)
  return area ? { area, topic: ref } : undefined
}
