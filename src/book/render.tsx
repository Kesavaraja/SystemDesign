import { StyleSheet, Text, View } from '@react-pdf/renderer'
import type { Node, Parent, RootContent } from 'mdast'
import type { ParsedBlock } from './parse'

// @react-pdf uses its own React renderer; standard React Fragment is fine.

const styles = StyleSheet.create({
  h1: { fontSize: 20, fontFamily: 'Helvetica-Bold', marginTop: 18, marginBottom: 8 },
  h2: { fontSize: 15, fontFamily: 'Helvetica-Bold', marginTop: 16, marginBottom: 6 },
  h3: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginTop: 12, marginBottom: 4 },
  p: { fontSize: 10.5, lineHeight: 1.55, marginBottom: 8, fontFamily: 'Helvetica' },
  li: { fontSize: 10.5, lineHeight: 1.55, marginBottom: 3, fontFamily: 'Helvetica' },
  ol: { marginLeft: 14, marginBottom: 8 },
  ul: { marginLeft: 14, marginBottom: 8 },
  code: { fontFamily: 'Courier', backgroundColor: '#f2f3f5', padding: 2 },
  codeBlock: {
    fontFamily: 'Courier',
    fontSize: 9,
    backgroundColor: '#f6f7f9',
    padding: 8,
    marginBottom: 10,
    lineHeight: 1.4,
  },
  blockquote: {
    borderLeftWidth: 2,
    borderLeftColor: '#5a7cd4',
    paddingLeft: 10,
    marginBottom: 10,
    color: '#444',
  },
  em: { fontFamily: 'Helvetica-Oblique' },
  strong: { fontFamily: 'Helvetica-Bold' },
  strongEm: { fontFamily: 'Helvetica-BoldOblique' },
  table: { marginBottom: 10, borderWidth: 0.5, borderColor: '#d7dae0' },
  tr: { flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: '#d7dae0' },
  trHead: { flexDirection: 'row', backgroundColor: '#eef1f6' },
  td: { flex: 1, padding: 4, fontSize: 9.5, fontFamily: 'Helvetica' },
  tdHead: { flex: 1, padding: 4, fontSize: 9.5, fontFamily: 'Helvetica-Bold' },
  link: { color: '#2f5fd3', textDecoration: 'underline' },
  hr: { borderTopWidth: 0.5, borderTopColor: '#d7dae0', marginVertical: 10 },
  // ProsCons box
  pcBox: {
    marginVertical: 10,
    borderWidth: 0.5,
    borderColor: '#d7dae0',
    padding: 10,
    backgroundColor: '#fafbfc',
  },
  pcRow: { flexDirection: 'row', gap: 12 },
  pcCol: { flex: 1 },
  pcHeading: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  pcGood: { color: '#1f8a53' },
  pcBad: { color: '#b8373f' },
  pcItem: {
    fontSize: 10,
    lineHeight: 1.45,
    marginBottom: 3,
    fontFamily: 'Helvetica',
  },
  pcRealWorld: {
    marginTop: 8,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: '#d7dae0',
    fontSize: 9.5,
    color: '#555',
    fontFamily: 'Helvetica-Oblique',
  },
})

interface InlineCtx {
  bold: boolean
  italic: boolean
}

function emphasisStyle(ctx: InlineCtx) {
  if (ctx.bold && ctx.italic) return styles.strongEm
  if (ctx.bold) return styles.strong
  if (ctx.italic) return styles.em
  return undefined
}

function renderInline(
  nodes: Node[] | undefined,
  keyPrefix = '',
  ctx: InlineCtx = { bold: false, italic: false },
): React.ReactNode[] {
  if (!nodes) return []
  return nodes.map((n, i) => renderInlineNode(n as RootContent, `${keyPrefix}-${i}`, ctx))
}

function renderInlineNode(node: RootContent, key: string, ctx: InlineCtx): React.ReactNode {
  switch (node.type) {
    case 'text':
      return <Text key={key}>{node.value}</Text>
    case 'strong': {
      const next = { ...ctx, bold: true }
      return (
        <Text key={key} style={emphasisStyle(next)}>
          {renderInline((node as Parent).children, key, next)}
        </Text>
      )
    }
    case 'emphasis': {
      const next = { ...ctx, italic: true }
      return (
        <Text key={key} style={emphasisStyle(next)}>
          {renderInline((node as Parent).children, key, next)}
        </Text>
      )
    }
    case 'inlineCode':
      return (
        <Text key={key} style={styles.code}>
          {node.value}
        </Text>
      )
    case 'link': {
      const href = node.url
      return (
        <Text key={key} style={styles.link}>
          {renderInline((node as Parent).children, key, ctx)}
          {' '}
          <Text style={{ color: '#888' }}>({href})</Text>
        </Text>
      )
    }
    case 'break':
      return <Text key={key}>{'\n'}</Text>
    default:
      if ('children' in node && Array.isArray((node as Parent).children)) {
        return <Text key={key}>{renderInline((node as Parent).children, key, ctx)}</Text>
      }
      if ('value' in node) {
        return <Text key={key}>{(node as { value?: string }).value ?? ''}</Text>
      }
      return null
  }
}

const EMPTY_CTX: InlineCtx = { bold: false, italic: false }

function renderBlockNode(
  node: RootContent,
  key: string,
  ctx: InlineCtx = EMPTY_CTX,
): React.ReactNode {
  switch (node.type) {
    case 'heading': {
      const style = node.depth === 1 ? styles.h1 : node.depth === 2 ? styles.h2 : styles.h3
      // Headings have their own bold family; don't cascade outer italic into them.
      return (
        <Text key={key} style={style}>
          {renderInline(node.children, key, EMPTY_CTX)}
        </Text>
      )
    }
    case 'paragraph':
      return (
        <Text key={key} style={[styles.p, ctx.italic ? styles.em : undefined]}>
          {renderInline(node.children, key, ctx)}
        </Text>
      )
    case 'list':
      return (
        <View key={key} style={node.ordered ? styles.ol : styles.ul}>
          {node.children.map((item, i) => (
            <View key={`${key}-i${i}`} style={{ flexDirection: 'row', marginBottom: 2 }}>
              <Text style={[styles.li, ctx.italic ? styles.em : undefined]}>
                {node.ordered ? `${i + 1}. ` : '• '}
              </Text>
              <View style={{ flex: 1 }}>
                {item.children.map((c, j) =>
                  renderBlockNode(c as RootContent, `${key}-i${i}-${j}`, ctx),
                )}
              </View>
            </View>
          ))}
        </View>
      )
    case 'code':
      return (
        <View key={key} style={styles.codeBlock} wrap>
          <Text>{node.value}</Text>
        </View>
      )
    case 'blockquote': {
      const next: InlineCtx = { ...ctx, italic: true }
      return (
        <View key={key} style={styles.blockquote}>
          {node.children.map((c, i) => renderBlockNode(c as RootContent, `${key}-q${i}`, next))}
        </View>
      )
    }
    case 'thematicBreak':
      return <View key={key} style={styles.hr} />
    case 'table': {
      const rows = node.children
      return (
        <View key={key} style={styles.table}>
          {rows.map((row, ri) => {
            const isHead = ri === 0
            return (
              <View key={`${key}-r${ri}`} style={isHead ? styles.trHead : styles.tr}>
                {row.children.map((cell, ci) => (
                  <Text key={`${key}-r${ri}-c${ci}`} style={isHead ? styles.tdHead : styles.td}>
                    {renderInline(cell.children, `${key}-r${ri}-c${ci}`, ctx)}
                  </Text>
                ))}
              </View>
            )
          })}
        </View>
      )
    }
    default:
      if ('children' in node && Array.isArray((node as Parent).children)) {
        return (
          <View key={key}>
            {(node as Parent).children.map((c, i) =>
              renderBlockNode(c as RootContent, `${key}-${i}`, ctx),
            )}
          </View>
        )
      }
      return null
  }
}

export function RenderBlocks({ blocks, keyPrefix }: { blocks: ParsedBlock[]; keyPrefix: string }) {
  return (
    <>
      {blocks.map((b, i) => {
        const k = `${keyPrefix}-b${i}`
        if (b.type === 'md') {
          return (
            <View key={k}>
              {b.tree.children.map((c, j) => renderBlockNode(c, `${k}-${j}`))}
            </View>
          )
        }
        return <ProsConsBox key={k} pros={b.pros} cons={b.cons} realWorld={b.realWorld} />
      })}
    </>
  )
}

function ProsConsBox({ pros, cons, realWorld }: { pros: string[]; cons: string[]; realWorld?: string }) {
  return (
    <View style={styles.pcBox} wrap={false}>
      <View style={styles.pcRow}>
        <View style={styles.pcCol}>
          <Text style={[styles.pcHeading, styles.pcGood]}>PROS</Text>
          {pros.map((p, i) => (
            <Text key={i} style={styles.pcItem}>
              • {p}
            </Text>
          ))}
        </View>
        <View style={styles.pcCol}>
          <Text style={[styles.pcHeading, styles.pcBad]}>CONS</Text>
          {cons.map((c, i) => (
            <Text key={i} style={styles.pcItem}>
              • {c}
            </Text>
          ))}
        </View>
      </View>
      {realWorld && <Text style={styles.pcRealWorld}>Real world: {realWorld}</Text>}
    </View>
  )
}

export { styles as bookStyles }
