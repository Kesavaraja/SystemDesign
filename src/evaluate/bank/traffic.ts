import type { BankQuestion } from '../questions.ts'

export const TRAFFIC: BankQuestion[] = [
  {
    id: 'trf-1',
    area: 'traffic',
    topic: 'load-balancing',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'Requests vary from 5 ms to 10 s, and round-robin leaves some servers swamped while others sit idle. Which strategy fits better?',
    options: [
      'Least outstanding requests',
      'Round-robin with equal weights',
      'Hashing on the client’s IP address',
      'DNS round-robin with a short TTL',
    ],
    answer: [0],
    tests: 'picking a load-balancing strategy for uneven requests',
    explain:
      'Round-robin assumes requests cost about the same. Counting what each server still has in progress reacts to the real load.',
  },
  {
    id: 'trf-2',
    area: 'traffic',
    topic: 'rate-limiter-token-bucket',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A token bucket holds 100 tokens and refills at 10 per second. A client that has been idle for a minute sends 150 requests at once. What happens?',
    options: [
      'About 100 are allowed and about 50 are rejected',
      'About 10 are allowed and about 140 are rejected',
      'All 150 are allowed, because the client was idle',
      'None are allowed, because the burst exceeds the bucket',
    ],
    answer: [0],
    tests: 'predicting how a token bucket treats bursts',
    explain:
      'The bucket stops filling at 100, however long the client was idle. Capacity sets the burst and the refill rate sets the long-run average.',
  },
  {
    id: 'trf-3',
    area: 'traffic',
    topic: 'real-time-delivery-patterns',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'A dashboard shows live prices. Data flows only from server to browser. What is the simplest good fit?',
    options: [
      'Server-sent events',
      'WebSockets',
      'Polling every 100 ms',
      'Webhooks',
    ],
    answer: [0],
    tests: 'choosing a real-time transport',
    explain:
      'SSE is one-way, runs over ordinary HTTP and reconnects by itself. WebSockets earn their extra operational cost when the client also sends often. Webhooks call servers, not browsers.',
  },
  {
    id: 'trf-4',
    area: 'traffic',
    topic: 'websockets-at-scale',
    difficulty: 'Expert',
    kind: 'multi',
    prompt:
      'One million users hold WebSocket connections across 50 servers. Which problems must the design solve that a stateless HTTP service does not have?',
    options: [
      'Finding which server holds the recipient’s connection',
      'Everyone reconnecting at once when a server restarts',
      'Balancing individual messages across servers for each user',
      'Encrypting the traffic between client and server',
    ],
    answer: [0, 1],
    tests: 'handling the state in long-lived connections',
    explain:
      'A connection pins a user to one server, so you need a registry or pub/sub to reach them, and connection draining with jittered reconnects for deploys. TLS is the same for both.',
  },
  {
    id: 'trf-5',
    area: 'traffic',
    topic: 'api-gateway',
    difficulty: 'Intermediate',
    kind: 'multi',
    prompt: 'Which responsibilities belong in an API gateway?',
    options: [
      'Checking authentication tokens',
      'Rate limiting by API key',
      'Calculating the discount on an order',
      'Storing user profiles',
    ],
    answer: [0, 1],
    tests: 'keeping business logic out of the gateway',
    explain:
      'The gateway handles concerns every request shares. Business rules in it turn a shared component into a bottleneck that every team must change and redeploy.',
  },
  {
    id: 'trf-6',
    area: 'traffic',
    topic: 'load-balancing',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Each server’s health check also tests the shared database, and the load balancer removes any server that fails. The database becomes very slow for several minutes. What is the danger?',
    options: [
      'Every server fails its check at once, so the whole service can go down',
      'The slowest servers are removed, and the rest carry on normally',
      'The load balancer waits for the database before routing requests',
      'Nothing, because health checks ignore slow responses',
    ],
    answer: [0],
    tests: 'designing health checks that do not cascade',
    explain:
      'A shared dependency in the check turns a slowdown into a full outage, including for pages that never needed the database. Check what is specific to that server, and handle shared failures in the application. Some load balancers send traffic to every server when all of them fail, but do not rely on that.',
  },
  {
    id: 'trf-7',
    area: 'traffic',
    topic: 'load-balancing',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'You want to send /images to one group of servers and /api to another. Which load balancer do you need?',
    options: [
      'Layer 7, because it can read the HTTP path',
      'Layer 4, because it can read the HTTP path',
      'Layer 4, because it handles more connections',
      'DNS, because each path can have its own record',
    ],
    answer: [0],
    tests: 'choosing between layer 4 and layer 7 balancing',
    explain:
      'Layer 4 sees only addresses and ports, which makes it fast but blind to content. Layer 7 reads the request, so it can route by path or header, at some extra cost per request.',
  },
  {
    id: 'trf-8',
    area: 'traffic',
    topic: 'rate-limiter-token-bucket',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Twenty API servers share limits stored in Redis. Each reads the count, checks it, then writes it back. Clients sometimes exceed their limit. Why, and what is the fix?',
    options: [
      'Checks overlap between the read and the write; make it one atomic script',
      'Redis replies too slowly for the check; keep the counts in each API server',
      'Redis deletes the counts too early; give each of the keys a longer expiry',
      'The limits are set too low; raise them so that the clients stay below them',
    ],
    answer: [0],
    tests: 'making a distributed rate limiter atomic',
    explain:
      'Two servers can both read 99, both allow the request, and both write 100. A Lua script does the check and the update in one step. Counting in each server would allow up to 20 times the limit.',
  },
  {
    id: 'trf-9',
    area: 'traffic',
    topic: 'rate-limiter-token-bucket',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What should an API return when a client goes over its rate limit?',
    options: [
      '429, with a Retry-After header',
      '503, with a Retry-After header',
      '403, with a link to the pricing page',
      '200, with an error message in the body',
    ],
    answer: [0],
    tests: 'returning the right response for a rate limit',
    explain:
      '429 says "you are sending too much", and Retry-After says when to come back. 503 means the server is in trouble. 200 hides the problem from every tool that checks status codes.',
  },
  {
    id: 'trf-10',
    area: 'traffic',
    topic: 'api-gateway',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A mobile home screen needs data from six services, and the web page needs different fields from the same six. What is a backend for frontend (BFF)?',
    options: [
      'A small backend for each client, which combines the calls it needs',
      'A shared library in each client, which calls the six services itself',
      'A single gateway that returns every field, and lets the clients choose',
      'A copy of the six services for each client, with a separate database',
    ],
    answer: [0],
    tests: 'using a backend for frontend',
    explain:
      'The app makes one call and gets just what its screen needs, and the team that owns the client can change it. It should combine and shape data. Business rules stay in the services.',
  },
  {
    id: 'trf-11',
    area: 'traffic',
    topic: 'real-time-delivery-patterns',
    difficulty: 'Intermediate',
    kind: 'single',
    designs: [
      { title: 'Design A', points: ['Clients ask "anything new?" every 30 seconds'] },
      { title: 'Design B', points: ['Every client holds a WebSocket open'] },
    ],
    prompt:
      'An app shows the status of a parcel, which changes about four times over three days. Which would you choose?',
    options: [
      'A, because updates are rare and a short delay does no harm',
      'A, because WebSockets cannot send messages to a mobile app',
      'B, because asking repeatedly will miss some status changes',
      'B, because an open connection costs nothing when it is idle',
    ],
    answer: [0],
    tests: 'choosing polling when updates are rare',
    explain:
      'Polling is stateless, simple to run, and 30 seconds is fine for a parcel. A push notification covers the time when the app is closed. Open connections use memory and complicate every deploy.',
  },
  {
    id: 'trf-12',
    area: 'traffic',
    topic: 'websockets-at-scale',
    difficulty: 'Intermediate',
    kind: 'flaw',
    prompt: 'A chat team plans how to release new versions of its WebSocket servers. Which step will cause trouble?',
    options: [
      'Stop sending new connections to the server',
      'Close its 50,000 connections at the same moment',
      'Have clients ask for messages they missed after reconnecting',
      'Release to one server at a time',
    ],
    answer: [1],
    tests: 'draining long-lived connections during a deploy',
    explain:
      '50,000 clients reconnect at once, each with a TLS handshake and a login, and can overload the other servers. Close them gradually, and add random delay on the client side.',
  },
  {
    id: 'trf-13',
    area: 'traffic',
    topic: 'service-discovery',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'Why do services in a cluster need service discovery, and not a list of IP addresses in a config file?',
    options: [
      'Instances come and go, so their addresses keep changing',
      'IP addresses are secret, and must not be stored in files',
      'IP addresses are slower to connect to than service names',
      'Config files cannot hold more than a few dozen addresses',
    ],
    answer: [0],
    tests: 'explaining why services need discovery',
    explain:
      'Scaling, deploys and crashes replace instances all the time. Discovery keeps a live list of healthy ones, so callers do not need a release each time something moves.',
  },
  {
    id: 'trf-14',
    area: 'traffic',
    topic: 'service-discovery',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'You use DNS for service discovery with a 60-second TTL. An instance dies. What do callers experience?',
    options: [
      'Some keep trying the dead address until their cached record expires',
      'All of them switch at once, because DNS notifies each of its clients',
      'None of them notice, because DNS checks the instance on every lookup',
      'All of them fail, because DNS removes the whole service for a minute',
    ],
    answer: [0],
    tests: 'knowing how DNS caching delays failover',
    explain:
      'DNS has no way to tell clients about a change, and some libraries cache for longer than the TTL. Pair it with timeouts and retries on another address, or use a registry or load balancer that reacts faster.',
  },
  {
    id: 'trf-15',
    area: 'traffic',
    topic: 'service-mesh',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A company has 4 services, all written in Go by one team. Someone proposes a service mesh for retries and encryption between services. What is the best advice?',
    options: [
      'Use a shared library for now; a mesh costs more than it saves here',
      'Adopt it now; no system is able to encrypt internal traffic without one',
      'Adopt it now; a mesh makes calls between the services faster than before',
      'Avoid it for good; a mesh only works if all the services are in Java',
    ],
    answer: [0],
    tests: 'judging when a service mesh is worth it',
    explain:
      'A mesh pays off with many services in several languages, where one library cannot cover them all. For four Go services it adds proxies, latency and a control plane that someone has to run.',
  },
  {
    id: 'trf-16',
    area: 'traffic',
    topic: 'service-mesh',
    difficulty: 'Expert',
    kind: 'multi',
    prompt: 'What can a service mesh do without changes to application code?',
    options: [
      'Encrypt and authenticate traffic between services',
      'Send 5% of requests to a new version of a service',
      'Make a payment endpoint safe to call more than once',
      'Undo the earlier steps when a workflow fails halfway',
    ],
    answer: [0, 1],
    tests: 'knowing where a service mesh stops helping',
    explain:
      'The proxies control how requests travel, and do not know what they mean. Turning on mesh retries for an endpoint that is not idempotent can charge a customer twice.',
  },
]
