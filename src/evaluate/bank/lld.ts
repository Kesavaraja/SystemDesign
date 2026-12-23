import type { BankQuestion } from '../questions.ts'

export const LLD: BankQuestion[] = [
  {
    id: 'lld-1',
    area: 'lld',
    topic: 'thread-pool',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'Tasks are pure computation on a machine with 8 cores. Roughly how many threads should the pool have?',
    options: ['About 8', 'About 200', 'One per task', 'Exactly 1'],
    answer: [0],
    tests: 'sizing a thread pool for CPU-bound work',
    explain:
      'Only 8 can run at once, so more threads just add context switching. Work that waits on I/O is different: idle threads cost little, so larger pools make sense.',
  },
  {
    id: 'lld-2',
    area: 'lld',
    topic: 'connection-pool',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      '50 app servers each open a pool of 100 connections to one Postgres server, which is configured to accept them all. Queries get slower. What is the likely problem and fix?',
    options: [
      'Up to 5,000 connections compete; shrink the pools or share a pooler',
      'The pools are too small, so requests wait; raise each one to 500',
      'Reused connections hold stale plans; open a new one for each query',
      'Postgres has too few indexes; add one for each query',
    ],
    answer: [0],
    tests: 'sizing connection pools across a whole fleet',
    explain:
      'Pool size multiplies by the number of servers. Each Postgres connection is a process, and a database can only run a few per core at once, so a short queue in front is faster than contention inside.',
  },
  {
    id: 'lld-3',
    area: 'lld',
    topic: 'snowflake-ids',
    difficulty: 'Intermediate',
    kind: 'multi',
    prompt: 'What do Snowflake-style IDs give you over random UUIDs (v4)?',
    options: [
      'They sort roughly by creation time',
      'They fit in 64 bits',
      'They need no configuration on each machine',
      'They cannot be guessed',
    ],
    answer: [0, 1],
    tests: 'comparing ID generation schemes',
    explain:
      'A timestamp, a machine ID and a sequence number pack into 64 bits, which keeps index inserts together. In return each machine needs a unique ID and a sane clock, and the IDs are guessable.',
  },
  {
    id: 'lld-4',
    area: 'lld',
    topic: 'concurrent-hash-map',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Two threads run: if (!map.containsKey(k)) map.put(k, v). The map itself is thread-safe. Is this code correct?',
    options: [
      'No, both can pass the check before either one puts',
      'Yes, a thread-safe map makes the whole sequence safe',
      'No, containsKey can corrupt the map while a put is running',
      'Yes, as long as both threads use the same key',
    ],
    answer: [0],
    tests: 'spotting check-then-act races',
    explain:
      'Each call is safe on its own, but the pair is not atomic. Use putIfAbsent, which is. The same mistake appears at every scale, from maps to "check stock, then reserve it" in a database.',
  },
  {
    id: 'lld-5',
    area: 'lld',
    topic: 'trie',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'Which data structure naturally answers "all words starting with sys"?',
    options: ['A trie', 'A hash map', 'A Bloom filter', 'A ring buffer'],
    answer: [0],
    tests: 'choosing a structure for prefix lookups',
    explain:
      'Walk three letters down and everything below matches. A hash map scatters similar keys, so it can only find exact words.',
  },
  {
    id: 'lld-6',
    area: 'lld',
    topic: 'merkle-tree',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Two replicas hold a billion keys each and differ in about ten. How do Merkle trees find the differences cheaply?',
    options: [
      'They compare hashes from the root, following only branches that differ',
      'They sort both key lists and send the shorter one to be merged with the other',
      'They keep a log of every write and compare the logs',
      'They hash each key and send all of the hashes across',
    ],
    answer: [0],
    tests: 'comparing large datasets with hash trees',
    explain:
      'Equal hashes prove a whole subtree matches, so it can be skipped. Ten differences cost roughly ten walks from root to leaf, not a billion comparisons.',
  },
  {
    id: 'lld-7',
    area: 'lld',
    topic: 'thread-pool',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Each task in a pool of 10 threads submits a smaller task to the same pool and waits for it. Under load, everything stops. Why?',
    options: [
      'All 10 threads wait for tasks that have no thread to run on',
      'All 10 threads finish at once, and the pool shuts itself down',
      'The queue is sorted by size, so that small tasks always run last',
      'The queue is empty, so the threads have been put to sleep for good',
    ],
    answer: [0],
    tests: 'recognising thread pool self-deadlock',
    explain:
      'Ten outer tasks take every thread, then wait for inner tasks stuck in the queue. Use a separate pool for the inner work, or do not block while waiting.',
  },
  {
    id: 'lld-8',
    area: 'lld',
    topic: 'connection-pool',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What does a connection pool save on each request?',
    options: [
      'The network and login handshakes of a new connection',
      'The time that the database needs to run the query itself',
      'The memory that is needed to hold the rows of the result',
      'The work of checking whether the query has a syntax error',
    ],
    answer: [0],
    tests: 'explaining why connections are pooled',
    explain:
      'Opening a connection takes several round trips for TCP, TLS and login, plus a new process or thread on some databases. That can take longer than the query.',
  },
  {
    id: 'lld-9',
    area: 'lld',
    topic: 'connection-pool',
    difficulty: 'Intermediate',
    kind: 'flaw',
    prompt: 'A request handler uses a pool of 20 database connections. Which step can exhaust the pool?',
    options: [
      'Take a connection and start a transaction',
      'Read the order',
      'Call the payment provider, which takes about 2 seconds',
      'Update the order, commit, and return the connection',
    ],
    answer: [2],
    tests: 'avoiding slow calls while holding a connection',
    explain:
      'Each request holds a connection for 2 seconds while the database does nothing, so 20 connections allow only 10 requests per second. Commit and return the connection first, make the call, then take a connection again for the update.',
  },
  {
    id: 'lld-10',
    area: 'lld',
    topic: 'concurrent-hash-map',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt: 'Why does a hash map with 16 lock stripes perform better than one with a single lock?',
    options: [
      'Threads working on different stripes do not block each other',
      'Threads can read and write the same key at exactly the same time',
      'The map uses less memory, because each of the stripes is smaller',
      'The map never needs to be resized, because each stripe is fixed',
    ],
    answer: [0],
    tests: 'explaining lock striping',
    explain:
      'Each lock covers only part of the map, so collisions between threads become rarer. If every thread wants the same key, they still queue behind the same lock.',
  },
  {
    id: 'lld-11',
    area: 'lld',
    topic: 'snowflake-ids',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A Snowflake ID generator’s clock is moved back by 2 seconds. What is the danger, and what should the generator do?',
    options: [
      'It could repeat IDs; it should wait or refuse until time catches up',
      'It could run out of IDs; it should borrow some from another machine',
      'Its IDs could overflow 64 bits; it should reset the sequence to zero',
      'Its IDs would sort in reverse; it should swap the time and machine bits',
    ],
    answer: [0],
    tests: 'handling clock changes in ID generation',
    explain:
      'The same millisecond, machine and sequence would give an ID that already exists. Remember the last timestamp used, and never go below it.',
  },
  {
    id: 'lld-12',
    area: 'lld',
    topic: 'ring-buffer',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What happens when a writer reaches the end of a ring buffer’s array?',
    options: [
      'It continues at the start, reusing the oldest of the slots',
      'It allocates a larger array, and copies all the items across',
      'It moves every item one place to the left, to make some room',
      'It links a second array to the end, and continues writing there',
    ],
    answer: [0],
    tests: 'explaining how a ring buffer reuses memory',
    explain:
      'The memory is fixed, so adding and removing take constant time with no allocation. You do have to decide what happens when it is full: block, reject, or overwrite the oldest item.',
  },
  {
    id: 'lld-13',
    area: 'lld',
    topic: 'ring-buffer',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A ring buffer has one producer and one consumer, on different cores, and uses no locks. Moving the head and tail counters onto separate cache lines makes it several times faster. Why?',
    options: [
      'Writing one counter no longer evicts the other counter as well',
      'Each core can now write to both counters without any atomics',
      'The counters now fit in registers, so memory is never accessed',
      'The buffer now holds twice as many items before it wraps round',
    ],
    answer: [0],
    tests: 'recognising false sharing',
    explain:
      'This is false sharing. Each core writes only its own counter, but caches move whole lines, typically 64 bytes. With both on one line, every write to one also takes away the other. The cores still read each other’s counter, but they no longer lose their own.',
  },
  {
    id: 'lld-14',
    area: 'lld',
    topic: 'skip-list',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'How does a skip list find an item faster than an ordinary sorted linked list?',
    options: [
      'Higher levels skip many items, so it moves in big steps first',
      'Each node stores its position, so it can jump to the exact place',
      'The items are hashed, so it only looks through one short bucket',
      'It searches from both of the ends, and then meets in the middle',
    ],
    answer: [0],
    tests: 'explaining how a skip list searches',
    explain:
      'You move along the top lane until the next step would go too far, then drop down one. Each level halves what is left on average, which gives about log N steps.',
  },
  {
    id: 'lld-15',
    area: 'lld',
    topic: 'skip-list',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A leaderboard needs quick score updates and "players ranked 100 to 120". Redis sorted sets use a skip list with a hash map. Why both?',
    options: [
      'The list keeps score order, and the map finds a player’s score at once',
      'The list stores the newest scores, and the map stores all the older ones',
      'The map keeps the scores in order, and the list is used only as a backup',
      'The map handles the reads, and the list is used only for the updates',
    ],
    answer: [0],
    tests: 'combining structures for ordered and direct access',
    explain:
      'Finding a rank or a range needs order. Finding one player’s current score needs a direct lookup. Neither structure does both well on its own. To jump straight to rank 100, Redis also stores how many items each link in the list skips.',
  },
  {
    id: 'lld-16',
    area: 'lld',
    topic: 'trie',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Autocomplete walks a trie to the prefix, then visits every word below it to find the 10 most popular. Short prefixes are slow. What helps most?',
    options: [
      'Store the top 10 words at each node in advance',
      'Store the words in reverse, so that walks are short',
      'Replace the trie with a hash map of complete words',
      'Limit words to 10 letters, so the trie is less deep',
    ],
    answer: [0],
    tests: 'precomputing results in an autocomplete trie',
    explain:
      'One letter can have millions of words under it. With the answers kept at each node, the cost is just the length of the prefix. You pay with memory and slower updates, which can run in batches.',
  },
  {
    id: 'lld-17',
    area: 'lld',
    topic: 'merkle-tree',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt: 'Two copies of a dataset have the same Merkle root. What can you conclude?',
    options: [
      'The data is the same, with overwhelming probability',
      'The data is the same size, but it may have been reordered',
      'The first and last blocks match, but others may be different',
      'The data was written at the same time by the same machine',
    ],
    answer: [0],
    tests: 'knowing what a Merkle root proves',
    explain:
      'The root depends on every block and its position. Changing one byte changes each hash above it. In a well-built tree, two different datasets with the same root would need a hash collision. Store the number of items too: trees that copy the last hash to fill an odd level can give [a, b, c] and [a, b, c, c] the same root.',
  },
]
