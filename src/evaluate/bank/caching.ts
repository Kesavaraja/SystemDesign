import type { BankQuestion } from '../questions.ts'

export const CACHING: BankQuestion[] = [
  {
    id: 'cac-1',
    area: 'caching',
    topic: 'caching-strategies',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'In the cache-aside pattern, what does the application do when a record is updated?',
    options: [
      'Writes to the database, then deletes the cached entry',
      'Writes to the cache, which saves to the database later',
      'Writes to the database and leaves the cache to notice',
      'Deletes the cached entry, then waits for the next read to write the database',
    ],
    answer: [0],
    tests: 'describing the cache-aside write path',
    explain:
      'The database stays the source of truth and the next read refills the cache. Writing to the cache and saving to the database later is write-behind, which risks losing data if the cache dies.',
  },
  {
    id: 'cac-2',
    area: 'caching',
    topic: 'cache-stampede',
    difficulty: 'Intermediate',
    kind: 'multi',
    prompt:
      'A very popular key expires and 10,000 requests hit the database at once. Which measures address this directly?',
    options: [
      'Let one request rebuild the value while the others wait or get the old one',
      'Refresh popular keys shortly before they expire',
      'Shorten the expiry time so that data is fresher',
      'Add more cache nodes to the cluster',
    ],
    answer: [0, 1],
    tests: 'preventing a cache stampede',
    explain:
      'The problem is many callers doing the same rebuild. Single-flight makes it one, and early refresh avoids the gap. A shorter expiry makes stampedes more frequent, and more nodes do not help one key.',
  },
  {
    id: 'cac-3',
    area: 'caching',
    topic: 'hot-key-mitigation',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'One cache node is at 100% CPU because a single celebrity profile gets most of the reads. The others are idle. What helps most?',
    options: [
      'Cache that key briefly on each app server',
      'Add more nodes to the consistent hashing ring',
      'Raise the memory limit on the busy node',
      'Switch the eviction policy from LRU to LFU',
    ],
    answer: [0],
    tests: 'handling a single hot key',
    explain:
      'One key lives on one node however many nodes there are, so scaling out does nothing. Serving it from many places, locally or as several copies, spreads the reads.',
  },
  {
    id: 'cac-4',
    area: 'caching',
    topic: 'cdn-architecture',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'You deploy new JavaScript but some users keep getting the old file from the CDN. What is the most reliable fix?',
    options: [
      'Put a content hash in the filename and cache it for a long time',
      'Ask users to clear their browser cache after each release',
      'Turn off CDN caching for all JavaScript files',
      'Purge the CDN automatically as the last step of every deploy',
    ],
    answer: [0],
    tests: 'versioning static assets for safe caching',
    explain:
      'A new filename is a new cache entry, so there is nothing to invalidate and old pages still find their old files. Keep the expiry of the HTML itself short. Purging does not reach browser caches.',
  },
  {
    id: 'cac-5',
    area: 'caching',
    topic: 'caching-strategies',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'With cache-aside, a reader misses and loads value A from the database. Before it stores A, a writer updates the row to B and deletes the cache entry. What happens next?',
    options: [
      'The reader stores A, and the cache stays stale until it expires or is deleted',
      'The cache rejects A, because the delete recorded a newer version of the row',
      'The reader notices that the entry was deleted, and loads B instead',
      'Nothing harmful, because deletes always win over writes',
    ],
    answer: [0],
    tests: 'finding the race in cache-aside invalidation',
    explain:
      'The delete landed before the stale store, so nothing cleans it up. An expiry limits the damage; version checks, leases or invalidating from the change log close the gap.',
  },
  {
    id: 'cac-6',
    area: 'caching',
    topic: 'lru-cache',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A nightly job reads every row once through an LRU cache. Next morning the hit rate has collapsed. Why?',
    options: [
      'The scan filled it with rows nobody needs again, evicting popular ones',
      'The cache was idle overnight, so LRU treated all of its entries as expired',
      'The job used up the cache’s network connections',
      'LRU counts how often keys are used, and the scan reset the counts',
    ],
    answer: [0],
    tests: 'knowing where LRU eviction breaks down',
    explain:
      'LRU only looks at recency, so a one-off scan looks important. Bypass the cache for scans, or use a policy that resists them, such as 2Q or W-TinyLFU.',
  },
  {
    id: 'cac-7',
    area: 'caching',
    topic: 'caching-strategies',
    difficulty: 'Beginner',
    kind: 'order',
    prompt: 'With cache-aside, a user asks for a record that is not in the cache. Put the steps in order.',
    options: [
      'The application looks in the cache and misses',
      'The application reads the record from the database',
      'The application stores the record in the cache with an expiry',
      'The next request finds the record in the cache',
    ],
    tests: 'following a cache miss from start to finish',
    explain:
      'The application does all the work; the cache never talks to the database. The expiry is the safety net for any invalidation that gets missed.',
  },
  {
    id: 'cac-8',
    area: 'caching',
    topic: 'caching-strategies',
    difficulty: 'Intermediate',
    kind: 'single',
    designs: [
      {
        title: 'Design A: write-through',
        points: ['Each write updates the cache and the database', 'The caller waits for both'],
      },
      {
        title: 'Design B: write-behind',
        points: ['Each write updates the cache', 'The database is updated in batches later'],
      },
    ],
    prompt:
      'A game records player positions 20 times per second. Losing the last few seconds after a crash is acceptable. Which design fits?',
    options: [
      'B, because it merges many writes, and losing a few is acceptable',
      'B, because writing in batches means that no data can ever be lost',
      'A, because waiting for both writes makes each of the updates faster',
      'A, because a cache can only be trusted if the database is written first',
    ],
    answer: [0],
    tests: 'choosing between write-through and write-behind',
    explain:
      'Only the latest position matters, so 20 updates become one database write. The risk is losing what has not been flushed. That would rule out write-behind for payments.',
  },
  {
    id: 'cac-9',
    area: 'caching',
    topic: 'cache-stampede',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A job loads 100,000 products into the cache at midnight with a 1-hour expiry. The database spikes at exactly 1:00. What is the simplest fix?',
    options: [
      'Add a random few minutes to each expiry time',
      'Set the expiry of every product to one minute',
      'Run the loading job at 1:00 and not at midnight',
      'Double the memory of the cache before midnight',
    ],
    answer: [0],
    tests: 'spreading out expiry times with jitter',
    explain:
      'Everything loaded together expires together. Random jitter spreads the reloads out. It does not help when one single key is very hot; that needs single-flight or early refresh.',
  },
  {
    id: 'cac-10',
    area: 'caching',
    topic: 'hot-key-mitigation',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A live video’s like counter gets 200,000 increments per second on one key, and its shard is overloaded. Which fix addresses writes?',
    options: [
      'Split it into many sub-counters, and add them up when reading',
      'Cache the counter on each app server for a second when reading',
      'Add read replicas to the shard, and send some of the traffic there',
      'Move the counter to its own shard, and leave the rest where they are',
    ],
    answer: [0],
    tests: 'splitting a write-hot key',
    explain:
      'Sub-counters land on different shards, so no single one takes all the writes. Local caches and replicas only help reads, and a dedicated shard still has one key taking every increment.',
  },
  {
    id: 'cac-11',
    area: 'caching',
    topic: 'cdn-architecture',
    difficulty: 'Expert',
    kind: 'flaw',
    prompt: 'A news site puts its pages behind a CDN. Which rule is dangerous?',
    options: [
      'Cache images for a year, with a hash in each filename',
      'Cache article pages for 60 seconds',
      'Cache the account page by URL, to make it load faster',
      'Serve the old page if the origin is down',
    ],
    answer: [2],
    tests: 'keeping private responses out of a shared cache',
    explain:
      'Every user has the same account URL, so the first person’s details would be served to everyone. Mark personal responses private or no-store.',
  },
  {
    id: 'cac-12',
    area: 'caching',
    topic: 'cdn-architecture',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A CDN uses the full URL as its cache key. Its hit rate drops from 95% to 20% after marketing adds tracking parameters such as ?utm_source=mail to links. Why?',
    options: [
      'Each distinct URL is cached separately, so copies multiply',
      'Query strings switch off caching for the rest of the domain',
      'Tracking parameters make each page too large to be cached',
      'The CDN counts requests with parameters as attack traffic',
    ],
    answer: [0],
    tests: 'designing CDN cache keys',
    explain:
      'Many CDNs include the query string by default, though not all: CloudFront leaves it out. Remove parameters that do not change the response, and keep the ones that do.',
  },
  {
    id: 'cac-13',
    area: 'caching',
    topic: 'lru-cache',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'Which two structures give an LRU cache constant-time get and put?',
    options: [
      'A hash map and a doubly linked list',
      'A hash map and a sorted array of times',
      'A binary heap and a singly linked list',
      'A balanced tree and a first-in-first-out queue',
    ],
    answer: [0],
    tests: 'building an LRU cache',
    explain:
      'The map finds an entry at once. The list keeps the order of use, and with links in both directions an entry can be moved to the front without searching.',
  },
  {
    id: 'cac-14',
    area: 'caching',
    topic: 'lru-cache',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'You guard an LRU cache with a read-write lock, so that many threads can call get at once. It gets corrupted under load. Why?',
    options: [
      'A get moves the entry to the front, so it is really a write',
      'A read-write lock allows two writers in when no one is reading',
      'A get copies the value, and copies made in parallel can overlap',
      'A read-write lock stops working above a certain number of threads',
    ],
    answer: [0],
    tests: 'seeing that LRU reads modify shared state',
    explain:
      'Two threads re-linking the list at the same moment break it. Use an ordinary lock, split the cache into segments, or record accesses and apply them later, as Caffeine does.',
  },
  {
    id: 'cac-15',
    area: 'caching',
    topic: 'caching-strategies',
    difficulty: 'Intermediate',
    kind: 'numeric',
    prompt:
      'A cache takes 50,000 reads per second and its hit rate falls from 98% to 90%. How many times more reads reach the database?',
    unit: 'times',
    accept: [4.9, 5.1],
    tests: 'seeing how hit rate drives database load',
    explain:
      'Misses go from 2% (1,000 per second) to 10% (5,000), which is five times the load. A hit rate that still sounds good can be an outage, so watch the miss rate.',
  },
]
