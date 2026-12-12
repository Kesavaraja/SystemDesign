export function EndOfPartCheck({ question }: { question: string }) {
  return (
    <section className="mt-12 rounded-lg border border-border/40 bg-muted/5 px-5 py-4">
      <p className="mb-2 text-xs uppercase tracking-widest text-muted/70">Pause here</p>
      <p className="text-base italic leading-relaxed text-muted">{question}</p>
    </section>
  )
}
