import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Calculator,
  Layers,
  Moon,
  Repeat,
  Search,
  Settings as SettingsIcon,
  Sun,
  Timer,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { getTheme, toggleTheme } from './theme'
import { KeyboardHelp } from './KeyboardHelp'
import { GlobalSearch } from './GlobalSearch'

function SearchButton() {
  return (
    <button
      type="button"
      aria-label="Open search"
      onClick={() => window.dispatchEvent(new Event('designladder:openSearch'))}
      className="flex items-center gap-1.5 rounded-md border border-border/50 px-2 py-1.5 text-xs text-muted/80 transition hover:border-accent hover:text-accent"
    >
      <Search size={13} />
      <span className="hidden sm:inline">Search</span>
      <kbd className="ml-1 hidden rounded border border-border/60 px-1 text-[10px] text-muted/60 sm:inline">⌘K</kbd>
    </button>
  )
}

function ThemeButton() {
  const [theme, setT] = useState(getTheme())
  return (
    <button
      type="button"
      className="btn !px-2 !py-2"
      aria-label="Toggle theme"
      onClick={() => setT(toggleTheme())}
    >
      {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

export function Layout() {
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-md px-3 py-1.5 text-sm font-medium transition ${
      isActive ? 'bg-accentSoft text-text' : 'text-muted hover:text-text'
    }`

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-20 border-b border-border/40 bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <Link to="/" className="flex items-center gap-2 font-semibold text-text no-underline hover:no-underline">
            <Layers size={20} className="text-accent" />
            <span>Design Ladder</span>
          </Link>
          <nav className="hidden flex-1 items-center gap-1 lg:flex">
            <NavLink to="/start" className={linkCls}>
              Start
            </NavLink>
            <NavLink to="/curriculum" className={linkCls}>
              Curriculum
            </NavLink>
            <NavLink to="/flash" className={linkCls}>
              <Repeat size={14} className="mr-1 inline" />
              Flashcards
            </NavLink>
            <NavLink to="/estimate" className={linkCls}>
              <Calculator size={14} className="mr-1 inline" />
              Estimation
            </NavLink>
            <NavLink to="/interview" className={linkCls}>
              Interviews
            </NavLink>
            <NavLink to="/mock" className={linkCls}>
              <Timer size={14} className="mr-1 inline" />
              Mock
            </NavLink>
            <NavLink to="/stories" className={linkCls}>
              <AlertTriangle size={14} className="mr-1 inline" />
              War stories
            </NavLink>
            <NavLink to="/journeys" className={linkCls}>
              <BookMarked size={14} className="mr-1 inline" />
              Journeys
            </NavLink>
            <NavLink to="/tutor" className={linkCls}>
              Tutor
            </NavLink>
            <NavLink to="/book" className={linkCls}>
              Book
            </NavLink>
          </nav>
          <div className="flex items-center gap-2">
            <SearchButton />
            <Link to="/book" className="btn-primary hidden sm:inline-flex">
              <BookOpen size={16} />
              Download Book
            </Link>
            <Link to="/settings" aria-label="Settings" className="btn !px-2 !py-2">
              <SettingsIcon size={16} />
            </Link>
            <ThemeButton />
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-border/40 px-5 py-2 lg:hidden">
          <NavLink to="/start" className={linkCls}>
            Start
          </NavLink>
          <NavLink to="/curriculum" className={linkCls}>
            Curriculum
          </NavLink>
          <NavLink to="/flash" className={linkCls}>
            Flash
          </NavLink>
          <NavLink to="/estimate" className={linkCls}>
            Estimate
          </NavLink>
          <NavLink to="/interview" className={linkCls}>
            Interviews
          </NavLink>
          <NavLink to="/mock" className={linkCls}>
            Mock
          </NavLink>
          <NavLink to="/stories" className={linkCls}>
            Stories
          </NavLink>
          <NavLink to="/journeys" className={linkCls}>
            Journeys
          </NavLink>
          <NavLink to="/tutor" className={linkCls}>
            Tutor
          </NavLink>
          <NavLink to="/book" className={linkCls}>
            Book
          </NavLink>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-border/40 py-8 text-xs text-muted/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5">
          <span>Learn, master, leave with the book. No accounts, no tracking, no backend.</span>
          <span className="flex gap-4">
            <Link to="/glossary" className="hover:text-accent">Glossary</Link>
            <Link to="/topics" className="hover:text-accent">All topics</Link>
            <Link to="/journeys/characters" className="hover:text-accent">Characters</Link>
          </span>
        </div>
      </footer>

      <GlobalSearch />
      <KeyboardHelp />
    </div>
  )
}
