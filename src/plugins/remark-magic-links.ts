interface MdastNode {
  type: string
  value?: string
  url?: string
  children?: MdastNode[]
}

const MAGIC_LINKS: Record<string, string> = {
  'CherryStudio': 'https://github.com/CherryHQ/cherry-studio',
  'Leetcode-master': 'https://github.com/youngyangyang04/leetcode-master',
  'CS-base': 'https://github.com/xiaolincoder/CS-Base',
  'Leetcode-extension': 'https://github.com/ccagml/leetcode-extension',
  'scratch': 'https://github.com/erictli/scratch',
  'OpenCLI': 'https://github.com/jackwener/OpenCLI',
  'BewlyBewly': 'https://github.com/BewlyBewly/BewlyBewly',
}

const MAGIC_LINK_PATTERN = new RegExp(
  `\\{(${Object.keys(MAGIC_LINKS).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\}`,
  'g',
)

function expandMagicLinks(text: string): MdastNode[] {
  const matches = [...text.matchAll(MAGIC_LINK_PATTERN)]
  if (!matches.length)
    return [{ type: 'text', value: text }]

  const nodes: MdastNode[] = []
  let position = 0

  for (const match of matches) {
    const key = match[1]
    const url = MAGIC_LINKS[key]
    const index = match.index ?? 0

    if (index > position)
      nodes.push({ type: 'text', value: text.slice(position, index) })

    nodes.push({
      type: 'link',
      url,
      children: [{ type: 'text', value: key }],
    })
    position = index + match[0].length
  }

  if (position < text.length)
    nodes.push({ type: 'text', value: text.slice(position) })

  return nodes
}

function transformNode(node: MdastNode) {
  if (!node.children?.length)
    return

  const nextChildren: MdastNode[] = []
  for (const child of node.children) {
    if (child.type === 'html' && typeof child.value === 'string') {
      const trimmed = child.value.trim()
      if (/^<script\b/i.test(trimmed) && trimmed.includes('recapData'))
        continue

      if (/^<RecapPoster\b/i.test(trimmed)) {
        nextChildren.push({
          type: 'html',
          value: '<div class="recap-placeholder">Annual Recap Poster — migrating in Phase 4</div>',
        })
        continue
      }
    }

    if (child.type === 'text' && typeof child.value === 'string') {
      nextChildren.push(...expandMagicLinks(child.value))
      continue
    }

    if (child.type !== 'code' && child.type !== 'inlineCode')
      transformNode(child)

    nextChildren.push(child)
  }

  node.children = nextChildren
}

export function remarkMagicLinks() {
  return (tree: MdastNode) => {
    transformNode(tree)
  }
}
