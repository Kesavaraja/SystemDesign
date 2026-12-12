import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import { getRawTopicSource, interviewQuestions, topics } from '../content'
import { DIFFICULTIES, DIFFICULTY_RANK, type Difficulty, type Topic } from '../types'
import { parseMdxBody, type ParsedBlock, type ParsedProsCons } from './parse'
import { bookStyles, RenderBlocks } from './render'

const page = StyleSheet.create({
  page: {
    paddingTop: 54,
    paddingBottom: 54,
    paddingHorizontal: 60,
    fontFamily: 'Helvetica',
    color: '#141822',
    backgroundColor: '#ffffff',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 8.5,
    color: '#808593',
  },
  coverWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  coverEyebrow: { fontSize: 11, letterSpacing: 2, color: '#5a7cd4', marginBottom: 12 },
  coverTitle: { fontSize: 36, fontFamily: 'Helvetica-Bold', lineHeight: 1.15, marginBottom: 14 },
  coverSub: { fontSize: 13, color: '#444', lineHeight: 1.55, marginBottom: 20 },
  coverMeta: { fontSize: 10, color: '#888', marginTop: 40 },
  partCover: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  partLabel: { fontSize: 11, letterSpacing: 2, color: '#5a7cd4', marginBottom: 12 },
  partTitle: { fontSize: 30, fontFamily: 'Helvetica-Bold', textAlign: 'center' },
  partSub: { fontSize: 12, marginTop: 10, color: '#444' },
  tocTitle: { fontSize: 22, fontFamily: 'Helvetica-Bold', marginBottom: 20 },
  tocPart: {
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#5a7cd4',
    marginTop: 14,
    marginBottom: 6,
  },
  tocRow: { flexDirection: 'row', marginBottom: 4 },
  tocDot: { flex: 1, borderBottomWidth: 0.5, borderBottomColor: '#d7dae0', marginHorizontal: 6, marginBottom: 2 },
  tocLeft: { fontSize: 11, fontFamily: 'Helvetica' },
  tocRight: { fontSize: 11, fontFamily: 'Helvetica', color: '#666' },
  chapterHeader: { borderBottomWidth: 0.5, borderBottomColor: '#d7dae0', paddingBottom: 10, marginBottom: 14 },
  chapterEyebrow: { fontSize: 9, letterSpacing: 1.5, color: '#5a7cd4', marginBottom: 4 },
  chapterTitle: { fontSize: 22, fontFamily: 'Helvetica-Bold' },
  chapterSummary: { fontSize: 11, color: '#555', fontFamily: 'Helvetica-Oblique', marginTop: 6 },
  indexHeader: { fontSize: 22, fontFamily: 'Helvetica-Bold', marginBottom: 14 },
  indexTopic: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginTop: 12, marginBottom: 4 },
  indexRow: { flexDirection: 'row', gap: 10, marginBottom: 2 },
  indexLabel: { fontSize: 9, width: 34, fontFamily: 'Helvetica-Bold' },
  indexGood: { color: '#1f8a53' },
  indexBad: { color: '#b8373f' },
  indexText: { fontSize: 10, flex: 1, fontFamily: 'Helvetica', lineHeight: 1.45 },
})

const Footer = ({ pageLabel }: { pageLabel: string }) => (
  <Text
    style={page.footer}
    render={({ pageNumber, totalPages }) => `${pageLabel}  •  ${pageNumber} / ${totalPages}`}
    fixed
  />
)

function topicBlocks(slug: string): ParsedBlock[] {
  const topic = topics.find((t) => t.slug === slug)
  if (!topic) return []
  const raw = getRawTopicSource(topic.rawPath)
  if (!raw) return []
  return parseMdxBody(raw)
}

const LEVEL_RANK: Record<string, number> = { SD: 0, HLD: 1, LLD: 2 }

const DIFFICULTY_SUBTITLE: Record<Difficulty, string> = {
  Beginner: 'The foundations every candidate should walk in knowing.',
  Intermediate: 'The patterns that separate competent from senior.',
  Expert: 'The research-adjacent material. Deep, rare, defining.',
}

function groupByDifficulty(ts: Topic[]): Record<Difficulty, Topic[]> {
  const out: Record<Difficulty, Topic[]> = { Beginner: [], Intermediate: [], Expert: [] }
  for (const t of ts) {
    const d: Difficulty = t.difficulty ?? 'Intermediate'
    out[d].push(t)
  }
  for (const d of DIFFICULTIES) {
    out[d].sort((a, b) => {
      const la = LEVEL_RANK[a.level] ?? 99
      const lb = LEVEL_RANK[b.level] ?? 99
      return la - lb || a.title.localeCompare(b.title)
    })
  }
  return out
}

export function Book() {
  const byDifficulty = groupByDifficulty(topics)

  const allProsCons: {
    title: string
    level: string
    difficulty: Difficulty
    proscons: ParsedProsCons
  }[] = []
  const sortedForIndex = [...topics].sort((a, b) => {
    const da = DIFFICULTY_RANK[a.difficulty ?? 'Intermediate']
    const db = DIFFICULTY_RANK[b.difficulty ?? 'Intermediate']
    return (
      da - db ||
      (LEVEL_RANK[a.level] ?? 99) - (LEVEL_RANK[b.level] ?? 99) ||
      a.title.localeCompare(b.title)
    )
  })
  for (const t of sortedForIndex) {
    const blocks = topicBlocks(t.slug)
    for (const b of blocks) {
      if (b.type === 'proscons') {
        allProsCons.push({
          title: t.title,
          level: t.level,
          difficulty: (t.difficulty ?? 'Intermediate') as Difficulty,
          proscons: b,
        })
      }
    }
  }

  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Document
      title="Design Ladder — The Book"
      author="Design Ladder"
      subject="System Design, HLD, and LLD for interviews"
    >
      {/* COVER */}
      <Page size="A4" style={page.page}>
        <View style={page.coverWrap}>
          <Text style={page.coverEyebrow}>DESIGN LADDER</Text>
          <Text style={page.coverTitle}>System Design, HLD & LLD — the complete ladder</Text>
          <Text style={page.coverSub}>
            An opinionated curriculum. For every method, the real-world pros and cons — and the link to the
            next rung down. Learn the <Text style={{ fontFamily: 'Helvetica-Oblique' }}>why</Text> and the exact{' '}
            <Text style={{ fontFamily: 'Helvetica-Oblique' }}>how</Text> together.
          </Text>
          <Text style={page.coverSub}>
            Organized by difficulty across three tracks — System Design, High-Level Design, and
            Low-Level Design.
          </Text>
          <Text style={page.coverMeta}>Generated {today}</Text>
        </View>
      </Page>

      {/* TABLE OF CONTENTS */}
      <Page size="A4" style={page.page}>
        <Text style={page.tocTitle}>Contents</Text>
        <Text style={{ fontSize: 10, color: '#555', marginBottom: 14, lineHeight: 1.5 }}>
          Organized by difficulty. Each chapter notes its track — SD (the why), HLD (the how), LLD
          (the concrete).
        </Text>
        {DIFFICULTIES.map((d, idx) => (
          <View key={d}>
            <Text style={page.tocPart}>
              PART {romanize(idx + 1)} — {d.toUpperCase()}{' '}
              <Text style={{ color: '#888' }}>· {byDifficulty[d].length} chapters</Text>
            </Text>
            {byDifficulty[d].map((t) => (
              <TocRow key={t.slug} left={t.title} right={t.level} />
            ))}
          </View>
        ))}
        <Text style={page.tocPart}>APPENDIX</Text>
        <TocRow left="Interview Question Bank" />
        <TocRow left="Index of Pros & Cons" />
        <Footer pageLabel="Contents" />
      </Page>

      {/* PARTS BY DIFFICULTY */}
      {DIFFICULTIES.flatMap((d, idx) => [
        <PartCover
          key={`cover-${d}`}
          label={`PART ${romanize(idx + 1)}`}
          title={d}
          sub={DIFFICULTY_SUBTITLE[d]}
        />,
        ...byDifficulty[d].map((t) => (
          <ChapterPages
            key={t.slug}
            level={t.level}
            difficulty={d}
            title={t.title}
            summary={t.summary}
            blocks={topicBlocks(t.slug)}
          />
        )),
      ])}

      {/* APPENDIX — INTERVIEW BANK */}
      <PartCover label="APPENDIX A" title="Interview Question Bank" sub="Practice with rubrics" />
      {interviewQuestions.map((q) => (
        <InterviewChapter key={q.slug} title={q.title} prompt={q.prompt} rubric={q.rubric ?? []} />
      ))}

      {/* APPENDIX — PROS/CONS INDEX */}
      <Page size="A4" style={page.page}>
        <Text style={page.indexHeader}>Appendix B — Index of Pros & Cons</Text>
        <Text style={{ fontSize: 10, color: '#555', marginBottom: 12, lineHeight: 1.5 }}>
          Quick revision. Every tradeoff from every chapter, flat.
        </Text>
        {allProsCons.map((item, i) => (
          <View key={i} wrap={false}>
            <Text style={page.indexTopic}>
              {item.difficulty.toUpperCase()} · {item.level} · {item.title}
            </Text>
            {item.proscons.pros.map((p, j) => (
              <View key={`p${j}`} style={page.indexRow}>
                <Text style={[page.indexLabel, page.indexGood]}>PRO</Text>
                <Text style={page.indexText}>{p}</Text>
              </View>
            ))}
            {item.proscons.cons.map((c, j) => (
              <View key={`c${j}`} style={page.indexRow}>
                <Text style={[page.indexLabel, page.indexBad]}>CON</Text>
                <Text style={page.indexText}>{c}</Text>
              </View>
            ))}
          </View>
        ))}
        <Footer pageLabel="Index" />
      </Page>
    </Document>
  )
}

function romanize(n: number): string {
  return ['I', 'II', 'III', 'IV', 'V'][n - 1] ?? String(n)
}

function TocRow({ left, right }: { left: string; right?: string }) {
  return (
    <View style={page.tocRow}>
      <Text style={page.tocLeft}>{left}</Text>
      <View style={page.tocDot} />
      {right && <Text style={page.tocRight}>{right}</Text>}
    </View>
  )
}

function PartCover({ label, title, sub }: { label: string; title: string; sub: string }) {
  return (
    <Page size="A4" style={page.page}>
      <View style={page.partCover}>
        <Text style={page.partLabel}>{label}</Text>
        <Text style={page.partTitle}>{title}</Text>
        <Text style={page.partSub}>{sub}</Text>
      </View>
    </Page>
  )
}

function ChapterPages({
  level,
  difficulty,
  title,
  summary,
  blocks,
}: {
  level: string
  difficulty?: Difficulty
  title: string
  summary?: string
  blocks: ParsedBlock[]
}) {
  const eyebrow = difficulty
    ? `${difficulty.toUpperCase()}  ·  ${level}`
    : level
  return (
    <Page size="A4" style={page.page}>
      <View style={page.chapterHeader}>
        <Text style={page.chapterEyebrow}>{eyebrow}</Text>
        <Text style={page.chapterTitle}>{title}</Text>
        {summary && <Text style={page.chapterSummary}>{summary}</Text>}
      </View>
      <RenderBlocks blocks={blocks} keyPrefix={`c-${title}`} />
      <Footer pageLabel={title} />
    </Page>
  )
}

function InterviewChapter({
  title,
  prompt,
  rubric,
}: {
  title: string
  prompt: string
  rubric: string[]
}) {
  return (
    <Page size="A4" style={page.page}>
      <View style={page.chapterHeader}>
        <Text style={page.chapterEyebrow}>INTERVIEW</Text>
        <Text style={page.chapterTitle}>{title}</Text>
      </View>
      <Text style={bookStyles.h2}>Prompt</Text>
      <Text style={bookStyles.p}>{prompt}</Text>
      {rubric.length > 0 && (
        <>
          <Text style={bookStyles.h2}>Rubric</Text>
          <View style={bookStyles.ul}>
            {rubric.map((r, i) => (
              <View key={i} style={{ flexDirection: 'row', marginBottom: 2 }}>
                <Text style={bookStyles.li}>• </Text>
                <View style={{ flex: 1 }}>
                  <Text style={bookStyles.li}>{r}</Text>
                </View>
              </View>
            ))}
          </View>
        </>
      )}
      <Footer pageLabel={title} />
    </Page>
  )
}
