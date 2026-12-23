import type { BankQuestion } from '../questions.ts'

export const DECOMPOSITION: BankQuestion[] = [
  {
    id: 'dec-1',
    area: 'decomposition',
    topic: 'fan-out-write-vs-read',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'You are asked to design a social feed. Which question should you ask first, because its answer changes the architecture most?',
    options: [
      'How many followers can an account have, and how often do people read versus post?',
      'Which languages do the teams know, and should each service be free to choose its own?',
      'Which cloud provider is in use, and does it offer a managed Kubernetes service?',
      'Will posts support rich text, and which formatting options should the editor offer?',
    ],
    answer: [0],
    tests: 'asking the scoping question that decides the architecture',
    explain:
      'Follower skew and the read/write ratio decide between fan-out on write, fan-out on read and a hybrid. The other answers change the implementation, not the shape of the system.',
  },
  {
    id: 'dec-2',
    area: 'decomposition',
    topic: 'sync-vs-async-communication',
    difficulty: 'Beginner',
    kind: 'multi',
    prompt:
      'A user places an order. Which steps can move out of the request and run asynchronously without changing what the user is told?',
    options: [
      'Sending the confirmation email',
      'Updating the recommendation model',
      'Reserving the last item in stock',
      'Validating the delivery address',
    ],
    answer: [0, 1],
    tests: 'separating work the user must wait for from work they need not',
    explain:
      'The response says "your order is placed", so anything that could make that false (stock, a valid address) must finish first. Email and model updates only have to happen eventually.',
  },
  {
    id: 'dec-3',
    area: 'decomposition',
    topic: 'fan-out-write-vs-read',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A feed service writes each new post into every follower’s timeline. It works well until an account with 80M followers joins. What is the usual fix?',
    options: [
      'Keep pushing for normal accounts, and merge celebrity posts in at read time',
      'Switch every account to building its feed at read time, so posting is always one write',
      'Give the fan-out workers a much larger queue, and add more workers',
      'Cap the number of followers an account can have',
    ],
    answer: [0],
    tests: 'choosing a hybrid fan-out for skewed follower counts',
    explain:
      'One post becoming 80M writes is the problem, and a bigger queue only delays it. Pulling for everyone makes all reads expensive. The hybrid pays the read-time cost only for the few accounts that need it.',
  },
  {
    id: 'dec-4',
    area: 'decomposition',
    topic: 'api-styles',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Two internal services exchange small messages thousands of times per second, and both teams want a typed contract. Which API style fits best?',
    options: [
      'gRPC, with a shared protobuf schema',
      'GraphQL, with one flexible endpoint',
      'REST, with JSON over HTTP/1.1',
      'Webhooks, with signed callbacks',
    ],
    answer: [0],
    tests: 'matching an API style to its callers',
    explain:
      'Internal, chatty and typed is what gRPC is for: compact binary encoding, multiplexed connections and generated clients. GraphQL earns its cost when many different clients need different shapes of data.',
  },
  {
    id: 'dec-5',
    area: 'decomposition',
    topic: 'multi-tenancy',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A SaaS product keeps all customers in shared tables with a tenant_id column. What is the most serious risk to design against?',
    options: [
      'A query without the tenant filter returns another customer’s data',
      'Each customer needs its own schema version, so migrations multiply',
      'The tenant_id column makes every row too large to index efficiently',
      'Transactions cannot span two rows that belong to the same tenant',
    ],
    answer: [0],
    tests: 'spotting the isolation risk in shared-table tenancy',
    explain:
      'One missing WHERE clause becomes a data breach. Enforce isolation below the application code, for example with row-level security or a data layer that always applies the tenant.',
  },
  {
    id: 'dec-6',
    area: 'decomposition',
    topic: 'fallacies-of-distributed-computing',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A page that made 40 in-process function calls is split into microservices, and each call becomes a sequential network request of about 2 ms. What is the best redesign?',
    options: [
      'Redraw boundaries so the page needs a few coarse calls, made in parallel',
      'Keep the 40 calls, but move the services onto faster machines in one zone',
      'Keep the 40 calls, but retry each one so that a slow call is replaced',
      'Put a load balancer in front of each service so that no call has to queue',
    ],
    answer: [0],
    tests: 'drawing service boundaries that avoid chatty calls',
    explain:
      'Forty sequential hops add about 80 ms at best, and the chance that one is slow compounds. Latency is not zero, so boundaries should follow what is fetched together. Retries add load and still leave 40 hops in a row.',
  },
  {
    id: 'dec-7',
    area: 'decomposition',
    topic: 'back-of-envelope-estimation',
    difficulty: 'Beginner',
    kind: 'order',
    prompt: 'You have 45 minutes to design a system you have never seen. Put these steps in the most useful order.',
    options: [
      'Agree what the system must do, and what it will not do',
      'Estimate requests per second and storage',
      'Sketch the main components and the path of one request',
      'Go deep on the one or two hardest parts',
      'Walk through what happens when each part fails',
    ],
    tests: 'working through a design in a sensible order',
    explain:
      'Scope decides what to estimate, and the estimates decide which components you need. You can only pick the hard parts once there is a sketch to look at, and only review failures once there is a design to break.',
  },
  {
    id: 'dec-8',
    area: 'decomposition',
    topic: 'full-text-search-architecture',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'Why is an inverted index faster than LIKE \'%word%\' for searching millions of documents?',
    options: [
      'It maps each word to the documents that contain it',
      'It keeps every document in memory, sorted by title',
      'It compresses the documents, so that scanning takes less time',
      'It splits the table, so that many servers scan it in parallel',
    ],
    answer: [0],
    tests: 'explaining what an inverted index does',
    explain:
      'An ordinary index cannot help with a leading wildcard, so the database reads every row. An inverted index looks up the word and gets its list of documents directly, so the cost depends on the matches and not on the size of the collection.',
  },
  {
    id: 'dec-9',
    area: 'decomposition',
    topic: 'full-text-search-architecture',
    difficulty: 'Intermediate',
    kind: 'flaw',
    prompt: 'A team plans search for an online shop. Which step is the mistake?',
    options: [
      'Keep products in Postgres as the source of truth',
      'Stream changes from Postgres into the search cluster',
      'Read stock levels at checkout from the search cluster, since it is faster',
      'Rebuild the search index from Postgres if it is ever lost',
    ],
    answer: [2],
    tests: 'keeping a search index out of the source-of-truth role',
    explain:
      'The index runs seconds behind the database, so checkout could sell something already gone. Search results may be slightly stale. A decision about money or stock must read the source of truth.',
  },
  {
    id: 'dec-10',
    area: 'decomposition',
    topic: 'geospatial-indexing',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What does a geohash turn a latitude and longitude into?',
    options: [
      'A short string, where nearby places usually share a prefix',
      'A random hash, so that places are spread evenly over shards',
      'A street address, which can be looked up in an ordinary table',
      'A distance in metres from one fixed point on the globe',
    ],
    answer: [0],
    tests: 'explaining what a geohash is',
    explain:
      'It interleaves the two coordinates, so a longer shared prefix means a smaller shared cell. That turns "what is near here" into a prefix search on an ordinary index.',
  },
  {
    id: 'dec-11',
    area: 'decomposition',
    topic: 'geospatial-indexing',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'You find nearby drivers by looking up the rider’s own geohash cell. Riders standing near a cell edge often get no result, although a driver is 50 metres away. What is the fix?',
    options: [
      'Search the neighbouring cells too, then sort by real distance',
      'Use longer geohashes, so that each of the cells is smaller',
      'Refresh driver positions more often than once per second',
      'Sort the drivers in the cell by how recently they moved',
    ],
    answer: [0],
    tests: 'handling cell boundaries in proximity search',
    explain:
      'Two close points can fall in different cells with unrelated prefixes. Always include the surrounding cells. Smaller cells make the problem worse, because there are more edges.',
  },
  {
    id: 'dec-12',
    area: 'decomposition',
    topic: 'sync-vs-async-communication',
    difficulty: 'Intermediate',
    kind: 'numeric',
    prompt:
      'A request calls three services one after another. Each is up 99.9% of the time, independently, and all three must answer. What is the best availability the request can have?',
    unit: 'percent',
    accept: [99.69, 99.71],
    tests: 'seeing how synchronous calls multiply unavailability',
    explain:
      '0.999 × 0.999 × 0.999 = 99.7%. Each synchronous dependency adds its downtime to yours. Moving a call to a queue takes it out of the product, and puts the queue’s own availability in its place.',
  },
  {
    id: 'dec-13',
    area: 'decomposition',
    topic: 'api-styles',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A GraphQL endpoint lists 50 posts with their authors, and the logs show 51 database queries for each request. What is going on, and what is the usual fix?',
    options: [
      'One query per author; batch the lookups with a data loader',
      'One query per retry; raise the timeout of the posts query',
      'One query per field; have clients ask for fewer columns',
      'One query per client; put a CDN in front of the endpoint',
    ],
    answer: [0],
    tests: 'recognising the N+1 problem in GraphQL',
    explain:
      'One query fetches the posts, then each post’s author is resolved separately. A data loader collects the author IDs during the request and fetches them together, giving 2 queries.',
  },
  {
    id: 'dec-14',
    area: 'decomposition',
    topic: 'multi-tenancy',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'You run 2,000 small tenants and 3 very large ones on shared infrastructure. The large ones slow everybody down, and one of them needs its data kept in the EU. Which model fits best?',
    options: [
      'Pool the small tenants, and give the large ones dedicated stacks',
      'Give each of the 2,003 tenants its own dedicated stack and database',
      'Keep all of them pooled, and make the shared database much larger',
      'Keep all of them pooled, and ask the large ones to run jobs at night',
    ],
    answer: [0],
    tests: 'choosing a tenancy model per customer size',
    explain:
      'Pooling keeps small tenants cheap. Dedicated stacks contain the noisy ones and can be placed in a region. Two thousand separate stacks would be an operations job of their own.',
  },
  {
    id: 'dec-15',
    area: 'decomposition',
    topic: 'fan-out-write-vs-read',
    difficulty: 'Intermediate',
    kind: 'single',
    designs: [
      {
        title: 'Design A',
        points: ['Copy each new post into every follower’s feed', 'Opening a feed reads one list'],
      },
      {
        title: 'Design B',
        points: ['Store each post once', 'Opening a feed merges posts from everyone you follow'],
      },
    ],
    prompt:
      'An internal company network has 5,000 staff. People follow about 300 others, post rarely, and open their feed a few times a day. Which design would you start with?',
    options: [
      'B, because the load is small and there is no fan-out pipeline to run',
      'B, because merging at read time always gives faster feed loads than A',
      'A, because copying to followers uses less storage than storing posts once',
      'A, because any feed that merges posts at read time fails beyond 1,000 users',
    ],
    answer: [0],
    tests: 'picking the simpler design when the scale allows it',
    explain:
      'A few reads per second can be merged on the fly by one database. Design A reads faster but needs workers, a queue, backfill and deletion handling. Pay for that only when the read load demands it.',
  },
  {
    id: 'dec-16',
    area: 'decomposition',
    topic: 'fallacies-of-distributed-computing',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'A service calls another one over the network and gets no reply. What does the caller know?',
    options: [
      'Nothing certain; the work may or may not have been done',
      'The request was lost on the way, so the work was not done',
      'The reply was lost on the way back, so the work was done',
      'The other service has crashed and needs to be restarted',
    ],
    answer: [0],
    tests: 'reasoning about a timeout as an unknown result',
    explain:
      'A lost request, a crash and a lost reply all look the same to the caller. That is why operations need to be safe to retry, usually with an idempotency key.',
  },
]
