import type { BankQuestion } from '../questions.ts'

export const OPERATIONS: BankQuestion[] = [
  {
    id: 'ops-1',
    area: 'operations',
    topic: 'observability-golden-signals',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'Which four measurements are the "golden signals" for a user-facing service?',
    options: [
      'Latency, traffic, errors, saturation',
      'CPU, memory, disk, network',
      'Logs, metrics, traces, alerts',
      'Uptime, cost, throughput, coverage',
    ],
    answer: [0],
    tests: 'naming the signals to monitor first',
    explain:
      'The golden signals describe what users experience and how close you are to a limit. CPU and memory help you find causes, but alerting on them pages people when users are fine.',
  },
  {
    id: 'ops-2',
    area: 'operations',
    topic: 'oauth-and-jwt',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'You use signed JWTs that services check without calling the auth server. A user’s account is disabled. What is the catch?',
    options: [
      'Their token keeps working until it expires, unless services check a deny-list',
      'Their token fails at once, but only after every service reloads the signing key',
      'Every other user’s token must be re-issued with a new signature as well',
      'Services can no longer read the claims in the token',
    ],
    answer: [0],
    tests: 'knowing the revocation limits of JWTs',
    explain:
      'Offline checking is the benefit and the cost: nobody asks whether the token is still wanted. The common answer is access tokens lasting minutes plus a refresh token that can be revoked.',
  },
  {
    id: 'ops-3',
    area: 'operations',
    topic: 'deployment-strategies',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'You want to find out whether a risky release breaks things for real users, while affecting as few of them as possible. Which strategy?',
    options: [
      'Canary: send 1% of traffic to it and compare its error rates',
      'Blue-green: switch all traffic to it, and switch back if needed',
      'Rolling: replace servers a few at a time until all are done',
      'Recreate: stop the old version, then start the new one',
    ],
    answer: [0],
    tests: 'choosing a rollout that limits the blast radius',
    explain:
      'A canary exposes a small share of users and gives you a comparison before going further. Blue-green rolls back quickly, but everyone has already hit the bug.',
  },
  {
    id: 'ops-4',
    area: 'operations',
    topic: 'distributed-tracing',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'One request in 200 takes 4 seconds. It passes through 12 services, and each one’s average latency looks normal. What finds the cause fastest?',
    options: [
      'Traces of the slow requests across all 12 services',
      'A dashboard of average CPU for all 12 services',
      'Searching the logs of each service for errors and timeouts',
      'A load test against each service in turn',
    ],
    answer: [0],
    tests: 'using traces to find tail latency',
    explain:
      'Averages hide 1 in 200, and slow requests may log no error. A trace follows one request across all the services. Keep slow traces when sampling, or you will discard the ones you need.',
  },
  {
    id: 'ops-5',
    area: 'operations',
    topic: 'secrets-management',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt: 'A database password was committed to a private Git repository last month. What must happen first?',
    options: [
      'Change the password',
      'Remove the line in a new commit',
      'Rewrite the history so no commit contains it',
      'Check the access log for unexpected clones',
    ],
    answer: [0],
    tests: 'responding to a leaked secret',
    explain:
      'It exists in every clone, CI cache and backup, so removing it from Git does not take it back. Rotate first, then clean up, then move secrets into a vault so it cannot happen again.',
  },
  {
    id: 'ops-6',
    area: 'operations',
    topic: 'session-management',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Sessions live in each web server’s memory, with sticky load balancing. Why does this hurt as you scale?',
    options: [
      'Removing a server logs its users out, and load stays uneven',
      'Session cookies grow with each server, until browsers reject them',
      'Sticky routing requires all servers to share one database',
      'Users can no longer be logged in from two devices at once',
    ],
    answer: [0],
    tests: 'keeping web servers stateless',
    explain:
      'State pinned to a server makes deploys, autoscaling and failures visible to users. Put sessions in a shared store, or in a signed token, and any server can handle any request.',
  },
  {
    id: 'ops-7',
    area: 'operations',
    topic: 'observability-golden-signals',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Average response time is 80 ms and the dashboard looks fine, but some users complain that the site is slow. What should you look at?',
    options: [
      'The 99th percentile, because averages hide slow requests',
      'The median, because it is not affected by the slow requests',
      'The average over a longer period, to smooth out the noise',
      'The average per server, to make sure that all are the same',
    ],
    answer: [0],
    tests: 'measuring latency with percentiles',
    explain:
      'If 98 requests in 100 take 60 ms and 2 take a full second, the average is still about 80 ms, but the 99th percentile is 1 second. A page that makes 50 such calls hits a slow one about 64% of the time.',
  },
  {
    id: 'ops-8',
    area: 'operations',
    topic: 'observability-golden-signals',
    difficulty: 'Expert',
    kind: 'flaw',
    prompt: 'A team adds labels to its request-count metric. Which label will cause trouble?',
    options: ['HTTP method', 'Status code', 'User ID', 'Region'],
    answer: [2],
    tests: 'keeping metric cardinality under control',
    explain:
      'Each combination of label values is a separate time series. A million users means millions of series, which can bring down the metrics system. Put user IDs in logs or traces.',
  },
  {
    id: 'ops-9',
    area: 'operations',
    topic: 'oauth-and-jwt',
    difficulty: 'Expert',
    kind: 'order',
    prompt: 'A user signs in to a web app that has its own server, with the OAuth authorization code flow. Put the steps in order.',
    options: [
      'The app redirects the browser to the authorization server',
      'The user signs in and agrees',
      'The browser returns to the app with a short-lived code',
      'The app exchanges the code for an access token',
      'The app calls the API with the access token',
    ],
    tests: 'following the OAuth authorization code flow',
    explain:
      'The app never sees the password. Only a one-time code passes through the browser, and the token arrives in a direct call. PKCE makes a stolen code useless.',
  },
  {
    id: 'ops-10',
    area: 'operations',
    topic: 'deployment-strategies',
    difficulty: 'Intermediate',
    kind: 'single',
    designs: [
      { title: 'Design A: rolling', points: ['Replace 10% of servers at a time', 'Uses the servers you have'] },
      { title: 'Design B: blue-green', points: ['Start a full second set', 'Switch all traffic at once'] },
    ],
    prompt: 'You must be able to undo a bad release within seconds, and can pay for extra servers during it. Which fits?',
    options: [
      'B, because the old version is still running and ready',
      'B, because only a small share of users see the new version',
      'A, because replacing servers in steps can be undone at once',
      'A, because the old and new versions never run together',
    ],
    answer: [0],
    tests: 'choosing a deployment strategy for fast rollback',
    explain:
      'Going back is just another traffic switch. A rolling release has to be rolled back step by step. Neither undoes a database change, so migrations must work with both versions.',
  },
  {
    id: 'ops-11',
    area: 'operations',
    topic: 'session-management',
    difficulty: 'Intermediate',
    kind: 'multi',
    prompt: 'Which cookie settings protect a session ID?',
    options: [
      'HttpOnly, so that scripts cannot read it',
      'Secure, so that it is only sent over HTTPS',
      'A domain of *, so that it works on every site',
      'An expiry in ten years, so that it is never lost',
    ],
    answer: [0, 1],
    tests: 'configuring session cookies safely',
    explain:
      'HttpOnly limits what an injected script can steal, and Secure keeps the cookie off plain HTTP. Add SameSite to limit cross-site requests. A very long life only gives a thief more time.',
  },
  {
    id: 'ops-12',
    area: 'operations',
    topic: 'distributed-tracing',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'You keep 1% of traces, chosen at random when a request starts. During an incident, hardly any failed requests have a trace. What would fix that?',
    options: [
      'Decide after the request ends, and keep the slow and failed ones',
      'Decide at the start as before, but choose requests by their user ID',
      'Keep 1% as before, but store each of the traces for a longer time',
      'Keep 1% as before, but record more details in every one of them',
    ],
    answer: [0],
    tests: 'choosing between head and tail sampling',
    explain:
      'That is tail-based sampling. At the start, nobody knows which requests will fail. The cost is holding every span for a short time until the decision is made.',
  },
  {
    id: 'ops-13',
    area: 'operations',
    topic: 'feature-flags',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'What do feature flags separate?',
    options: [
      'Deploying code from releasing it to users',
      'Writing code from having it reviewed by others',
      'Testing code from running it on a real server',
      'Storing code from building it into a package',
    ],
    answer: [0],
    tests: 'explaining what feature flags are for',
    explain:
      'The code can be live but switched off. You can then turn it on for a few people, and turn it off in seconds without another deploy.',
  },
  {
    id: 'ops-14',
    area: 'operations',
    topic: 'feature-flags',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Your app asks a remote flag service on each request. That service goes down, and so does your app. How should flag checks work?',
    options: [
      'From rules held in memory, with a safe default if they are missing',
      'From the remote service, with a longer timeout so that it can recover',
      'From the remote service, with three retries before the request fails',
      'From the main database, so that there is one less service to depend on',
    ],
    answer: [0],
    tests: 'making flag checks survive an outage',
    explain:
      'Rules are small and rarely change, so the app can keep them and update in the background. Checks are then instant, and an outage only means that changes arrive late.',
  },
  {
    id: 'ops-15',
    area: 'operations',
    topic: 'secrets-management',
    difficulty: 'Expert',
    kind: 'order',
    prompt: 'Put the steps for changing a database password without downtime in order.',
    options: [
      'Create a second working credential in the database, next to the old one',
      'Make the new one the credential that services get from the secrets manager',
      'Wait until every service is using the new one',
      'Revoke the old credential',
    ],
    tests: 'rotating a secret without downtime',
    explain:
      'Both must work while services switch over. Check that nothing still uses the old one before revoking it. If the secret has leaked, revoke quickly and accept some errors.',
  },
]
