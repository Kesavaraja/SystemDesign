// The order an interviewer expects. Saved attempts store answers by position,
// so add new sections at the end. Minutes add up to a 45-minute interview.
export const DESIGN_SECTIONS = [
  {
    title: 'Requirements and scope',
    minutes: 5,
    hint: 'What must it do, what are you leaving out, and what matters most: latency, consistency, cost?',
  },
  {
    title: 'Estimates',
    minutes: 5,
    hint: 'Requests per second, storage per year, bandwidth. Show the sums.',
  },
  {
    title: 'High-level design',
    minutes: 12,
    hint: 'The main components, and the path of one read and one write through them.',
  },
  {
    title: 'Data and storage',
    minutes: 10,
    hint: 'Which stores, which keys and indexes, and how it is split across machines.',
  },
  {
    title: 'Hard parts and failures',
    minutes: 13,
    hint: 'Hot spots, duplicates, a dead dependency, a traffic spike. What breaks first, and what then?',
  },
]
