import type { BankQuestion } from '../questions.ts'

export const DATA: BankQuestion[] = [
  {
    id: 'dat-1',
    area: 'data',
    topic: 'database-choice-sql-vs-nosql',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'An app moves money between accounts, needs ad-hoc reports, and expects 500 writes per second. Which store is the sensible default?',
    options: [
      'A relational database such as Postgres',
      'A wide-column store such as Cassandra',
      'An in-memory store such as Redis',
      'A search engine such as Elasticsearch',
    ],
    answer: [0],
    tests: 'defaulting to a relational store when transactions matter',
    explain:
      'Multi-row transactions and flexible queries are what relational databases do best, and 500 writes per second is well within one node. Move away only when a measured limit forces it.',
  },
  {
    id: 'dat-2',
    area: 'data',
    topic: 'sharding-strategies',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'You shard a chat app’s messages. The main query is "the latest 50 messages in this conversation". What is the best shard key?',
    options: [
      'conversation_id, sorted by time inside the shard',
      'message timestamp, so new messages are together',
      'a random UUID per message, to spread the load',
      'sender_id, so each user’s messages are together',
    ],
    answer: [0],
    tests: 'picking a shard key from the main query',
    explain:
      'The key should let the main query hit one shard. Timestamps send every new write to the same shard, random keys make each read visit all shards, and sender_id scatters one conversation.',
  },
  {
    id: 'dat-3',
    area: 'data',
    topic: 'secondary-indexes',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What do you pay for adding a fifth index to a busy table?',
    options: [
      'Inserts, and updates to indexed columns, get slower, and storage grows',
      'Reads get slower, because the database has to scan every index',
      'Transactions stop being atomic, because each index commits separately',
      'Nothing noticeable, if the query planner uses it',
    ],
    answer: [0],
    tests: 'weighing read speed against write cost for indexes',
    explain:
      'An index is another sorted copy that has to be updated with the row. Reads that use it get faster, and writes pay for it.',
  },
  {
    id: 'dat-4',
    area: 'data',
    topic: 'lsm-tree',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A metrics system ingests 1 million small writes per second and mostly reads recent ranges. Why does an LSM-tree engine fit better than a B-tree?',
    options: [
      'It buffers writes in memory, then flushes them as sorted files',
      'It keeps all of the data in memory, so disk speed is not a limit',
      'It updates each row in place, so data is never rewritten later',
      'It finds any single key with exactly one disk read',
    ],
    answer: [0],
    tests: 'matching a storage engine to a write-heavy load',
    explain:
      'LSM-trees absorb writes in memory and flush sorted runs sequentially. The price is background compaction, which does rewrite data, and reads that may check several files.',
  },
  {
    id: 'dat-5',
    area: 'data',
    topic: 'consistent-hashing',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Keys are placed with hash(key) mod N across 10 nodes. You add an eleventh. Roughly how much data moves, compared with consistent hashing?',
    options: [
      'About 90% with mod N, about 9% with consistent hashing',
      'About 10% with mod N, about 50% with consistent hashing',
      'About 50% with mod N, about 50% with consistent hashing',
      'All of it in both cases, since every hash changes',
    ],
    answer: [0],
    tests: 'explaining why consistent hashing limits data movement',
    explain:
      'Changing N changes the result for nearly every key: only about 1 in 11 stays put. Consistent hashing moves only the slice the new node takes over, about 1/11.',
  },
  {
    id: 'dat-6',
    area: 'data',
    topic: 'zero-downtime-migrations',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'You need to rename a column on a live table while old and new versions of the app run side by side. Which order is safe?',
    options: [
      'Add the new column, write to both, backfill, switch reads, stop writing the old one, then drop it',
      'Rename the column, then deploy the new version straight away',
      'Deploy the new version, then rename the column once it is healthy',
      'Add the new column, backfill it, switch all reads and writes to it in one deploy, then drop the old one',
    ],
    answer: [0],
    tests: 'ordering an expand-and-contract migration',
    explain:
      'During a rolling deploy both versions run at once, so each step must work with the code before and after it. Expand, migrate, then contract. Stop writing the old column before dropping it, or every write fails. Any single-step rename breaks one version.',
  },
  {
    id: 'dat-7',
    area: 'data',
    topic: 'database-choice-sql-vs-nosql',
    difficulty: 'Intermediate',
    kind: 'single',
    designs: [
      {
        title: 'Design A',
        points: ['Postgres with a read replica', 'Sessions table indexed by session ID'],
      },
      {
        title: 'Design B',
        points: ['DynamoDB with session ID as the key', 'Old sessions cleaned up by the store'],
      },
    ],
    prompt:
      'You store login sessions: always read and written by ID, 300,000 operations per second, no joins, and they expire after a day. Which design fits better?',
    options: [
      'B, because pure key lookups at this rate are easy to partition',
      'B, because relational databases are unable to look up rows by key',
      'A, because sessions need multi-row transactions to be stored safely',
      'A, because one primary with a replica can absorb writes at any rate',
    ],
    answer: [0],
    tests: 'recognising a workload that suits a key-value store',
    explain:
      'One key, no joins and a very high rate is where key-value stores earn their place. In Design A the replica helps reads only, and every write still lands on one primary. The app must still check the expiry time itself, because DynamoDB can take days to delete an expired item.',
  },
  {
    id: 'dat-8',
    area: 'data',
    topic: 'sharding-strategies',
    difficulty: 'Expert',
    kind: 'flaw',
    prompt: 'A payments team shards its transactions table. Which decision will hurt them?',
    options: [
      'Work out the most common queries before choosing a key',
      'Create many more logical shards than physical servers',
      'Shard by country, since every transaction has one',
      'Move logical shards between servers as they grow',
    ],
    answer: [2],
    tests: 'spotting a shard key with too few values and heavy skew',
    explain:
      'There are only about 200 countries, and a few of them hold most of the traffic, so one shard runs hot and cannot be split further. A key such as account ID has many values and spreads evenly.',
  },
  {
    id: 'dat-9',
    area: 'data',
    topic: 'secondary-indexes',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Orders are sharded by customer ID. Support needs to find orders by email address. What does a global secondary index on email give you, and at what cost?',
    options: [
      'Lookups that go straight to the right shards, but the index may lag',
      'Lookups that go straight to the right shards, and writes cost no more',
      'Lookups that must ask every shard, but the index is always up to date',
      'Lookups that need no index, because emails are stored with the customer',
    ],
    answer: [0],
    tests: 'comparing global and local secondary indexes',
    explain:
      'A global index is partitioned by email, so a lookup is cheap. The entry usually lives on a different shard from the row, so it is often updated asynchronously. Databases such as Spanner update it in the same transaction, and writes pay instead. A local index has the opposite trade.',
  },
  {
    id: 'dat-10',
    area: 'data',
    topic: 'consistent-hashing',
    difficulty: 'Expert',
    kind: 'multi',
    prompt: 'A consistent hashing ring gives each server many virtual nodes. What does that improve?',
    options: [
      'Load is spread more evenly between the servers',
      'When a server dies, its keys go to many others',
      'A single very popular key is split across servers',
      'Adding a server no longer moves any existing keys',
    ],
    answer: [0, 1],
    tests: 'explaining what virtual nodes are for',
    explain:
      'With one point per server, the gaps are uneven and a dead server’s whole load lands on its neighbour. Many points average that out. One hot key still hashes to one place.',
  },
  {
    id: 'dat-11',
    area: 'data',
    topic: 'materialized-views',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What does a materialized view store that an ordinary view does not?',
    options: [
      'The result of the query',
      'The text of the query',
      'The execution plan of the query',
      'The permissions for the query',
    ],
    answer: [0],
    tests: 'explaining what a materialized view is',
    explain:
      'An ordinary view runs its query each time. A materialized view keeps the rows, so reading is fast and the data is as old as the last refresh.',
  },
  {
    id: 'dat-12',
    area: 'data',
    topic: 'materialized-views',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A dashboard sums 500 million orders by day and takes 40 seconds. Being a few minutes out of date is fine. What is the best first step?',
    options: [
      'Keep daily totals, updated every few minutes',
      'Add an index on the order date, and keep the sum',
      'Send the same query to a replica with more memory',
      'Cache each user’s page for the rest of the session',
    ],
    answer: [0],
    tests: 'precomputing an aggregate instead of re-reading rows',
    explain:
      'The totals are one small row per day, and each update only reads the newest orders. An index does not avoid adding up every row, and a replica runs the same slow query somewhere else.',
  },
  {
    id: 'dat-13',
    area: 'data',
    topic: 'b-tree',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'Why can a B-tree find one row among a billion with only a few disk reads?',
    options: [
      'Each node holds hundreds of keys, so the tree is very shallow',
      'Each node holds a single key, so comparisons are very cheap',
      'It hashes the key, so it knows the exact position on the disk',
      'It keeps all the rows in memory, so the disk is never read',
    ],
    answer: [0],
    tests: 'explaining why B-trees need few disk reads',
    explain:
      'With a few hundred keys per page, four or five levels cover a billion rows, and the top levels are nearly always in memory.',
  },
  {
    id: 'dat-14',
    area: 'data',
    topic: 'b-tree',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A table uses random UUIDs as its primary key in a B-tree. As it outgrows memory, inserts slow down sharply. Why?',
    options: [
      'Each insert lands on a random page, which must be read from disk',
      'Each insert has to compare the new UUID with every existing UUID',
      'Each insert rebuilds the tree, because UUIDs are never in order',
      'Each insert locks the whole table until its UUID is proved unique',
    ],
    answer: [0],
    tests: 'explaining why random keys hurt B-tree inserts',
    explain:
      'Increasing keys always go to the last page, which stays in memory. Random ones touch pages all over the tree, and page splits leave them about 70% full. Time-ordered IDs such as Snowflake or UUIDv7 avoid this.',
  },
  {
    id: 'dat-15',
    area: 'data',
    topic: 'lsm-tree',
    difficulty: 'Expert',
    kind: 'order',
    prompt: 'Put the life of one write in an LSM-tree engine in order.',
    options: [
      'It is appended to the write-ahead log',
      'It is added to the in-memory table',
      'It is flushed to a sorted file on disk',
      'It is merged into a larger file by compaction',
    ],
    tests: 'following the LSM-tree write path',
    explain:
      'The log makes the write survive a crash, and the client gets its answer once the write is also in memory. Flushing and compaction happen later, in the background.',
  },
  {
    id: 'dat-16',
    area: 'data',
    topic: 'write-ahead-log',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'Why does a database write a change to its log before it updates the table’s pages?',
    options: [
      'After a crash, it can replay the log to recover committed changes',
      'After a crash, it can use the log to find out which users were active',
      'Because the log is compressed, so it takes less space than the pages',
      'Because the log lets it skip ever writing the pages to the disk',
    ],
    answer: [0],
    tests: 'explaining what a write-ahead log guarantees',
    explain:
      'Appending to one file is quick, so a commit only waits for that. The pages can be written later. If the machine dies first, the log has everything needed to redo them.',
  },
  {
    id: 'dat-17',
    area: 'data',
    topic: 'write-ahead-log',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'To go faster, an engineer turns off waiting for fsync at commit. Throughput rises a lot. What did they give up?',
    options: [
      'A power cut can lose transactions that were reported as committed',
      'A power cut can now lose the tables, but never the recent commits',
      'Transactions can now see each other’s uncommitted changes to rows',
      'Replicas can no longer be created from the write-ahead log at all',
    ],
    answer: [0],
    tests: 'knowing what fsync protects',
    explain:
      'Until fsync returns, the log may exist only in memory. For a cache or a metrics store that can be a fair trade. For payments it is not. Group commit gets back much of the speed safely.',
  },
  {
    id: 'dat-18',
    area: 'data',
    topic: 'zero-downtime-migrations',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'You must fill a new column for 300 million existing rows on a busy database. Which approach is safest?',
    options: [
      'Update in small batches, pausing when replicas fall behind',
      'Update all of the rows in one transaction, so it can be undone',
      'Lock the table, update all of the rows, and then unlock it again',
      'Drop the replicas first, so that the update has less work to do',
    ],
    answer: [0],
    tests: 'backfilling a large table without an outage',
    explain:
      'Small batches hold locks briefly and can be stopped and resumed. One huge transaction holds locks for hours, bloats the table and floods replication.',
  },
]
