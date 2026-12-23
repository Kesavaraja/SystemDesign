import type { BankQuestion } from '../questions.ts'

export const RELIABILITY: BankQuestion[] = [
  {
    id: 'rel-1',
    area: 'reliability',
    topic: 'retry-patterns',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'A dependency recovers from an outage and is knocked over again when every client retries at the same second. What was missing from the retries?',
    options: [
      'Exponential backoff with random jitter',
      'A higher maximum number of attempts',
      'A shorter timeout, so that attempts finish sooner',
      'A fixed one-second wait between attempts',
    ],
    answer: [0],
    tests: 'retrying without causing a retry storm',
    explain:
      'Backoff reduces the pressure and jitter spreads clients out so they stop arriving together. A fixed wait keeps them synchronised.',
  },
  {
    id: 'rel-2',
    area: 'reliability',
    topic: 'circuit-breaker',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt: 'What does a circuit breaker add that timeouts alone do not?',
    options: [
      'After repeated failures it stops calling for a while, so callers fail fast',
      'It makes a slow dependency answer more quickly',
      'It stores failed requests and guarantees they are processed eventually',
      'It detects the failure and sends the request to a healthy replica instead',
    ],
    answer: [0],
    tests: 'explaining what a circuit breaker is for',
    explain:
      'With only a timeout, each request still waits the full time and still adds load to something already struggling. An open breaker avoids both, then lets a few trial calls through to test recovery.',
  },
  {
    id: 'rel-3',
    area: 'reliability',
    topic: 'backpressure',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Producers send 1,200 jobs per second and consumers finish 1,000. The queue has no size limit. What happens, and what is the better design?',
    options: [
      'Delay grows until memory runs out; bound the queue and push back when full',
      'The queue levels off once the consumers warm up; leave it alone',
      'Jobs are dropped at random; switch to a replicated queue with stronger durability',
      'Producers slow down by themselves; add a second queue for overflow',
    ],
    answer: [0],
    tests: 'bounding queues and applying backpressure',
    explain:
      'The backlog grows by 200 every second. An unbounded queue hides overload and turns it into latency, then a crash. A bound makes the overload visible while there is still time to act.',
  },
  {
    id: 'rel-4',
    area: 'reliability',
    topic: 'bulkhead-isolation',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A slow recommendations service uses up all 200 request threads, so checkout goes down as well. Which change contains the damage?',
    options: [
      'Give recommendations its own small pool, so it cannot use the rest',
      'Increase the shared pool from 200 threads to 400',
      'Call recommendations first, so that slow requests fail before checkout starts',
      'Retry recommendations when it is slow',
    ],
    answer: [0],
    tests: 'isolating dependencies with bulkheads',
    explain:
      'A separate limit means only recommendations suffers when recommendations is slow. A bigger shared pool fills up too, just a little later.',
  },
  {
    id: 'rel-5',
    area: 'reliability',
    topic: 'slos-and-error-budgets',
    difficulty: 'Beginner',
    kind: 'numeric',
    prompt: 'Your availability target is 99.9% over a 30-day month. How much downtime does that allow?',
    unit: 'minutes',
    accept: [42, 45],
    tests: 'turning an availability target into an error budget',
    explain:
      '30 days is 43,200 minutes, and 0.1% of that is about 43. Each extra nine divides it by ten: 99.99% leaves about 4 minutes, less than most people take to respond to a page.',
  },
  {
    id: 'rel-6',
    area: 'reliability',
    topic: 'backups-and-dr',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A database has a synchronous replica in another zone. An engineer runs and commits a DELETE without a WHERE clause. What gets the data back?',
    options: [
      'A point-in-time restore from backups and the archived log',
      'Failing over to the synchronous replica',
      'Promoting the replica, then replaying recent writes to it',
      'Restarting the primary, so it rolls back the transaction',
    ],
    answer: [0],
    tests: 'knowing that replication is not a backup',
    explain:
      'Replication copies mistakes as faithfully as data, so the replica lost the rows too. Only a copy from before the mistake helps, and only if you have practised restoring it.',
  },
  {
    id: 'rel-7',
    area: 'reliability',
    topic: 'retry-patterns',
    difficulty: 'Expert',
    kind: 'numeric',
    prompt:
      'Service A calls B, B calls C, and C calls the database. Each of the three makes up to 3 attempts at its call. The database is down. How many times can one user request hit it?',
    unit: 'attempts',
    accept: [27, 27],
    tests: 'seeing how retries multiply across layers',
    explain:
      '3 × 3 × 3 = 27. Each service multiplies the attempts below it. Retry at one layer only, and cap retries at a small share of traffic with a retry budget.',
  },
  {
    id: 'rel-8',
    area: 'reliability',
    topic: 'retry-patterns',
    difficulty: 'Beginner',
    kind: 'multi',
    prompt: 'Which failed calls are worth retrying automatically?',
    options: [
      'A 503 Service Unavailable response',
      'A dropped connection on an idempotent request',
      'A 400 Bad Request response',
      'A 403 Forbidden response',
    ],
    answer: [0, 1],
    tests: 'telling temporary errors from permanent ones',
    explain:
      'The first two may work a moment later. A bad or forbidden request will fail the same way every time, so retrying only adds load.',
  },
  {
    id: 'rel-9',
    area: 'reliability',
    topic: 'circuit-breaker',
    difficulty: 'Beginner',
    kind: 'order',
    prompt: 'A dependency fails and later recovers. Put the circuit breaker’s behaviour in order.',
    options: [
      'Closed: calls go through and failures are counted',
      'Failures pass the threshold, and the breaker opens',
      'Open: calls fail at once, without being sent',
      'Half-open: a few trial calls are let through',
      'The trials succeed, and the breaker closes',
    ],
    tests: 'following a circuit breaker through its states',
    explain:
      'Closed means current flows, as in electricity, so it is the healthy state. If the trial calls fail, the breaker opens again and waits longer.',
  },
  {
    id: 'rel-10',
    area: 'reliability',
    topic: 'backpressure',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'An API is receiving twice the load it can serve. Which response keeps it useful to the most people?',
    options: [
      'Reject the excess early with a 503, and serve the rest quickly',
      'Accept every request, and let them all wait their turn in a queue',
      'Accept every request, and raise the timeouts so that none are cut off',
      'Restart the servers, so that the waiting requests are cleared out',
    ],
    answer: [0],
    tests: 'shedding load during an overload',
    explain:
      'If everything is accepted, every request becomes slow, clients give up, and the server finishes work nobody is waiting for. Rejecting some quickly lets the others succeed.',
  },
  {
    id: 'rel-11',
    area: 'reliability',
    topic: 'bulkhead-isolation',
    difficulty: 'Expert',
    kind: 'single',
    designs: [
      {
        title: 'Design A',
        points: ['One pool of 300 threads', 'Shared by calls to payments, search and reviews'],
      },
      {
        title: 'Design B',
        points: ['Three pools of 100 threads', 'One each for payments, search and reviews'],
      },
    ],
    prompt: 'Reviews starts taking 30 seconds per call. How do the designs behave, and what does B cost?',
    options: [
      'B keeps payments working, but its idle threads cannot be shared',
      'B keeps payments working, and it uses fewer threads at all times',
      'A keeps payments working, because its pool has room for all calls',
      'Both of them fail, because the total number of threads is the same',
    ],
    answer: [0],
    tests: 'weighing the cost of bulkheads',
    explain:
      'In A, slow review calls end up holding all 300 threads. In B they can hold only 100. The price is wasted capacity: search cannot borrow threads that reviews is not using.',
  },
  {
    id: 'rel-12',
    area: 'reliability',
    topic: 'slos-and-error-budgets',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A service has a 99.9% monthly target. In the first week, one bad release used 80% of the error budget. What does the error budget approach suggest?',
    options: [
      'Slow down risky releases and spend the time on reliability',
      'Lower the target to 99%, so that the budget is not exceeded',
      'Release faster, because 20% of the budget is still unspent',
      'Ignore it, because budgets only count at the end of the month',
    ],
    answer: [0],
    tests: 'using an error budget to make decisions',
    explain:
      'The budget turns "should we slow down?" into a number agreed in advance. With budget to spare you can take risks. With little left, protect users first.',
  },
  {
    id: 'rel-13',
    area: 'reliability',
    topic: 'backups-and-dr',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'The business says "we can lose at most 5 minutes of data, and must be back within an hour". Which is which?',
    options: [
      'RPO is 5 minutes, and RTO is 1 hour',
      'RTO is 5 minutes, and RPO is 1 hour',
      'SLO is 5 minutes, and SLA is 1 hour',
      'SLA is 5 minutes, and RPO is 1 hour',
    ],
    answer: [0],
    tests: 'telling RPO from RTO',
    explain:
      'The recovery point objective is how much data you may lose, and it sets how often you copy. The recovery time objective is how long you may be down, and it sets how you restore.',
  },
  {
    id: 'rel-14',
    area: 'reliability',
    topic: 'backups-and-dr',
    difficulty: 'Intermediate',
    kind: 'flaw',
    prompt: 'A team describes its backup plan. Which part should worry you most?',
    options: [
      'A full backup every night',
      'Transaction logs archived every 5 minutes',
      'Copies kept in the same cloud account as production',
      'A restore practised every quarter',
    ],
    answer: [2],
    tests: 'keeping backups out of reach of the same failure',
    explain:
      'One stolen credential or one bad script could delete production and every backup together. Keep a copy in a separate account, ideally one that cannot be changed.',
  },
  {
    id: 'rel-15',
    area: 'reliability',
    topic: 'chaos-engineering',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What should you have before stopping a production server on purpose?',
    options: [
      'An expected result, a small scope, and a way to stop',
      'A maintenance window, with the whole service offline',
      'A guarantee that no user could possibly notice anything',
      'A copy of the server, so that it can be put back later',
    ],
    answer: [0],
    tests: 'running a chaos experiment safely',
    explain:
      'It is an experiment: you predict that the system will cope, limit who could be affected, and stop if you are wrong. Without a prediction it is just breaking things.',
  },
  {
    id: 'rel-16',
    area: 'reliability',
    topic: 'chaos-engineering',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Your service copes well when a dependency is stopped. Which experiment is more likely to find a problem you have missed?',
    options: [
      'Make the dependency respond slowly',
      'Stop the same dependency a second time',
      'Stop the dependency at a quieter hour',
      'Make the dependency respond a bit faster',
    ],
    answer: [0],
    tests: 'testing slow dependencies as well as dead ones',
    explain:
      'A stopped dependency usually fails at once. A slow one holds threads and connections until they run out, which is how small problems spread. It shows whether your timeouts are really set.',
  },
]
