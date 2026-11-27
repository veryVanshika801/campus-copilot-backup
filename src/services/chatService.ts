import { AgentActivityStep, ChatMessage, SourceCitation } from '../types';
import { API_CONFIG, apiRequest } from './api';

export interface ChatResponsePayload {
  content: string;
  citations: SourceCitation[];
  agentTrace: AgentActivityStep[];
}

function buildMockCopilotReply(query: string, attachedFile?: string): ChatResponsePayload {
  const q = query.toLowerCase();

  if (q.includes('attendance') && (q.includes('policy') || q.includes('condonation') || q.includes('rule'))) {
    return {
      content: `### College Attendance & Condonation Policy

Per **Academic_Attendance_Regulations_v4.pdf**, every student must satisfy course-level attendance thresholds before sitting end-semester examinations:

- **Mandatory Threshold:** **75.0%** minimum attendance in each registered theory and laboratory course.
- **Medical Condonation (65.0% – 74.9%):** Up to **10%** relaxation is permitted with Chief Medical Officer verification submitted within **5 working days**.
- **Academic Duty Leave:** Approved technical events and national hackathons (such as OrbitHack 2026) grant on-duty attendance credit.`,
      citations: [
        {
          id: `cit-${Date.now()}-1`,
          documentTitle: 'Academic_Attendance_Regulations_v4.pdf',
          section: 'Clause 4.2 · Condonation & Duty Leave',
          page: 4,
          excerpt: 'Minimum 75% attendance required per course; up to 10% medical condonation requires CMO endorsement within 5 working days.',
        },
      ],
      agentTrace: [
        { step: 'Query Received', detail: `Analyzed prompt (${query.length} chars)`, status: 'done' },
        { step: 'Intent Identified', detail: 'University regulation & policy retrieval', status: 'done' },
        { step: 'Agent Selected', detail: 'Academic Policy RAG Agent (Demo Mode)', status: 'done' },
        { step: 'Documents Retrieved', detail: 'Matched Clause 4.2 in Academic_Attendance_Regulations_v4.pdf', status: 'done' },
        { step: 'Response Generated', detail: 'Compiled structured summary with citation', status: 'done' },
      ],
    };
  }

  if (q.includes('attendance') || q.includes('percentage')) {
    return {
      content: `### Current Attendance Breakdown (Semester 5)

Your aggregate attendance across all five core subjects is **81.0% (145 / 179 classes)**, which keeps your overall standing healthy—though **CS502 Operating Systems** requires immediate attention.

| Course | Subject | Attended / Total | Percentage | Standing |
| :--- | :--- | :--- | :--- | :--- |
| **CS501** | Database Management Systems | 34 / 40 | 85.0% | Healthy (+5 safe skips) |
| **CS502** | Operating Systems | 27 / 38 | 71.1% | Below 75% (Need 6 classes) |
| **CS503** | Computer Networks | 29 / 37 | 78.4% | Near Threshold (+1 safe skip) |
| **CS504** | Machine Learning Foundations | 31 / 34 | 91.2% | Healthy (+7 safe skips) |
| **CS505** | Software Engineering | 24 / 30 | 80.0% | Healthy (+2 safe skips) |

#### Recommended Action
Prioritize attending your next **6 consecutive Operating Systems sessions** to cross the 75.0% examination eligibility bar.`,
      citations: [
        {
          id: `cit-${Date.now()}-2`,
          documentTitle: 'Academic_Attendance_Regulations_v4.pdf',
          section: 'Section 2.0 · Per-Subject Thresholds',
          page: 2,
          excerpt: 'Eligibility is computed independently for each course code; aggregate average does not override a single-course shortfall.',
        },
      ],
      agentTrace: [
        { step: 'Query Received', detail: 'Evaluated student attendance ledger request', status: 'done' },
        { step: 'Intent Identified', detail: 'Quantitative attendance & threshold calculation', status: 'done' },
        { step: 'Agent Selected', detail: 'Student Telemetry & Policy Agent (Demo Mode)', status: 'done' },
        { step: 'Documents Retrieved', detail: 'Cross-referenced attendance rules with 5 enrolled courses', status: 'done' },
        { step: 'Response Generated', detail: 'Generated course table and recovery target', status: 'done' },
      ],
    };
  }

  if (q.includes('exam') || q.includes('timetable') || q.includes('schedule')) {
    return {
      content: `### Upcoming End-Semester Examinations

Your exams run from **December 8 to December 18, 2026**. One timetable conflict was detected in recent circulars:

| Course | Date | Time | Hall & Seat | Key Focus Units |
| :--- | :--- | :--- | :--- | :--- |
| **CS501** DBMS | Dec 08, 2026 | 09:30 AM – 12:30 PM | Hall B-204 · R14-C08 | B+ Trees, BCNF, 2PL |
| **CS502** OS | Dec 11, 2026 | 09:30 AM – 12:30 PM | Hall S-102 · R07-C12 | Deadlocks, Virtual Memory |
| **CS503** CN | Dec 15, 2026 | 02:00 PM – 05:00 PM | Hall E-301 · R21-C03 | OSPF/BGP, TCP Control |
| **CS504** ML | Dec 18, 2026 | 09:30 AM – 12:30 PM | Hall A-101 · R03-C19 | SVM, Boosting, PCA |

- **Conflict Flagged:** \`CSE_OS_Viva_Circular_Nov25.pdf\` schedules Batch B2 OS Viva at 10:00 AM on Dec 08 during your CS501 DBMS paper.`,
      citations: [
        {
          id: `cit-${Date.now()}-3`,
          documentTitle: 'COE_EndSem_Timetable_2026.pdf',
          section: 'Semester 5 Revised Timetable',
          page: 2,
          excerpt: 'CS501 DBMS moved to 08 Dec 2026 morning session in Main Academic Block Hall B-204.',
        },
        {
          id: `cit-${Date.now()}-4`,
          documentTitle: 'CSE_OS_Viva_Circular_Nov25.pdf',
          section: 'Batch B2 Lab Viva Allocation',
          page: 1,
          excerpt: 'Batch B2 practical evaluation scheduled for Dec 08 at 10:00 AM in Lab-1A.',
        },
      ],
      agentTrace: [
        { step: 'Query Received', detail: 'Parsed exam schedule request', status: 'done' },
        { step: 'Intent Identified', detail: 'Exam timetable retrieval & conflict detection', status: 'done' },
        { step: 'Agent Selected', detail: 'Examination & Conflict Verification Agent (Demo Mode)', status: 'done' },
        { step: 'Documents Retrieved', detail: 'Retrieved 2 official PDF notices from local index', status: 'done' },
        { step: 'Response Generated', detail: 'Built timetable matrix and highlighted Dec 08 overlap', status: 'done' },
      ],
    };
  }

  if (q.includes('assignment') || q.includes('due')) {
    return {
      content: `### Assignments Due & Urgent Deadlines

You currently have **3 active deadlines** and **1 overdue lab**:

- **Overdue — CS502 Operating Systems:** *POSIX Thread Synchronization Lab 4* (Due Nov 25). Submit immediately with lab instructor sign-off.
- **Due Tomorrow — CS501 DBMS:** *B+ Tree Indexing & Query Optimizer Report* (Due **Nov 28, 11:59 PM**). Include \`EXPLAIN ANALYZE\` trees.
- **Upcoming — CS503 Computer Networks:** *TCP Congestion Window Simulation (ns-3)* (Due Dec 02).
- **Upcoming — CS504 Machine Learning:** *Backpropagation Matrix Calculus Worksheet* (Due Dec 05).`,
      citations: [
        {
          id: `cit-${Date.now()}-5`,
          documentTitle: 'CS501_Assignment3_Rubric.pdf',
          section: 'Submission & Late Penalty',
          page: 1,
          excerpt: 'Final report due Nov 28, 2026 at 11:59 PM; 10% deduction per 24h late window.',
        },
      ],
      agentTrace: [
        { step: 'Query Received', detail: 'Checked active assignment deadlines', status: 'done' },
        { step: 'Intent Identified', detail: 'Deadline triage & rubric extraction', status: 'done' },
        { step: 'Agent Selected', detail: 'Coursework Tracker Agent (Demo Mode)', status: 'done' },
        { step: 'Documents Retrieved', detail: 'Matched CS501_Assignment3_Rubric.pdf & syllabus tasks', status: 'done' },
        { step: 'Response Generated', detail: 'Ordered tasks by urgency and penalty risk', status: 'done' },
      ],
    };
  }

  if (q.includes('study plan') || q.includes('plan') || q.includes('dbms')) {
    return {
      content: `### 5-Day Focused Study Plan (End-Sem Prep)

Built around your **Dec 08 CS501 DBMS** paper and **Nov 28** assignment deadline:

- **Day 1 (Today · 04:30 PM – 06:00 PM):** Complete B+ Tree Indexing benchmark report & verify query plan trees.
- **Day 2 (Saturday · 10:00 AM – 12:00 PM):** Relational Algebra, BCNF & 4NF lossless decomposition practice set.
- **Day 3 (Sunday · 02:00 PM – 04:00 PM):** ACID properties, Strict 2PL, and timestamp-ordering deadlock scenarios.
- **Day 4 (Monday · 05:30 PM – 07:30 PM):** Operating Systems virtual memory page-replacement & mutex lab recovery.
- **Day 5 (Tuesday · 06:00 PM – 07:30 PM):** Timed 90-minute CS501 past-paper mock test.`,
      citations: [
        {
          id: `cit-${Date.now()}-6`,
          documentTitle: 'COE_EndSem_Timetable_2026.pdf',
          section: 'CS501 Exam Date & Coverage',
          page: 2,
          excerpt: 'CS501 Database Management Systems scheduled Dec 08, 09:30 AM (11 days remaining).',
        },
      ],
      agentTrace: [
        { step: 'Query Received', detail: 'Requested personalized academic study plan', status: 'done' },
        { step: 'Intent Identified', detail: 'Constraint-aware study schedule synthesis', status: 'done' },
        { step: 'Agent Selected', detail: 'Study Planner Orchestrator Agent (Demo Mode)', status: 'done' },
        { step: 'Documents Retrieved', detail: 'Pulled exam dates, free timetable windows, and syllabus topics', status: 'done' },
        { step: 'Response Generated', detail: 'Created balanced 5-day study cadence', status: 'done' },
      ],
    };
  }

  const fileNote = attachedFile
    ? `\n\n> **Attached File Context (${attachedFile}):** Simulated preview parsing complete. Connect the Flask + ChromaDB backend to index arbitrary local PDFs into vector storage.`
    : '';

  return {
    content: `### Campus Copilot Summary (Demo Preview)

I checked your current Semester 5 records for **"${query.trim()}"**:

- **Immediate Priority:** Your **CS501 B+ Tree Report** is due tomorrow (**Nov 28, 11:59 PM**).
- **Attendance Alert:** **CS502 Operating Systems** is at **71.1%**—attend 6 consecutive classes to restore 75% standing.
- **Document Conflict:** Your **CS501 DBMS exam** on **Dec 08** overlaps with Batch B2 OS Viva.${fileNote}

Ask about your *attendance breakdown*, *exam timetable*, *assignments due this week*, or *a DBMS study plan* for deeper details.`,
    citations: [
      {
        id: `cit-${Date.now()}-7`,
        documentTitle: 'COE_EndSem_Timetable_2026.pdf',
        section: 'Overview',
        page: 1,
        excerpt: 'Official odd-semester academic calendar and exam seating guidelines.',
      },
    ],
    agentTrace: [
      { step: 'Query Received', detail: `Received natural language prompt`, status: 'done' },
      { step: 'Intent Identified', detail: 'General academic assistant routing', status: 'done' },
      { step: 'Agent Selected', detail: 'Campus Copilot Router Agent (Demo Mode)', status: 'done' },
      { step: 'Documents Retrieved', detail: 'Scanned 5 indexed campus circulars', status: 'done' },
      { step: 'Response Generated', detail: 'Delivered simulated summary (ready for Flask + Groq)', status: 'done' },
    ],
  };
}

export const chatService = {
  async sendMessage(
    prompt: string,
    history: ChatMessage[],
    attachedFile?: string
  ): Promise<{ reply: ChatResponsePayload; source: 'flask-api' | 'demo-mock' }> {
    const result = await apiRequest<ChatResponsePayload>(
      API_CONFIG.endpoints.chat,
      {
        method: 'POST',
        body: JSON.stringify({
          message: prompt,
          history: history.map((m) => ({ role: m.role, content: m.content })),
          attachedFile,
        }),
      },
      async () => {
        await new Promise((resolve) => setTimeout(resolve, 650));
        return buildMockCopilotReply(prompt, attachedFile);
      }
    );

    return { reply: result.data, source: result.source };
  },
};
