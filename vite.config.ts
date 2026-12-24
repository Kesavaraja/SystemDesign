import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import mdx from '@mdx-js/rollup'
import react from '@vitejs/plugin-react'
import remarkFrontmatter from 'remark-frontmatter'
import remarkGfm from 'remark-gfm'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import { defineConfig, type Plugin } from 'vite'

// Exposes every content/**/*.mdx file's raw source as a single virtual module,
// so the book PDF renderer can parse the untransformed MDX. The MDX plugin
// below claims .mdx files and ignores `?raw`, so we bypass it entirely.
function rawContentPlugin(): Plugin {
  const VIRTUAL_ID = 'virtual:raw-content'
  const RESOLVED_ID = `\0${VIRTUAL_ID}`
  const roots = [
    'content/sd',
    'content/hld',
    'content/lld',
    'content/interview',
    'content/interview-journeys',
    'content/war-stories',
    'content/estimation',
    'content/journey',
    'content/journey/chirp',
    'content/journey/drift',
    'content/journey/ledger',
  ]

  let contentDir: string

  function collect(): Record<string, string> {
    const out: Record<string, string> = {}
    for (const r of roots) {
      const dir = join(contentDir, r)
      let entries: string[] = []
      try {
        entries = readdirSync(dir)
      } catch {
        continue
      }
      for (const name of entries) {
        if (!name.endsWith('.mdx')) continue
        const abs = join(dir, name)
        const key = `/${r}/${name}`
        out[key] = readFileSync(abs, 'utf-8')
      }
    }
    return out
  }

  return {
    name: 'raw-content',
    configResolved(cfg) {
      contentDir = cfg.root
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      const data = collect()
      return `export default ${JSON.stringify(data)}`
    },
    handleHotUpdate({ file, server }) {
      if (file.includes('/content/') && file.endsWith('.mdx')) {
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) server.moduleGraph.invalidateModule(mod)
      }
    },
  }
}

const rawBase = process.env.VITE_BASE || '/'
const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

export default defineConfig({
  base,
  plugins: [
    rawContentPlugin(),
    mdx({
      remarkPlugins: [
        remarkGfm,
        remarkFrontmatter,
        [remarkMdxFrontmatter, { name: 'frontmatter' }],
      ],
      providerImportSource: '@mdx-js/react',
    }),
    react(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/node_modules[\\/](react|react-dom|react-router-dom|react-router|scheduler)[\\/]/.test(id)) {
            return 'react-core'
          }
          if (/node_modules[\\/](@mdx-js|hast|mdast|unified|remark|rehype|micromark|vfile)/.test(id)) {
            return 'mdx-runtime'
          }
          if (/node_modules[\\/](@react-pdf|pdfkit|fontkit)/.test(id)) {
            return 'pdf-vendor'
          }
          if (/node_modules[\\/]@anthropic-ai/.test(id)) {
            return 'anthropic-sdk'
          }
          if (/node_modules[\\/](zod|lucide-react)/.test(id)) {
            return 'ui-vendor'
          }
        },
      },
    },
  },
})
