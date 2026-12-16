interface HastNode {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

const productNames = [
  'Cherry Studio App',
  'Cherry Studio',
  'Visual Studio Code',
  'GitHub Actions',
  'Claude Code',
  'MacBook Pro',
]

const productPattern = new RegExp(`(?<![A-Za-z0-9_])(?:${productNames.join('|')})(?![A-Za-z0-9_])`, 'g')
const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' })
const hanWord = /^\p{Script=Han}+$/u
const terminalPunctuation = /^[。！？!?…」』）》】”’"'，、；：]*$/u

const PROSE_CONTAINERS = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'])
const LITERAL_CONTAINERS = new Set(['code', 'pre', 'kbd', 'samp', 'script', 'style'])
const MDX_NODE_TYPES = new Set([
  'mdxjsEsm',
  'mdxFlowExpression',
  'mdxTextExpression',
  'mdxJsxFlowElement',
  'mdxJsxTextElement',
])

interface ProtectedRange {
  start: number
  end: number
}

function chineseEnding(content: string): ProtectedRange | undefined {
  const end = content.trimEnd().length
  const segments = [...segmenter.segment(content.slice(0, end))]
  const index = segments.findLastIndex(segment => segment.isWordLike)
  const word = segments[index]
  if (!word || !hanWord.test(word.segment) || !terminalPunctuation.test(content.slice(word.index + word.segment.length, end)))
    return undefined

  let start = word.index
  const previous = segments[index - 1]
  if (word.segment.length === 1 && previous && hanWord.test(previous.segment) && previous.index + previous.segment.length === start)
    start = previous.index

  if (end - start < 2 || end - start > 8)
    return undefined

  return { start, end }
}

function mergeRanges(ranges: ProtectedRange[]): ProtectedRange[] {
  if (ranges.length <= 1)
    return ranges

  const sorted = [...ranges].sort((a, b) => a.start - b.start)
  const merged: ProtectedRange[] = [sorted[0]]

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i]
    const last = merged[merged.length - 1]
    if (current.start <= last.end)
      last.end = Math.max(last.end, current.end)

    else
      merged.push({ ...current })
  }

  return merged
}

function splitProtectedText(content: string, ending: boolean): HastNode[] {
  const ranges: ProtectedRange[] = [...content.matchAll(productPattern)]
    .map(match => ({ start: match.index, end: match.index + match[0].length }))

  const tail = ending ? chineseEnding(content) : undefined
  if (tail)
    ranges.push(tail)

  if (!ranges.length)
    return [{ type: 'text', value: content }]

  const merged = mergeRanges(ranges)
  const nodes: HastNode[] = []
  let position = 0

  for (const range of merged) {
    if (range.start > position)
      nodes.push({ type: 'text', value: content.slice(position, range.start) })

    nodes.push({
      type: 'element',
      tagName: 'span',
      properties: { className: ['typography-nowrap'] },
      children: [{ type: 'text', value: content.slice(range.start, range.end) }],
    })
    position = range.end
  }

  if (position < content.length)
    nodes.push({ type: 'text', value: content.slice(position) })

  return nodes
}

function findLastTextNode(node: HastNode): HastNode | undefined {
  if (MDX_NODE_TYPES.has(node.type))
    return undefined
  if (node.type === 'text')
    return node
  if (!node.children || (node.tagName && LITERAL_CONTAINERS.has(node.tagName)))
    return undefined

  for (let i = node.children.length - 1; i >= 0; i--) {
    const found = findLastTextNode(node.children[i])
    if (found)
      return found
  }
  return undefined
}

function visitNode(
  node: HastNode,
  inProse: boolean,
  inLiteral: boolean,
  lastTextNode: HastNode | undefined,
) {
  if (MDX_NODE_TYPES.has(node.type))
    return

  if (node.type === 'element' && node.tagName === 'a' && node.properties) {
    const href = typeof node.properties.href === 'string' ? node.properties.href : ''
    if (/^https?:\/\//.test(href)) {
      node.properties.target = '_blank'
      node.properties.rel = 'noopener noreferrer'
    }
  }

  if (!node.children?.length)
    return

  const nextInLiteral = inLiteral || (node.tagName ? LITERAL_CONTAINERS.has(node.tagName) : false)
  const isProseRoot = !inProse && Boolean(node.tagName && PROSE_CONTAINERS.has(node.tagName))
  const nextInProse = inProse || isProseRoot
  const effectiveLastText = isProseRoot ? findLastTextNode(node) : lastTextNode

  const nextChildren: HastNode[] = []
  for (const child of node.children) {
    if (MDX_NODE_TYPES.has(child.type)) {
      nextChildren.push(child)
    }
    else if (child.type === 'text' && nextInProse && !nextInLiteral && typeof child.value === 'string') {
      nextChildren.push(...splitProtectedText(child.value, child === effectiveLastText))
    }
    else {
      visitNode(child, nextInProse, nextInLiteral, effectiveLastText)
      nextChildren.push(child)
    }
  }

  node.children = nextChildren
}

export function rehypeTypography() {
  return (tree: HastNode) => {
    visitNode(tree, false, false, undefined)
  }
}
