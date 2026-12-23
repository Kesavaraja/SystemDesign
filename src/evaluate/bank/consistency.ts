import type { BankQuestion } from '../questions.ts'

export const CONSISTENCY: BankQuestion[] = [
  {
    id: 'con-1',
    area: 'consistency',
    topic: 'cap-theorem',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What does the CAP theorem force you to choose, and when?',
    options: [
      'During a network partition, between consistency and availability',
      'At design time, any two of consistency, availability and partition tolerance',
      'Under heavy load, between latency and throughput',
      'During a deploy, between availability and durability',
    ],
    answer: [0],
    tests: 'stating what CAP actually says',
    explain:
      '"Pick two of three" is the popular misreading. Partitions happen whether you choose them or not, so the choice is what to do during one: refuse some requests, or answer with possibly stale data.',
  },
  {
    id: 'con-2',
    area: 'consistency',
    topic: 'quorum-math',
    difficulty: 'Intermediate',
    kind: 'multi',
    prompt:
      'You keep 5 replicas. Which settings guarantee that a read overlaps the latest acknowledged write?',
    options: ['W = 3, R = 3', 'W = 4, R = 2', 'W = 2, R = 3', 'W = 1, R = 4'],
    answer: [0, 1],
    tests: 'applying the R + W > N rule',
    explain:
      'The rule is R + W > N. 3 + 3 and 4 + 2 both exceed 5. The other two add up to exactly 5, so a read can land entirely on replicas that missed the write.',
  },
  {
    id: 'con-3',
    area: 'consistency',
    topic: 'consistency-models',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'A user edits their profile, reloads, and sees the old version because the read went to a lagging replica. Which is the weakest guarantee that fixes this?',
    options: [
      'Read-your-writes consistency',
      'Eventual consistency with faster replicas',
      'Linearizability for every read',
      'Strict serializability',
    ],
    answer: [0],
    tests: 'choosing the weakest consistency model that is good enough',
    explain:
      'The user only needs to see their own change, for example by reading from the primary for a few seconds after a write. Linearizability also fixes it, at a much higher cost for everyone.',
  },
  {
    id: 'con-4',
    area: 'consistency',
    topic: 'isolation-levels',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Two doctors are on call and at least one must stay. Each transaction checks "are two on call?", sees yes, and signs its own doctor off. Under snapshot isolation both commit. What is this anomaly?',
    options: ['Write skew', 'Dirty read', 'Lost update', 'Non-repeatable read'],
    answer: [0],
    tests: 'recognising write skew under snapshot isolation',
    explain:
      'Both read the same snapshot and wrote different rows, so no write conflict was detected, yet together they broke the rule. Use serializable isolation, or lock the rows you read.',
  },
  {
    id: 'con-5',
    area: 'consistency',
    topic: 'distributed-lock',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A worker takes a lock with a 10 s expiry, pauses for 15 s in garbage collection, then wakes and writes to storage. Another worker now holds the lock. What prevents corruption?',
    options: [
      'An increasing token per lock grant, which the storage checks',
      'A longer lock expiry, for example 60 seconds instead of 10',
      'Asking the lock service just before writing if the lock is held',
      'Running the lock service on an odd number of nodes',
    ],
    answer: [0],
    tests: 'using fencing tokens to make locks safe',
    explain:
      'The worker cannot know it was paused, and a check followed by a write still leaves a gap. No expiry is long enough for every pause. Only the storage can reject the late write, by refusing any token older than the newest it has seen.',
  },
  {
    id: 'con-6',
    area: 'consistency',
    topic: 'raft-consensus',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt: 'A Raft cluster has 5 nodes. How many can fail while it still accepts writes, and why?',
    options: [
      '2, because a majority of 3 must acknowledge each entry',
      '4, because the leader alone can accept writes',
      '1, because the leader and all but one follower must acknowledge each entry',
      '3, because any 2 nodes can form a quorum',
    ],
    answer: [0],
    tests: 'working out fault tolerance from majority quorums',
    explain:
      'Raft commits a new entry once a majority has stored it. With 5 nodes that is 3, so 2 may fail. It is also why a sixth node adds cost but no extra tolerance.',
  },
  {
    id: 'con-7',
    area: 'consistency',
    topic: 'cap-theorem',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'During a network split, a shopping cart service keeps accepting changes on both sides and merges them later. A bank ledger refuses writes on the smaller side. How do they differ?',
    options: [
      'The cart chose availability, and the ledger chose consistency',
      'The cart chose consistency, and the ledger chose availability',
      'Both chose availability, but the ledger is slower to answer',
      'Both chose consistency, but the cart is slower to catch up',
    ],
    answer: [0],
    tests: 'deciding between availability and consistency per feature',
    explain:
      'Losing a sale because a cart is unavailable costs more than merging two carts. For money, a wrong balance costs more than an error message. One product often needs both choices.',
  },
  {
    id: 'con-8',
    area: 'consistency',
    topic: 'consistency-models',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'In a comment thread, some users see a reply before the comment it answers. Which guarantee rules this out at the lowest cost?',
    options: [
      'Causal consistency',
      'Eventual consistency',
      'Linearizability for all reads',
      'Read-your-writes consistency',
    ],
    answer: [0],
    tests: 'recognising when causal consistency is enough',
    explain:
      'The reply depends on the comment, and causal consistency shows causes before effects. Read-your-writes only covers your own posts, and linearizability orders unrelated events too.',
  },
  {
    id: 'con-9',
    area: 'consistency',
    topic: 'pacelc-theorem',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt: 'What does PACELC add to CAP?',
    options: [
      'With no partition, you still trade latency for consistency',
      'With no partition, you can have every guarantee at no cost',
      'With a partition, you can keep both by adding more replicas',
      'With a partition, you must also give up some of the durability',
    ],
    answer: [0],
    tests: 'explaining the everyday trade-off PACELC describes',
    explain:
      'Partitions are rare, but every strongly consistent write waits for other replicas every time. That "else" half is the cost you pay all day.',
  },
  {
    id: 'con-10',
    area: 'consistency',
    topic: 'pacelc-theorem',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A database has replicas in Virginia, Ireland and Singapore, and each write waits for a majority. Users complain that writes are slow, although nothing is broken. What is the honest explanation?',
    options: [
      'Each write waits for a round trip to another continent',
      'Each write waits for all three regions to confirm it',
      'Majority writes only work well with an even number of copies',
      'The replicas are partitioned, and are retrying in the background',
    ],
    answer: [0],
    tests: 'attributing write latency to cross-region agreement',
    explain:
      'A majority of 3 is 2, so the nearest other region must answer, which takes roughly 70 ms or more. Better hardware will not help. Move the replicas closer together or accept weaker consistency.',
  },
  {
    id: 'con-11',
    area: 'consistency',
    topic: 'quorum-math',
    difficulty: 'Beginner',
    kind: 'numeric',
    prompt:
      'You keep 3 replicas and every write waits for 2 of them. How many replicas must a read contact to be sure of overlapping the latest write?',
    unit: 'replicas',
    accept: [2, 2],
    tests: 'working out a read quorum',
    explain:
      'R + W must be more than N: R + 2 > 3, so R = 2. Reads and writes then each survive one replica being down.',
  },
  {
    id: 'con-12',
    area: 'consistency',
    topic: 'isolation-levels',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Two requests read a counter of 10 at the same time, each adds 1 in the application, and each writes back 11. What is the simplest correct fix?',
    options: [
      'Do the addition in the database, with SET n = n + 1',
      'Run both of the requests under read committed isolation',
      'Read the counter from a replica, to reduce the contention',
      'Wait a few milliseconds, and then write the 11 again',
    ],
    answer: [0],
    tests: 'preventing lost updates',
    explain:
      'This is a lost update. An atomic update locks the row while it reads and writes, so the second one sees 11. Read committed, the default in many databases, allows the problem. Writing only if the value is still 10, and otherwise trying again, also works but takes more code.',
  },
  {
    id: 'con-13',
    area: 'consistency',
    topic: 'raft-consensus',
    difficulty: 'Expert',
    kind: 'order',
    prompt: 'A Raft leader has just crashed. Put what happens next in order.',
    options: [
      'A follower hears no heartbeat before its timeout ends',
      'It raises its term and becomes a candidate',
      'It asks the other nodes for their votes',
      'A majority votes for it, and it becomes leader',
      'It sends heartbeats and accepts new writes',
    ],
    tests: 'following a Raft leader election',
    explain:
      'Timeouts are random, so one follower usually starts first and wins. The cluster takes no writes in between, which is why failover is a short pause and not free.',
  },
  {
    id: 'con-14',
    area: 'consistency',
    topic: 'distributed-lock',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Two workers might process the same invoice, so a team plans a Redis lock around the job. What should they consider first?',
    options: [
      'Making the job safe to run twice, so that no lock is needed',
      'Making the lock never expire, so that no worker can lose it',
      'Making the workers sync their clocks before taking the lock',
      'Making the lock name random, so that workers do not collide',
    ],
    answer: [0],
    tests: 'avoiding a distributed lock where idempotency will do',
    explain:
      'A unique constraint on the invoice ID gives a guarantee that a lock with an expiry cannot. A lock is then only an optimisation. One that never expires stays held for ever if a worker dies.',
  },
  {
    id: 'con-15',
    area: 'consistency',
    topic: 'linearizability-vs-serializability',
    difficulty: 'Expert',
    kind: 'single',
    prompt: 'What is the difference between linearizability and serializability?',
    options: [
      'The first is about single operations in real time, the second about whole transactions',
      'The first is about whole transactions, the second about single operations in real time',
      'They mean the same thing, but one is used for databases and the other for caches',
      'The first allows stale reads for a short time, and the second does not allow any',
    ],
    answer: [0],
    tests: 'telling linearizability from serializability',
    explain:
      'Linearizable: once a write finishes, every later read sees it. Serializable: transactions behave as if run one at a time, in some order, which need not match real time. Having both is strict serializability.',
  },
  {
    id: 'con-16',
    area: 'consistency',
    topic: 'linearizability-vs-serializability',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Nodes elect a leader with one atomic operation on a shared register: "write my name only if it is empty". Which property must the register have, so that everyone who asks after the election sees the same winner?',
    options: [
      'Linearizability, so that later operations all see the winner',
      'Eventual consistency, so that all the nodes agree in the end',
      'Snapshot isolation, so that each node reads a fixed snapshot',
      'Read-your-writes, so that each node can see its own attempt',
    ],
    answer: [0],
    tests: 'knowing when you need linearizable operations',
    explain:
      'With stale reads, a node can still see "empty", or an old leader, after someone else has won. etcd offers this directly. In ZooKeeper, writes are linearizable, but ordinary reads can be stale.',
  },
  {
    id: 'con-17',
    area: 'consistency',
    topic: 'multi-region-active-active',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'You want writes in both Europe and the US with low latency. Which design avoids most write conflicts?',
    options: [
      'Give each user a home region, and send their writes there',
      'Let both regions accept any write, and keep the latest one',
      'Let both regions accept any write, and compare them nightly',
      'Send every write to both regions, and return the faster reply',
    ],
    answer: [0],
    tests: 'avoiding conflicts by giving each record a home region',
    explain:
      'If a record is only ever written in one place, there is nothing to resolve. Keeping the latest write silently drops the other one, and clocks decide which.',
  },
  {
    id: 'con-18',
    area: 'consistency',
    topic: 'multi-region-active-active',
    difficulty: 'Expert',
    kind: 'flaw',
    prompt: 'A team is making its app active-active in two regions. Which step can break a rule that the app must always keep?',
    options: [
      'Generate IDs that are unique without asking the other region',
      'Replicate changes between the regions asynchronously',
      'Check that a username is free in the local region, then create it',
      'Send users to the nearest healthy region with DNS',
    ],
    answer: [2],
    tests: 'spotting global uniqueness checks that cannot be local',
    explain:
      'Two people can claim the same name in different regions within the replication delay, and both checks pass. Global uniqueness needs one owner for each name, or agreement between regions.',
  },
  {
    id: 'con-19',
    area: 'consistency',
    topic: 'vector-clocks',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Two versions of a record carry the vector clocks {A: 2, B: 1} and {A: 1, B: 2}. What does that tell you?',
    options: [
      'They were written concurrently, so there is a conflict to resolve',
      'The first is newer, because node A comes before node B in the clock',
      'The second is newer, because node B wrote after node A had finished',
      'They are the same version, because both of the clocks add up to 3',
    ],
    answer: [0],
    tests: 'comparing vector clocks',
    explain:
      'One version is newer only if every counter is at least as large. Here each is ahead in one place, so neither writer had seen the other’s change.',
  },
  {
    id: 'con-20',
    area: 'consistency',
    topic: 'vector-clocks',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Two servers accept updates to the same record, and the system keeps the one with the later wall-clock time. What can go wrong?',
    options: [
      'If one clock runs fast, its older update can replace a newer one',
      'If both clocks agree exactly, then neither update can be stored',
      'If one clock runs slow, the record is locked until it catches up',
      'If both updates are identical, the record will be stored twice',
    ],
    answer: [0],
    tests: 'knowing why wall clocks cannot order updates',
    explain:
      'Clocks on different machines drift, often by milliseconds and sometimes by far more. Last-write-wins then discards an update without telling anyone.',
  },
  {
    id: 'con-21',
    area: 'consistency',
    topic: 'crdts',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Three regions each count likes locally and sync with each other. Which design converges on the right total?',
    options: [
      'Each region keeps its own count, and the total is their sum',
      'Each region keeps the total, and the most recent value wins',
      'Each region keeps the total, and the largest of the values wins',
      'Each region keeps the total, and the average of them is stored',
    ],
    answer: [0],
    tests: 'using a grow-only counter across regions',
    explain:
      'That is a G-Counter. Merging takes the larger value for each region’s own slot, so repeated or reordered syncs do no harm. Taking the latest or largest total loses likes made elsewhere.',
  },
  {
    id: 'con-22',
    area: 'consistency',
    topic: 'crdts',
    difficulty: 'Expert',
    kind: 'multi',
    prompt: 'Which properties must the merge function of a state-based CRDT have?',
    options: [
      'Merging in any order gives the same result',
      'Merging the same state twice changes nothing',
      'Merging needs a majority of replicas to be online',
      'Merging always keeps the most recent of the writes',
    ],
    answer: [0, 1],
    tests: 'stating the properties that make CRDTs converge',
    explain:
      'It must be commutative, associative and idempotent. Networks delay, reorder and repeat messages, and these properties make that harmless. No coordination is needed, which is the point.',
  },
  {
    id: 'con-23',
    area: 'consistency',
    topic: 'hybrid-logical-clocks',
    difficulty: 'Expert',
    kind: 'single',
    prompt: 'What does a hybrid logical clock add to an ordinary timestamp?',
    options: [
      'A rule never to fall behind a time it has seen, plus a counter for ties',
      'A counter for every node, so that all concurrent writes can be detected',
      'A GPS reading, so that every machine always shows exactly the same time',
      'A signature, so that no machine can pretend to be on a different time',
    ],
    answer: [0],
    tests: 'explaining what a hybrid logical clock guarantees',
    explain:
      'So an effect never gets an earlier timestamp than its cause, even when a message arrives from a machine whose clock is ahead. The value stays close to wall-clock time. Unlike a vector clock, it has a fixed size and cannot detect every concurrent write.',
  },
  {
    id: 'con-24',
    area: 'consistency',
    topic: 'hybrid-logical-clocks',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A database with hundreds of nodes needs timestamps that respect causality and can be used to read "the data as of 10:30". Why not use vector clocks?',
    options: [
      'They grow with the number of nodes, and do not map to a time of day',
      'They need atomic clocks in each data centre, which are too expensive',
      'They cannot tell whether one event happened before another one did',
      'They only work if every message is delivered exactly once, in order',
    ],
    answer: [0],
    tests: 'choosing between vector and hybrid logical clocks',
    explain:
      'Hundreds of counters on each record is a lot, and none of them says 10:30. A hybrid logical clock is one small value close to real time. The price is that it cannot prove two writes were concurrent.',
  },
  {
    id: 'con-25',
    area: 'consistency',
    topic: 'flp-impossibility',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt: 'Why do consensus systems such as Raft and Paxos rely on timeouts?',
    options: [
      'A crashed node cannot be told apart from a slow one',
      'A node must rest between elections to avoid overload',
      'A timeout guarantees that messages arrive in order',
      'A timeout proves that the other node has crashed',
    ],
    answer: [0],
    tests: 'explaining why consensus relies on timeouts',
    explain:
      'With no limit on delays, waiting longer never settles the question. A timeout is a guess that lets the system move on. A wrong guess may cost an extra election, but must never cost correctness. Some protocols use randomness instead.',
  },
  {
    id: 'con-26',
    area: 'consistency',
    topic: 'flp-impossibility',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'The FLP result says no deterministic algorithm can guarantee consensus in an asynchronous network if even one node may crash. Yet Raft works. What does Raft give up?',
    options: [
      'Guaranteed progress: it may stall while the network misbehaves',
      'Guaranteed safety: it may elect two leaders in the same term',
      'Guaranteed durability: it may forget entries it has committed',
      'Guaranteed order: it may apply entries differently on each node',
    ],
    answer: [0],
    tests: 'separating safety from liveness in consensus',
    explain:
      'FLP says you cannot always have both safety and progress. Raft is always safe, and makes progress when messages arrive in reasonable time, which is nearly always.',
  },
  {
    id: 'con-27',
    area: 'consistency',
    topic: 'byzantine-fault-tolerance',
    difficulty: 'Expert',
    kind: 'numeric',
    prompt:
      'You want to tolerate 2 nodes that may lie or send different answers to different peers. How many nodes does classical Byzantine agreement need?',
    unit: 'nodes',
    accept: [7, 7],
    tests: 'calculating nodes needed for Byzantine faults',
    explain:
      'It needs 3f + 1 nodes: 3 × 2 + 1 = 7. Tolerating 2 crashes takes only 2f + 1 = 5. The extra nodes are there to outvote the liars.',
  },
  {
    id: 'con-28',
    area: 'consistency',
    topic: 'byzantine-fault-tolerance',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'You run a configuration store on five of your own servers, in your own data centres. Should it use Byzantine fault tolerant consensus?',
    options: [
      'No; you control the nodes, so tolerating crashes is enough',
      'No; Byzantine protocols only work with more than 100 nodes',
      'Yes; Raft stops working as soon as one of the servers fails',
      'Yes; Raft loses committed data whenever a server is restarted',
    ],
    answer: [0],
    tests: 'judging when Byzantine tolerance is worth its cost',
    explain:
      'Byzantine tolerance is for participants who do not trust each other, such as a public blockchain. It costs more nodes and many more messages. Inside one organisation, use Raft with authentication and checksums.',
  },
]
