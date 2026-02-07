# Network+ Study App — Full Spec

## Overview
A web-based study app for CompTIA Network+ (N10-009) exam prep. Built for Vijay, a cybersecurity master's student with 3 weeks until his exam.

## Core Requirements

### 1. Syllabus-Based Topic Selection
The home screen shows the CompTIA Network+ N10-009 syllabus organized by domains and sub-topics:

**Domain 1: Networking Concepts (23%)**
- 1.1 Compare and contrast OSI model layers
- 1.2 Compare and contrast common networking hardware
- 1.3 Compare and contrast protocols and port numbers
- 1.4 Explain common networking services
- 1.5 Compare and contrast transmission media and transceivers
- 1.6 Compare and contrast network topologies, architectures, and types
- 1.7 Given a scenario, use appropriate IPv4 network addressing
- 1.8 Summarize evolving networking technologies

**Domain 2: Network Implementation (20%)**
- 2.1 Explain characteristics of routing technologies
- 2.2 Given a scenario, configure switching technologies
- 2.3 Given a scenario, select and configure wireless technologies
- 2.4 Explain the purpose of network services

**Domain 3: Network Operations (18%)**
- 3.1 Explain the purpose of organizational processes and procedures
- 3.2 Given a scenario, use network monitoring technologies
- 3.3 Explain disaster recovery and business continuity concepts
- 3.4 Given a scenario, implement network hardening techniques

**Domain 4: Network Security (17%)**
- 4.1 Explain common security concepts
- 4.2 Compare and contrast common network vulnerabilities
- 4.3 Given a scenario, apply network hardening techniques
- 4.4 Compare and contrast remote access methods and security implications
- 4.5 Explain the importance of physical security

**Domain 5: Network Troubleshooting (22%)**
- 5.1 Explain the troubleshooting methodology
- 5.2 Given a scenario, troubleshoot common cabling problems
- 5.3 Given a scenario, troubleshoot common wireless connectivity issues
- 5.4 Given a scenario, troubleshoot common network service issues
- 5.5 Given a scenario, troubleshoot common network operations issues

### 2. Question Types
- **Single choice** — Pick one correct answer (radio buttons)
- **Multiple choice (select all that apply)** — Pick all correct answers (checkboxes)
- **NO performance-based or interactive questions** — Multiple choice only

### 3. Quiz Mode
When user clicks a topic:
- Show questions one at a time related to that topic
- Also include questions that REQUIRE knowledge of the topic to answer (cross-topic)
- After answering, show:
  - Whether they got it right/wrong
  - The correct answer highlighted
  - The explanation
  - If the answer/explanation was AI-corrected, show a note about what was changed
- "Next" button to continue
- Can exit quiz at any time, progress is saved

### 4. Spaced Repetition
- Track per-question: times_seen, times_correct, last_seen timestamp
- Priority algorithm: questions answered incorrectly come up more often
- Within a topic quiz, order questions by priority (weakest first)
- Questions never seen get medium priority (between wrong and mastered)

### 5. Progress Tracking
- Per-topic: questions attempted, success rate, mastery level
- Per-domain: aggregate progress
- Overall: total questions, overall accuracy, study streak
- Visual progress bars on the topic selection screen
- Color coding: red (< 50%), yellow (50-79%), green (80%+)

### 6. Data Storage
- All progress stored in **localStorage** (no backend)
- Question bank loaded from local JSON file(s)
- Export/import progress as JSON (backup feature)

### 7. PDF Import Pipeline (Build the infrastructure, leave processing for later)
- A `/import` page or utility script
- Accepts PDF files
- Extracts text (handle both text-based and scanned PDFs)
- AI parses extracted text into structured question format:
  ```json
  {
    "id": "q001",
    "question": "Which of the following...",
    "type": "single" | "multiple",
    "choices": ["A. ...", "B. ...", "C. ...", "D. ..."],
    "correctAnswers": [0],
    "explanation": "The correct answer is A because...",
    "topic": "1.3",
    "corrected": false,
    "correctionNote": null
  }
  ```
- For now, include ~20-30 sample/demo questions hardcoded so the app is functional and demonstrable

## Tech Stack
- **React 18+** with Vite
- **Tailwind CSS** for styling
- **localStorage** for persistence
- **No backend** — fully client-side
- **TypeScript**

## UI/UX Guidelines
- Clean, modern, dark mode by default (easy on the eyes for long study sessions)
- Mobile-responsive (Vijay might study on his phone)
- Large tap targets for mobile
- Keyboard shortcuts for desktop (1-4 for answers, Enter to continue)
- Progress feels motivating, not punishing
- Show "mastery" badges when a topic hits 80%+ accuracy

## File Structure
```
network-plus-study/
├── src/
│   ├── components/
│   │   ├── TopicList.tsx        # Syllabus tree with progress
│   │   ├── Quiz.tsx             # Quiz mode
│   │   ├── QuestionCard.tsx     # Individual question display
│   │   ├── ProgressDashboard.tsx # Overall stats
│   │   ├── ImportPage.tsx       # PDF import (placeholder)
│   │   └── Layout.tsx           # App shell
│   ├── data/
│   │   ├── syllabus.ts          # N10-009 syllabus structure
│   │   └── sample-questions.ts  # Demo questions
│   ├── hooks/
│   │   ├── useProgress.ts       # Progress tracking logic
│   │   └── useSpacedRepetition.ts # SR algorithm
│   ├── types/
│   │   └── index.ts             # TypeScript types
│   ├── utils/
│   │   ├── storage.ts           # localStorage helpers
│   │   └── sr-algorithm.ts      # Spaced repetition math
│   ├── App.tsx
│   └── main.tsx
├── SPEC.md
├── package.json
└── index.html
```

## Sample Questions (Include These)
Include at least 3-5 questions per domain (15-25 total) as demo data. Cover a variety of sub-topics. Make them realistic Network+ level questions. Example:

**Single Choice:**
Q: Which layer of the OSI model is responsible for logical addressing and routing?
A) Data Link B) Network C) Transport D) Session
Answer: B) Network
Topic: 1.1
Explanation: The Network layer (Layer 3) handles logical addressing (IP addresses) and routing of packets between networks.

**Multiple Choice (Select All):**
Q: Which of the following are valid private IPv4 address ranges? (Select all that apply)
A) 10.0.0.0/8 B) 172.16.0.0/12 C) 192.168.0.0/16 D) 169.254.0.0/16
Answer: A, B, C
Topic: 1.7
Explanation: The three private IPv4 ranges defined in RFC 1918 are 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16. 169.254.0.0/16 is the APIPA (Automatic Private IP Addressing) range, not a standard private range.

## Priority
- Build the full app with sample questions FIRST
- PDF import pipeline is secondary (structure it but Vijay's PDFs aren't here yet)
- Make it look good — Vijay should feel motivated when using it
