import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { MDXProvider } from './components/MDXProvider'
import { ScrollToTop } from './components/ScrollToTop'
import { CurriculumPage } from './routes/CurriculumPage'
import { Home } from './routes/Home'
import { InterviewIndex } from './routes/InterviewIndex'
import { InterviewPage } from './routes/InterviewPage'
import { TopicPage } from './routes/TopicPage'

// Code-split heavy routes
const BookPage = lazy(() => import('./routes/BookPage').then((m) => ({ default: m.BookPage })))
const TutorPage = lazy(() => import('./routes/TutorPage').then((m) => ({ default: m.TutorPage })))
const SettingsPage = lazy(() => import('./routes/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const FlashPage = lazy(() => import('./routes/FlashPage').then((m) => ({ default: m.FlashPage })))
const EstimateIndex = lazy(() => import('./routes/EstimateIndex').then((m) => ({ default: m.EstimateIndex })))
const EstimatePage = lazy(() => import('./routes/EstimatePage').then((m) => ({ default: m.EstimatePage })))
const MockIndex = lazy(() => import('./routes/MockIndex').then((m) => ({ default: m.MockIndex })))
const MockPage = lazy(() => import('./routes/MockPage').then((m) => ({ default: m.MockPage })))
const WarStoriesIndex = lazy(() =>
  import('./routes/WarStoriesIndex').then((m) => ({ default: m.WarStoriesIndex })),
)
const WarStoryPage = lazy(() => import('./routes/WarStoryPage').then((m) => ({ default: m.WarStoryPage })))
const JourneyIndex = lazy(() =>
  import('./routes/JourneyIndex').then((m) => ({ default: m.JourneyIndex })),
)
const JourneyPage = lazy(() =>
  import('./routes/JourneyPage').then((m) => ({ default: m.JourneyPage })),
)
const JourneyPartPage = lazy(() =>
  import('./routes/JourneyPartPage').then((m) => ({ default: m.JourneyPartPage })),
)
const InterviewJourneysIndex = lazy(() =>
  import('./routes/InterviewJourneysIndex').then((m) => ({ default: m.InterviewJourneysIndex })),
)
const InterviewJourneyExercisePage = lazy(() =>
  import('./routes/InterviewJourneyExercisePage').then((m) => ({
    default: m.InterviewJourneyExercisePage,
  })),
)
const StartHerePage = lazy(() =>
  import('./routes/StartHerePage').then((m) => ({ default: m.StartHerePage })),
)
const CharactersPage = lazy(() =>
  import('./routes/CharactersPage').then((m) => ({ default: m.CharactersPage })),
)
const GlossaryPage = lazy(() =>
  import('./routes/GlossaryPage').then((m) => ({ default: m.GlossaryPage })),
)
const TopicsIndexPage = lazy(() =>
  import('./routes/TopicsIndexPage').then((m) => ({ default: m.TopicsIndexPage })),
)
const EvaluatePage = lazy(() =>
  import('./routes/EvaluatePage').then((m) => ({ default: m.EvaluatePage })),
)
const EvaluateSessionPage = lazy(() =>
  import('./routes/EvaluateSessionPage').then((m) => ({ default: m.EvaluateSessionPage })),
)
const EvaluateAreaPage = lazy(() =>
  import('./routes/EvaluateAreaPage').then((m) => ({ default: m.EvaluateAreaPage })),
)
const EvaluateDesignIndex = lazy(() =>
  import('./routes/EvaluateDesignIndex').then((m) => ({ default: m.EvaluateDesignIndex })),
)
const EvaluateDesignPage = lazy(() =>
  import('./routes/EvaluateDesignPage').then((m) => ({ default: m.EvaluateDesignPage })),
)
const EvaluatePlanPage = lazy(() =>
  import('./routes/EvaluatePlanPage').then((m) => ({ default: m.EvaluatePlanPage })),
)
const EvaluateHistoryPage = lazy(() =>
  import('./routes/EvaluateHistoryPage').then((m) => ({ default: m.EvaluateHistoryPage })),
)
const NotFoundPage = lazy(() =>
  import('./routes/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
)

const PageFallback = () => (
  <div className="py-16 text-center text-sm text-muted">Loading…</div>
)

export default function App() {
  return (
    <MDXProvider>
      <ScrollToTop />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/start" element={<StartHerePage />} />
            <Route path="/curriculum" element={<CurriculumPage />} />
            <Route path="/topics" element={<TopicsIndexPage />} />
            <Route path="/glossary" element={<GlossaryPage />} />
            <Route path="/topic/:slug" element={<TopicPage />} />
            <Route path="/interview" element={<InterviewIndex />} />
            <Route path="/interview/journeys" element={<InterviewJourneysIndex />} />
            <Route path="/interview/journeys/:slug" element={<InterviewJourneyExercisePage />} />
            <Route path="/interview/:slug" element={<InterviewPage />} />
            <Route path="/evaluate" element={<EvaluatePage />} />
            <Route path="/evaluate/session/:id" element={<EvaluateSessionPage />} />
            <Route path="/evaluate/area/:area" element={<EvaluateAreaPage />} />
            <Route path="/evaluate/design" element={<EvaluateDesignIndex />} />
            <Route path="/evaluate/design/:slug" element={<EvaluateDesignPage />} />
            <Route path="/evaluate/plan" element={<EvaluatePlanPage />} />
            <Route path="/evaluate/history" element={<EvaluateHistoryPage />} />
            <Route path="/flash" element={<FlashPage />} />
            <Route path="/estimate" element={<EstimateIndex />} />
            <Route path="/estimate/:slug" element={<EstimatePage />} />
            <Route path="/mock" element={<MockIndex />} />
            <Route path="/mock/:slug" element={<MockPage />} />
            <Route path="/stories" element={<WarStoriesIndex />} />
            <Route path="/story/:slug" element={<WarStoryPage />} />
            <Route path="/journeys" element={<JourneyIndex />} />
            <Route path="/journeys/characters" element={<CharactersPage />} />
            <Route path="/journey/:slug" element={<JourneyPage />} />
            <Route path="/journey/:slug/:partSlug" element={<JourneyPartPage />} />
            <Route path="/tutor" element={<TutorPage />} />
            <Route path="/book" element={<BookPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </MDXProvider>
  )
}
