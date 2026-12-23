import type { BankQuestion } from '../questions.ts'

export const MESSAGING: BankQuestion[] = [
  {
    id: 'msg-1',
    area: 'messaging',
    topic: 'idempotent-consumer',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'A queue delivers each message at least once. What must a consumer that charges credit cards do?',
    options: [
      'Record each message’s ID, and skip any already handled',
      'Acknowledge each message before starting to process it',
      'Process messages one at a time, in order, on a single thread',
      'Ask the queue for exactly-once delivery instead',
    ],
    answer: [0],
    tests: 'making a consumer idempotent',
    explain:
      'Duplicates will arrive, so handling one twice must be harmless. Acknowledging first swaps double charges for lost ones, and a queue’s exactly-once feature does not cover the external card call. Send the ID to the card provider as an idempotency key too, in case you crash between charging and recording.',
  },
  {
    id: 'msg-2',
    area: 'messaging',
    topic: 'outbox-pattern',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A service saves an order to its database, then publishes an OrderCreated event. Sometimes it crashes in between and the event is lost. What does the outbox pattern change?',
    options: [
      'The event is saved in the same transaction, and published by another process',
      'The event is published first, and the order is saved once the broker confirms it',
      'The database and the broker join one two-phase commit',
      'The service retries publishing until it succeeds, then saves the order',
    ],
    answer: [0],
    tests: 'solving the dual-write problem with an outbox',
    explain:
      'One transaction cannot cover a database and a broker, so make both writes land in the database. The publisher may send duplicates after a crash, so consumers still need to be idempotent.',
  },
  {
    id: 'msg-3',
    area: 'messaging',
    topic: 'message-broker-comparison',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Several teams need to read the same stream of events independently, and new teams want to replay last month. Which kind of broker fits?',
    options: [
      'A partitioned log such as Kafka',
      'A work queue such as SQS',
      'A push gateway such as FCM',
      'An in-memory pub/sub such as Redis Pub/Sub',
    ],
    answer: [0],
    tests: 'choosing between a log and a queue',
    explain:
      'A log keeps events and each consumer group tracks its own position, so replay is just reading from an earlier offset. A queue removes a message once it is handled, and plain pub/sub keeps nothing.',
  },
  {
    id: 'msg-4',
    area: 'messaging',
    topic: 'saga-pattern',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A trip booking reserves a flight, then a hotel, then charges the card, each in a different service. The charge fails. What does a saga do?',
    options: [
      'Runs compensating actions that cancel the hotel and the flight',
      'Rolls back all three databases with one transaction',
      'Holds locks on the flight and hotel until the card works',
      'Leaves the bookings and alerts an operator to fix them',
    ],
    answer: [0],
    tests: 'undoing a multi-service workflow with compensations',
    explain:
      'Each step has already committed locally, so there is nothing to roll back. A saga undoes finished steps with new actions, which means other users may briefly see the intermediate state.',
  },
  {
    id: 'msg-5',
    area: 'messaging',
    topic: 'message-broker-comparison',
    difficulty: 'Expert',
    kind: 'multi',
    prompt:
      'Events for one account must be processed in order, using a partitioned log and many consumers. Which are required?',
    options: [
      'Use the account ID as the partition key',
      'Process one account’s events sequentially within a consumer',
      'Give the topic a single partition',
      'Attach a wall-clock timestamp and sort by it globally',
    ],
    answer: [0, 1],
    tests: 'keeping per-key ordering while scaling out',
    explain:
      'Logs guarantee order only within a partition. Keying by account puts its events together, and the consumer must not then hand them to parallel threads. One partition also works, but gives up scaling.',
  },
  {
    id: 'msg-6',
    area: 'messaging',
    topic: 'change-data-capture',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'A search index must follow a database that five different applications write to. What is the most dependable way to feed it?',
    options: [
      'Stream changes from the database’s own log',
      'Ask all five applications to update the index as well',
      'Rebuild the index from scratch every night',
      'Query the table every minute for recent rows',
    ],
    answer: [0],
    tests: 'using change data capture to sync derived stores',
    explain:
      'The log records every committed change, whoever made it. Updating in five places will drift, a nightly rebuild is a day stale, and polling misses deletes.',
  },
  {
    id: 'msg-7',
    area: 'messaging',
    topic: 'event-driven-architecture',
    difficulty: 'Beginner',
    kind: 'single',
    prompt:
      'The order service calls email, loyalty and analytics directly. Every new feature means changing the order service again. What does publishing an OrderPlaced event change?',
    options: [
      'New consumers can subscribe without the order service knowing',
      'New consumers receive the event before the order has been saved',
      'The order service can now wait for all the consumers to finish',
      'The order service can now tell at once if a consumer has failed',
    ],
    answer: [0],
    tests: 'explaining how events decouple services',
    explain:
      'The producer states a fact and does not care who listens. The cost is that nobody sees the whole flow in one place, so tracing and monitoring matter more.',
  },
  {
    id: 'msg-8',
    area: 'messaging',
    topic: 'message-broker-comparison',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'One bad message makes a consumer crash. It restarts, reads the same message and crashes again, while the queue grows. What is missing?',
    options: [
      'A limit on attempts, then a dead-letter queue',
      'A larger queue, so that more messages can wait',
      'A shorter wait before the message is redelivered',
      'A second consumer to read the same message again',
    ],
    answer: [0],
    tests: 'handling poison messages',
    explain:
      'After a few failures, move the message aside so that the rest can flow, and raise an alert. Keep it, because it is the evidence you need to fix the bug.',
  },
  {
    id: 'msg-9',
    area: 'messaging',
    topic: 'idempotent-consumer',
    difficulty: 'Expert',
    kind: 'flaw',
    prompt:
      'A consumer adds loyalty points for each order event, and events may arrive twice. Which step breaks it?',
    options: [
      'Read the event and its unique ID',
      'Stop if the ID is in the processed table',
      'Add the points in a database transaction',
      'After that commits, save the ID in a second transaction',
    ],
    answer: [3],
    tests: 'committing the effect and the dedupe record together',
    explain:
      'A crash between the two commits leaves points added but no record, so the retry adds them again. Save the ID in the same transaction as the points, with a unique constraint, because two copies handled at the same moment can both pass the check.',
  },
  {
    id: 'msg-10',
    area: 'messaging',
    topic: 'outbox-pattern',
    difficulty: 'Beginner',
    kind: 'order',
    prompt: 'Put the outbox pattern in order, from request to consumer.',
    options: [
      'Start a database transaction',
      'Save the order and an outbox row together',
      'Commit the transaction',
      'A relay reads the outbox row and publishes the event',
      'The relay marks the row as sent',
    ],
    tests: 'following an event through the outbox pattern',
    explain:
      'If the relay crashes after publishing and before marking the row, it publishes again. So the pattern gives at-least-once delivery, and consumers must cope with duplicates.',
  },
  {
    id: 'msg-11',
    area: 'messaging',
    topic: 'saga-pattern',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A saga has four steps: reserve stock, charge the card, book the courier, send a confirmation email. Where should the email go, and why?',
    options: [
      'Last, because an email cannot be undone if a later step fails',
      'First, because an email is quick and tells the customer sooner',
      'Next to the charge, because both of them contact outside systems',
      'Anywhere, because each step in a saga has its own compensation',
    ],
    answer: [0],
    tests: 'placing irreversible steps at the end of a saga',
    explain:
      'Put steps you can undo first, and the ones you cannot at the end. You can cancel a reservation and refund a card, but you cannot unsend an email.',
  },
  {
    id: 'msg-12',
    area: 'messaging',
    topic: 'change-data-capture',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Other teams read your database changes through CDC. You rename a column, and three of their services break. What is the underlying problem?',
    options: [
      'Your internal table layout has become a public contract',
      'Your change log keeps events for too short a time to replay',
      'Your consumers are reading events in a different order',
      'Your database should not allow columns to be renamed',
    ],
    answer: [0],
    tests: 'recognising schema coupling through CDC',
    explain:
      'Raw CDC exposes your tables as they are. For other teams, publish deliberate events instead, for example through an outbox table, and keep raw CDC for your own copies of the data.',
  },
  {
    id: 'msg-13',
    area: 'messaging',
    topic: 'workflow-engines',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Onboarding a customer sends an email, waits up to 7 days for a signature, then sets up an account, with retries throughout. What does a workflow engine such as Temporal provide?',
    options: [
      'It saves progress, so the process resumes after a crash or a long wait',
      'It runs all of the steps in one database transaction, so they can roll back',
      'It keeps a server busy for the 7 days, so the process is never interrupted',
      'It removes the need for the individual steps to be safe to run more than once',
    ],
    answer: [0],
    tests: 'knowing when durable execution is worth it',
    explain:
      'The engine records each finished step and timer, then replays that history to carry on elsewhere. Steps that call other systems can still run twice, so they need to be idempotent.',
  },
  {
    id: 'msg-14',
    area: 'messaging',
    topic: 'workflow-engines',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'A workflow in a replay-based engine reads the server’s real clock directly to choose a branch. Why is that a bug?',
    options: [
      'On replay the time differs, so the code may take another branch',
      'On replay the clock is stopped, so the code would wait for ever',
      'Workflow code runs in UTC, so that local times are always wrong',
      'Reading the clock is slow, so that the workflow would time out',
    ],
    answer: [0],
    tests: 'keeping workflow code deterministic',
    explain:
      'The engine rebuilds state by re-running the code against its recorded history, so the code must make the same choices each time. Use the engine’s own time and random functions, which give the same values on replay.',
  },
  {
    id: 'msg-15',
    area: 'messaging',
    topic: 'event-sourcing',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt: 'In event sourcing, how do you find an account’s current balance?',
    options: [
      'Replay its events, usually starting from a recent snapshot',
      'Read the balance column, which each event overwrites in place',
      'Read the last event, which always contains the full balance',
      'Ask each consumer for its own total, and then compare them',
    ],
    answer: [0],
    tests: 'deriving state from an event log',
    explain:
      'The events are the truth, and the balance is calculated from them. Snapshots and read models keep that fast. In return you get a full history and can answer questions about any point in time.',
  },
  {
    id: 'msg-16',
    area: 'messaging',
    topic: 'event-sourcing',
    difficulty: 'Expert',
    kind: 'multi',
    prompt: 'Which costs come with event sourcing and not with ordinary tables?',
    options: [
      'Old event formats must stay readable for years',
      'Erasing one person’s data is hard in an immutable log',
      'There is no record of who changed what, or when',
      'Past states cannot be rebuilt once they have changed',
    ],
    answer: [0, 1],
    tests: 'weighing the long-term costs of event sourcing',
    explain:
      'Events written today will be replayed by code written years from now, and privacy law may require deletion. A common answer is to encrypt personal data per user and delete the key. History and past states are its strengths.',
  },
  {
    id: 'msg-17',
    area: 'messaging',
    topic: 'push-notifications',
    difficulty: 'Beginner',
    kind: 'single',
    prompt: 'APNs replies that a device token is no longer valid. What should your service do?',
    options: [
      'Remove the token, and stop sending to it',
      'Retry with backoff until the token works',
      'Send the same message again through FCM',
      'Mark the user’s account as no longer active',
    ],
    answer: [0],
    tests: 'keeping push tokens clean',
    explain:
      'The app was removed or the token was replaced, so retrying never works. The user may still have other devices, so remove only this token.',
  },
  {
    id: 'msg-18',
    area: 'messaging',
    topic: 'push-notifications',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'A marketing push to 20 million people shares a queue with login codes. Users wait 30 minutes for their code. What is the best fix?',
    options: [
      'Give urgent messages their own queue and workers',
      'Send the marketing messages in alphabetical order',
      'Let users ask for their code again after a minute',
      'Raise the retry limit for all messages in the queue',
    ],
    answer: [0],
    tests: 'separating urgent notifications from bulk ones',
    explain:
      'In a shared queue, a code waits behind millions of adverts. Separate lanes let each have its own speed and limits. Asking for another code only adds to the pile.',
  },
  {
    id: 'msg-19',
    area: 'messaging',
    topic: 'event-driven-architecture',
    difficulty: 'Intermediate',
    kind: 'multi',
    prompt: 'Which situations are a good reason to publish events, and not call other services directly?',
    options: [
      'Several teams react to the same change, each at its own pace',
      'You expect to add more consumers of the change later',
      'The caller needs the result before it can answer the user',
      'There is one producer and one consumer, with little traffic',
    ],
    answer: [0, 1],
    tests: 'judging when events are worth their cost',
    explain:
      'Events pay off when many independent consumers share one fact. If the user is waiting for the result, a direct call is simpler. For one low-volume consumer, the broker is one more thing to run.',
  },
]
