// Converts an Anki tab-separated export into cards/level-N.json.
// Usage: node scripts/import-anki.mjs <path-to-anki-export.txt>
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const FIELD_COUNT = 4
const MAX_LEVEL = 3
const ID_HASH_LENGTH = 8
const LEVEL_FILE_PATTERN = /^level-\d+\.json$/
const ANSWER_LINE_BREAK = '<br>'
const LEVEL_PATTERN = /^L(\d)$/
const OUTPUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'cards')

const decodeEntities = (text) =>
  text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')

const parseLine = (line, lineNumber) => {
  const fields = line.split('\t')
  if (fields.length !== FIELD_COUNT) {
    throw new Error(`line ${lineNumber}: expected ${FIELD_COUNT} fields, got ${fields.length}`)
  }
  const [question, answerHtml, tags] = fields
  // Tags look like "memory csharp L2": the first non-level tag is the topic.
  const tagList = tags.trim().split(/\s+/)
  const topic = tagList.find((tag) => !LEVEL_PATTERN.test(tag))
  const levelMatch = tagList.map((tag) => LEVEL_PATTERN.exec(tag)).find(Boolean)
  if (!topic || !levelMatch || Number(levelMatch[1]) > MAX_LEVEL) {
    throw new Error(`line ${lineNumber}: tags need a topic and "L0".."L${MAX_LEVEL}", got "${tags}"`)
  }
  return {
    topic,
    level: Number(levelMatch[1]),
    question: decodeEntities(question.trim()),
    answer: answerHtml.split(ANSWER_LINE_BREAK).map((part) => decodeEntities(part.trim())),
  }
}

// Ids come from the question text, so adding or removing other cards never shifts them
// and saved progress stays attached to the same question.
const stableId = (card) => {
  const hash = createHash('sha1').update(card.question).digest('hex').slice(0, ID_HASH_LENGTH)
  return `${card.topic}-${hash}`
}

const withIds = (cards) => {
  const seen = new Set()
  return cards.map((card) => {
    const id = stableId(card)
    if (seen.has(id)) {
      throw new Error(`duplicate question: ${card.question}`)
    }
    seen.add(id)
    return { id, ...card }
  })
}

const removeStaleLevelFiles = () => {
  for (const name of readdirSync(OUTPUT_DIR)) {
    if (LEVEL_FILE_PATTERN.test(name)) {
      rmSync(join(OUTPUT_DIR, name))
    }
  }
}

const main = () => {
  const sourcePath = process.argv[2]
  if (!sourcePath) {
    throw new Error('usage: node scripts/import-anki.mjs <path-to-anki-export.txt>')
  }
  const lines = readFileSync(sourcePath, 'utf8').split('\n')
  const parsed = lines
    .map((line, index) => ({ line, lineNumber: index + 1 }))
    .filter(({ line }) => line.trim() !== '' && !line.startsWith('#'))
    .map(({ line, lineNumber }) => parseLine(line, lineNumber))
  const cards = withIds(parsed)

  mkdirSync(OUTPUT_DIR, { recursive: true })
  removeStaleLevelFiles()
  const levels = [...new Set(cards.map((card) => card.level))].sort()
  for (const level of levels) {
    const levelCards = cards.filter((card) => card.level === level)
    const outputPath = join(OUTPUT_DIR, `level-${level}.json`)
    writeFileSync(outputPath, `${JSON.stringify(levelCards, null, 2)}\n`)
    console.log(`${outputPath}: ${levelCards.length} cards`)
  }
}

main()
