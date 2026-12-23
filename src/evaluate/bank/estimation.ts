import type { BankQuestion } from '../questions.ts'
import { pick } from '../random.ts'

/** Accept anything within about 20%: these are estimates. */
function around(value: number): [number, number] {
  return [value * 0.8, value * 1.25]
}

/** Three significant figures, so that each step of the working adds up. */
function round(value: number): string {
  return Number(value.toPrecision(3)).toLocaleString('en')
}

export const ESTIMATION: BankQuestion[] = [
  {
    id: 'est-1',
    area: 'estimation',
    topic: 'back-of-envelope-estimation',
    drill: 'url-shortener-qps',
    difficulty: 'Beginner',
    kind: 'numeric',
    prompt: 'A service handles 100 million requests per day. What is the average load?',
    unit: 'requests per second',
    accept: [1000, 1300],
    tests: 'converting daily volume to QPS',
    explain:
      '100,000,000 ÷ 86,400 ≈ 1,157 per second. A shortcut worth memorising: 1 million per day is about 12 per second.',
  },
  {
    id: 'est-2',
    area: 'estimation',
    topic: 'littles-law',
    difficulty: 'Intermediate',
    kind: 'numeric',
    prompt:
      'A service receives 2,000 requests per second and each takes 150 ms on average. How many requests are in flight at any moment?',
    unit: 'concurrent requests',
    accept: [290, 310],
    tests: 'using Little’s law to size concurrency',
    explain:
      'Little’s law: concurrency = arrival rate × time in system = 2,000 × 0.15 = 300. If latency doubles, you need twice the threads or connections for the same traffic.',
  },
  {
    id: 'est-3',
    area: 'estimation',
    topic: 'storage-and-bandwidth-estimation',
    drill: 'instagram-photo-storage',
    difficulty: 'Intermediate',
    kind: 'numeric',
    prompt:
      'Users upload 10 million photos per day at 2 MB each. You keep 3 copies of everything. How much storage does one year need?',
    unit: 'petabytes',
    accept: [20, 24],
    tests: 'sizing storage including replication',
    explain:
      '10M × 2 MB = 20 TB per day. × 365 = 7.3 PB. × 3 copies ≈ 22 PB. If you answered about 7, you left out replication, which is the most common slip.',
  },
  {
    id: 'est-4',
    area: 'estimation',
    topic: 'storage-and-bandwidth-estimation',
    drill: 'netflix-peak-bandwidth',
    difficulty: 'Beginner',
    kind: 'numeric',
    prompt:
      'A live event has 5 million people watching at once, each streaming at 5 Mbps. What total bandwidth must the CDN serve?',
    unit: 'terabits per second',
    accept: [24, 26],
    tests: 'estimating peak streaming bandwidth',
    explain:
      '5,000,000 × 5 Mbps = 25,000,000 Mbps = 25 Tbps. No single origin serves that, which is why video design starts with the CDN.',
  },
  {
    id: 'est-5',
    area: 'estimation',
    topic: 'server-and-memory-sizing',
    drill: 'dau-to-cores',
    difficulty: 'Expert',
    kind: 'numeric',
    prompt:
      'Peak traffic is 60,000 requests per second. A server can do 1,000 per second flat out, and you want to stay at or below 60% of that. You run in 3 zones and must still meet the target if one whole zone is lost. How many servers do you need?',
    unit: 'servers',
    accept: [150, 160],
    tests: 'adding headroom for a zone failure',
    explain:
      'At 60%, a server handles 600 per second, so the peak needs 100 servers. Those 100 must fit in the 2 surviving zones: 50 per zone × 3 zones = 150.',
  },
  {
    id: 'est-6',
    area: 'estimation',
    topic: 'probabilistic-counters',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'You need daily unique visitors for each of 10 million pages. An error of about 1% is fine. What keeps memory manageable?',
    options: [
      'One HyperLogLog per page, at most about 12 KB each',
      'One hash set of user IDs per page',
      'One counter per page in Redis, incremented on every view',
      'One Bloom filter shared by all of the pages',
    ],
    answer: [0],
    tests: 'choosing an approximate counter when exact is too expensive',
    explain:
      'HyperLogLog estimates distinct counts in a small fixed size. A set grows with visitors, a plain counter counts views rather than people, and a Bloom filter answers "seen before?", not "how many?".',
  },
  {
    id: 'est-7',
    area: 'estimation',
    topic: 'back-of-envelope-estimation',
    drill: 'google-search-qps',
    difficulty: 'Beginner',
    kind: 'generated',
    tests: 'turning daily users into average requests per second',
    make: (random) => {
      const users = pick([10, 20, 40, 60, 80, 150], random)
      const actions = pick([5, 8, 12, 20, 30], random)
      const average = (users * 1e6 * actions) / 86_400
      return {
        prompt: `A service has ${users} million daily active users, and each makes ${actions} requests per day. What is the average load?`,
        unit: 'requests per second',
        accept: around(average),
        explain: `${users}M × ${actions} = ${users * actions}M requests per day. ÷ 86,400 ≈ ${round(average)} per second.`,
      }
    },
  },
  {
    id: 'est-8',
    area: 'estimation',
    topic: 'back-of-envelope-estimation',
    drill: 'url-shortener-qps',
    difficulty: 'Intermediate',
    kind: 'generated',
    tests: 'estimating peak load rather than the average',
    make: (random) => {
      const perDay = pick([100, 200, 300, 500, 800], random)
      const factor = pick([3, 4, 5], random)
      const peak = ((perDay * 1e6) / 86_400) * factor
      return {
        prompt: `An API serves ${perDay} million requests per day. Peak traffic is ${factor} times the average. What load must the servers handle at peak?`,
        unit: 'requests per second',
        accept: around(peak),
        explain: `${perDay}M ÷ 86,400 ≈ ${round(peak / factor)} per second on average. × ${factor} ≈ ${round(peak)} at peak. Size servers for the peak, because it happens every day.`,
      }
    },
  },
  {
    id: 'est-9',
    area: 'estimation',
    topic: 'storage-and-bandwidth-estimation',
    drill: 'chat-message-storage',
    difficulty: 'Intermediate',
    kind: 'generated',
    tests: 'sizing storage over several years with replicas',
    make: (random) => {
      const perDay = pick([100, 200, 400, 500, 800], random)
      const bytes = pick([250, 500, 1000, 2000], random)
      const years = pick([1, 2, 3, 5], random)
      const copies = pick([2, 3], random)
      const total = (perDay * 1e6 * bytes * 365 * years * copies) / 1e12
      return {
        prompt: `An app stores ${perDay} million messages per day at ${bytes.toLocaleString('en')} bytes each. Messages are kept for ${years} ${years === 1 ? 'year' : 'years'}, with ${copies} copies of everything. How much storage is that?`,
        unit: 'terabytes',
        accept: around(total),
        explain: `${perDay}M × ${bytes.toLocaleString('en')} bytes = ${round((perDay * bytes) / 1000)} GB per day. × 365 × ${years} ≈ ${round(total / copies)} TB. × ${copies} copies ≈ ${round(total)} TB.`,
      }
    },
  },
  {
    id: 'est-10',
    area: 'estimation',
    topic: 'storage-and-bandwidth-estimation',
    difficulty: 'Intermediate',
    kind: 'generated',
    tests: 'converting a request rate into network bandwidth',
    make: (random) => {
      const rate = pick([2000, 5000, 10_000, 20_000], random)
      const kb = pick([25, 50, 100, 200], random)
      const gbps = (rate * kb * 1000 * 8) / 1e9
      return {
        prompt: `An API returns ${kb} KB per response at ${rate.toLocaleString('en')} requests per second. How much outgoing bandwidth is that? Watch the units.`,
        unit: 'gigabits per second',
        accept: around(gbps),
        explain: `${rate.toLocaleString('en')} × ${kb} KB = ${round((rate * kb) / 1000)} MB per second. × 8 bits ≈ ${round(gbps)} Gbps. An answer near ${round(gbps / 8)} means bytes were not converted to bits.`,
      }
    },
  },
  {
    id: 'est-11',
    area: 'estimation',
    topic: 'server-and-memory-sizing',
    drill: 'dau-to-cores',
    difficulty: 'Intermediate',
    kind: 'generated',
    tests: 'turning peak load into a number of CPU cores',
    make: (random) => {
      const rate = pick([5000, 10_000, 20_000, 40_000], random)
      const ms = pick([5, 10, 15, 20], random)
      const target = pick([50, 60, 70], random)
      const cores = (rate * ms) / 1000 / (target / 100)
      return {
        prompt: `Peak load is ${rate.toLocaleString('en')} requests per second, and each needs ${ms} ms of CPU time. You want CPUs at ${target}% or less. How many cores do you need?`,
        unit: 'cores',
        // Fewer cores than this would break the limit in the question.
        accept: [cores * 0.98, cores * 1.25],
        explain: `${rate.toLocaleString('en')} × ${ms / 1000} s = ${round((rate * ms) / 1000)} busy cores. ÷ ${target / 100} means at least ${Math.ceil(cores).toLocaleString('en')} cores. Round up, or the peak goes over your limit.`,
      }
    },
  },
  {
    id: 'est-12',
    area: 'estimation',
    topic: 'server-and-memory-sizing',
    drill: 'rate-limiter-memory',
    difficulty: 'Intermediate',
    kind: 'generated',
    tests: 'sizing a cache for the hot part of the data',
    make: (random) => {
      const items = pick([50, 100, 200, 500], random)
      const kb = pick([1, 2, 5], random)
      const hot = pick([10, 20], random)
      const gb = items * kb * (hot / 100)
      return {
        prompt: `A catalogue has ${items} million items of ${kb} KB each. ${hot}% of them get almost all the reads, and you want to cache just those. How much memory does the data need?`,
        unit: 'gigabytes',
        accept: around(gb),
        explain: `${hot}% of ${items}M is ${round((items * hot) / 100)}M items. × ${kb} KB = ${round(gb)} GB, plus some overhead per key.`,
      }
    },
  },
  {
    id: 'est-13',
    area: 'estimation',
    topic: 'littles-law',
    difficulty: 'Intermediate',
    kind: 'generated',
    tests: 'sizing a connection pool with Little’s law',
    make: (random) => {
      const rate = pick([500, 1000, 2000, 4000, 8000], random)
      const ms = pick([5, 10, 20, 25, 50], random)
      const busy = (rate * ms) / 1000
      return {
        prompt: `A service runs ${rate.toLocaleString('en')} database queries per second, and each takes ${ms} ms. How many connections are busy on average?`,
        unit: 'connections',
        accept: around(busy),
        explain: `Little’s law: ${rate.toLocaleString('en')} × ${ms / 1000} s = ${round(busy)}. Make the pool somewhat larger than that, to absorb bursts.`,
      }
    },
  },
  {
    id: 'est-14',
    area: 'estimation',
    topic: 'server-and-memory-sizing',
    difficulty: 'Expert',
    kind: 'generated',
    tests: 'planning server capacity to survive losing a zone',
    make: (random) => {
      const needed = pick([60, 120, 180, 240], random)
      const zones = pick([3, 4], random)
      const total = (needed / (zones - 1)) * zones
      return {
        prompt: `Peak load needs ${needed} servers. You spread them evenly over ${zones} zones and must still carry the peak if one zone is lost. How many servers do you run in total?`,
        unit: 'servers',
        accept: [total, total * 1.05],
        explain: `The other ${zones - 1} zones must hold all ${needed}, so each zone gets ${needed / (zones - 1)}. × ${zones} zones = ${total}.`,
      }
    },
  },
  {
    id: 'est-15',
    area: 'estimation',
    topic: 'storage-and-bandwidth-estimation',
    drill: 'instagram-photo-storage',
    difficulty: 'Beginner',
    kind: 'flaw',
    prompt: 'A colleague estimates one year of photo storage. Which line contains the mistake?',
    options: [
      '5 million photos are uploaded each day',
      'Each photo is 2 MB, so that is 10 TB per day',
      'Each photo is viewed 100 times, so that is 1,000 TB per day',
      'Three copies are kept, so multiply the result by 3',
    ],
    answer: [2],
    tests: 'keeping reads out of a storage estimate',
    explain:
      'Looking at a photo does not store it again. Views belong in the bandwidth estimate. Storage is 10 TB × 365 × 3 ≈ 11 PB.',
  },
  {
    id: 'est-16',
    area: 'estimation',
    topic: 'auto-scaling',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Traffic jumps to ten times normal within 20 seconds when a match ends, and is back to normal after 3 minutes. Why does CPU-based auto-scaling not help much?',
    options: [
      'New servers take minutes to detect, start and warm up',
      'Auto-scaling can only add a single server at a time',
      'CPU use does not rise when request traffic goes up',
      'Load balancers ignore servers added during a spike',
    ],
    answer: [0],
    tests: 'knowing the reaction time of auto-scaling',
    explain:
      'Metrics, decision, boot and health checks add up to several minutes, so the capacity arrives as the spike ends. For a known event, scale ahead of time and shed load in the gap.',
  },
  {
    id: 'est-17',
    area: 'estimation',
    topic: 'auto-scaling',
    difficulty: 'Intermediate',
    kind: 'single',
    prompt:
      'Workers take jobs from a queue and spend most of their time waiting for a slow external API. Which signal should drive auto-scaling?',
    options: [
      'Queue backlog, or the age of the oldest job',
      'Average CPU use across all of the workers',
      'Average memory use across all of the workers',
      'Number of errors returned by the external API',
    ],
    answer: [0],
    tests: 'choosing the right auto-scaling signal',
    explain:
      'Workers that wait use little CPU, so a CPU rule never fires while the backlog grows. Scale on what users feel, and check that the external API can take the extra calls.',
  },
  {
    id: 'est-18',
    area: 'estimation',
    topic: 'probabilistic-counters',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'Before reading from disk, a database asks a Bloom filter whether a key exists. What can the filter tell it?',
    options: [
      'Definitely absent, or possibly present',
      'Definitely present, or possibly absent',
      'Exactly how many times it was written',
      'Which file on disk contains that key',
    ],
    answer: [0],
    tests: 'knowing which way a Bloom filter can be wrong',
    explain:
      'It never misses a key that was added, but it can claim to have seen one that was not. So "no" safely skips the disk, and "yes" still has to be checked.',
  },
  {
    id: 'est-19',
    area: 'estimation',
    topic: 'probabilistic-counters',
    difficulty: 'Expert',
    kind: 'single',
    prompt:
      'You want the most-searched terms in a stream of billions of queries, without a counter for every distinct term. Which structure fits?',
    options: [
      'A Count-Min Sketch with a small heap of the top terms',
      'A HyperLogLog for each hour, merged at the end of the day',
      'A Bloom filter of all the terms, rebuilt once every hour',
      'A Merkle tree over the terms, compared between the servers',
    ],
    answer: [0],
    tests: 'choosing a sketch for frequency counts',
    explain:
      'Count-Min estimates how often each item appears in fixed memory, and never underestimates. HyperLogLog counts distinct items, and a Bloom filter only answers whether something was seen.',
  },
]
