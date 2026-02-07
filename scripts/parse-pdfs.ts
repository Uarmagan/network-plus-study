#!/usr/bin/env npx tsx
/**
 * PDF Question Parser for Network+ N10-009 Study App
 * 
 * Extracts questions from 10 PDF dumps, parses them into structured JSON,
 * deduplicates by question text similarity, and maps to exam topics.
 */

import { execSync } from 'child_process'
import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// ── Types ───────────────────────────────────────────────────────────
interface RawQuestion {
  source: string
  questionNum: number
  topic: string          // "1", "2", "3", etc (domain level from PDFs)
  questionText: string
  choices: string[]
  answerLetters: string  // "C" or "CD" or "AE" etc
  explanation: string
  isSimulation: boolean
}

interface ParsedQuestion {
  id: string
  question: string
  type: 'single' | 'multiple'
  choices: string[]
  correctAnswers: number[]  // 0-indexed
  explanation: string
  topic: string             // mapped to domain "1.0", "2.0" etc
  corrected: boolean
  correctionNote: string | null
  source: string
}

// ── PDF Text Extraction ─────────────────────────────────────────────
function extractText(pdfPath: string): string {
  try {
    return execSync(`pdftotext "${pdfPath}" -`, { maxBuffer: 10 * 1024 * 1024 }).toString()
  } catch {
    console.error(`Failed to extract text from ${pdfPath}`)
    return ''
  }
}

// ── Question Parser ─────────────────────────────────────────────────
function parseQuestions(text: string, source: string): RawQuestion[] {
  const questions: RawQuestion[] = []
  
  // Split on NEW QUESTION markers
  const parts = text.split(/NEW QUESTION\s+(\d+)\s*\n/)
  
  for (let i = 1; i < parts.length; i += 2) {
    const questionNum = parseInt(parts[i], 10)
    const block = parts[i + 1]
    if (!block) continue

    // Extract topic - handles both "(Exam Topic X)" and "(Topic X)"
    const topicMatch = block.match(/[-–]\s*\(?(?:Exam\s+)?Topic\s+(\d+)\)?/i)
    const topic = topicMatch ? topicMatch[1] : '0'

    // Check if simulation
    const isSimulation = /SIMULATION/i.test(block.substring(0, 50))
    
    // Remove topic line and SIMULATION marker to get clean question text
    let cleanBlock = block
      .replace(/^[-–]\s*\(?(?:Exam\s+)?Topic\s+\d+\)?\s*\n?/im, '')
      .replace(/^SIMULATION\s*[-–]?\s*\(?(?:Exam\s+)?Topic\s+\d+\)?\s*\n?/im, '')
      .trim()
    
    // Split at "Answer:" line
    const answerSplit = cleanBlock.split(/\nAnswer:\s*/m)
    if (answerSplit.length < 2) continue
    
    const questionAndChoices = answerSplit[0].trim()
    const answerAndExplanation = answerSplit[1].trim()

    // Extract answer letters
    const answerLetters = answerAndExplanation.match(/^([A-F]+)/)?.[1] ?? ''
    if (!answerLetters) continue

    // Extract explanation
    const explanationMatch = answerAndExplanation.match(/\nExplanation[:\s]*([\s\S]*?)(?=\n\n|$)/i)
    let explanation = ''
    if (explanationMatch) {
      explanation = explanationMatch[1]
        .replace(/https?:\/\/\S+/g, '') // Remove URLs
        .replace(/\?\s*/g, '')           // Remove stray question marks from formatting
        .replace(/References?:?\s*$/gm, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
    }

    // Parse question text and choices
    // Choices are lines starting with A. B. C. D. E. F.
    const choiceRegex = /^([A-F])\.\s+(.+?)$/gm
    const choices: string[] = []
    const choiceLetters: string[] = []
    let match: RegExpExecArray | null
    
    // Find where choices start
    const firstChoiceMatch = questionAndChoices.match(/^A\.\s+/m)
    if (!firstChoiceMatch) continue
    
    const choiceStartIdx = questionAndChoices.indexOf(firstChoiceMatch[0])
    const questionText = questionAndChoices.substring(0, choiceStartIdx).trim()
    const choicesText = questionAndChoices.substring(choiceStartIdx)
    
    // Parse each choice - handle multiline choices
    const choiceLines = choicesText.split(/^(?=[A-F]\.\s+)/m)
    for (const line of choiceLines) {
      const cm = line.match(/^([A-F])\.\s+([\s\S]+)/)
      if (cm) {
        choiceLetters.push(cm[1])
        choices.push(cm[2].replace(/\n/g, ' ').trim())
      }
    }

    if (choices.length < 2 || !questionText) continue

    questions.push({
      source,
      questionNum,
      topic,
      questionText: questionText.replace(/\n/g, ' ').replace(/\s{2,}/g, ' ').trim(),
      choices,
      answerLetters,
      explanation: explanation.replace(/\n/g, ' ').replace(/\s{2,}/g, ' ').trim(),
      isSimulation,
    })
  }

  return questions
}

// ── Answer letter to index mapping ──────────────────────────────────
function answerToIndices(letters: string): number[] {
  return letters.split('').map(l => l.charCodeAt(0) - 65) // A=0, B=1, C=2...
}

// ── Deduplication ───────────────────────────────────────────────────
function normalizeForDedup(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function deduplicateQuestions(questions: RawQuestion[]): RawQuestion[] {
  const seen = new Map<string, RawQuestion>()
  let dupeCount = 0
  
  for (const q of questions) {
    const key = normalizeForDedup(q.questionText)
    // Keep the one with longer explanation
    if (seen.has(key)) {
      dupeCount++
      const existing = seen.get(key)!
      if (q.explanation.length > existing.explanation.length) {
        seen.set(key, q)
      }
    } else {
      seen.set(key, q)
    }
  }
  
  console.log(`  Dedup: ${questions.length} → ${seen.size} (removed ${dupeCount} duplicates)`)
  return Array.from(seen.values())
}

// ── Map to N10-009 domains ──────────────────────────────────────────
// PDFs only have domain-level topics (1-5). We'll use "X.0" as a catch-all
// sub-topic since we can't reliably auto-classify to specific sub-topics.
function mapToDomain(rawTopic: string): string {
  const num = parseInt(rawTopic, 10)
  if (num >= 1 && num <= 5) return `${num}.0`
  return '1.0' // fallback
}

// ── Main ────────────────────────────────────────────────────────────
function main() {
  const pdfDir = join(__dirname, '..', 'pdfs')
  const outDir = join(__dirname, '..', 'src', 'data')
  
  const pdfFiles = readdirSync(pdfDir)
    .filter(f => f.endsWith('.pdf'))
    .sort((a, b) => {
      const numA = parseInt(a.match(/\d+/)?.[0] ?? '0', 10)
      const numB = parseInt(b.match(/\d+/)?.[0] ?? '0', 10)
      return numA - numB
    })

  console.log(`Found ${pdfFiles.length} PDFs\n`)

  let allRaw: RawQuestion[] = []

  for (const file of pdfFiles) {
    console.log(`Processing ${file}...`)
    const text = extractText(join(pdfDir, file))
    const questions = parseQuestions(text, file)
    const mcQuestions = questions.filter(q => !q.isSimulation)
    console.log(`  Extracted: ${questions.length} total, ${mcQuestions.length} MC (skipped ${questions.length - mcQuestions.length} simulations)`)
    allRaw.push(...mcQuestions)
  }

  console.log(`\nTotal raw MC questions: ${allRaw.length}`)
  
  // Deduplicate
  const unique = deduplicateQuestions(allRaw)
  
  // Convert to app format
  const parsed: ParsedQuestion[] = unique.map((q, i) => {
    const indices = answerToIndices(q.answerLetters)
    // Validate indices are within choice range
    const validIndices = indices.filter(idx => idx >= 0 && idx < q.choices.length)
    
    return {
      id: `pdf-${String(i + 1).padStart(4, '0')}`,
      question: q.questionText,
      type: validIndices.length > 1 ? 'multiple' : 'single',
      choices: q.choices,
      correctAnswers: validIndices,
      explanation: q.explanation || 'No explanation provided.',
      topic: mapToDomain(q.topic),
      corrected: false,
      correctionNote: null,
      source: q.source,
    }
  })

  // Stats
  const byDomain = new Map<string, number>()
  const byType = { single: 0, multiple: 0 }
  for (const q of parsed) {
    byDomain.set(q.topic, (byDomain.get(q.topic) ?? 0) + 1)
    byType[q.type]++
  }

  console.log(`\n=== Final Results ===`)
  console.log(`Total unique questions: ${parsed.length}`)
  console.log(`Single choice: ${byType.single}`)
  console.log(`Multiple choice: ${byType.multiple}`)
  console.log(`\nBy domain:`)
  for (const [domain, count] of [...byDomain.entries()].sort()) {
    console.log(`  Domain ${domain}: ${count}`)
  }

  // Write output
  const outPath = join(outDir, 'pdf-questions.ts')
  const tsContent = `// Auto-generated from PDF dumps — ${new Date().toISOString().split('T')[0]}
// ${parsed.length} unique questions from ${pdfFiles.length} PDFs
import type { Question } from '../types'

export const pdfQuestions: Question[] = ${JSON.stringify(
    parsed.map(({ source, ...rest }) => rest),
    null,
    2
  ).replace(/"(\w+)":/g, '$1:')}
`

  writeFileSync(outPath, tsContent)
  console.log(`\nWritten to ${outPath}`)

  // Also write a JSON for inspection
  const jsonPath = join(outDir, 'pdf-questions.json')
  writeFileSync(jsonPath, JSON.stringify(parsed, null, 2))
  console.log(`JSON backup at ${jsonPath}`)
}

main()
