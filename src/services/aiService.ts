import { ChatOpenAI } from "@langchain/openai";
import { z } from "zod";

// Initialize LangChain ChatOpenAI with OpenRouter
const OPENROUTER_MODEL ="meta-llama/llama-3.1-8b-instruct";
const OPENROUTER_URL =  "https://openrouter.ai/api/v1";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
if (!OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY is missing. Add it to .env");
}

// Remove /chat/completions from URL if present (LangChain needs base URL)
const baseURL = OPENROUTER_URL.replace("/chat/completions", "");


const llm = new ChatOpenAI({
  model: OPENROUTER_MODEL,
  temperature: 0.3,
  openAIApiKey: OPENROUTER_API_KEY,
  configuration: {
    baseURL: baseURL,
    defaultHeaders: {
      'HTTP-Referer': process.env.OPENROUTER_REFERER || 'http://localhost:3000',
      'X-Title': 'AI-Powered Daily Standup Assistant',
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json'
    },
  },
});

// Individual Standup Analysis Schema
const IndividualAnalysisSchema = z.object({
  keyTasks: z.array(z.string()).describe("List of key tasks mentioned in the standup"),
  isVague: z.boolean().describe("Whether the standup update is too vague"),
  vagueSuggestions: z.array(z.string()).describe("Suggestions for making vague updates more specific"),
  emotionalTone: z.enum(["frustrated", "overwhelmed", "positive", "neutral", "stressed"]).describe("Detected emotional tone"),
  summary: z.string().describe("Brief summary of the standup entry"),
});

// Team Intelligence Analysis Schema
const TeamAnalysisSchema = z.object({
  summary: z.string().describe("Single paragraph team summary"),
  commonBlockers: z.array(z.string()).describe("List of common blockers across team"),
  collaborationSuggestions: z.array(z.object({
    members: z.array(z.string()).describe("Names of team members who should sync up"),
    reason: z.string().describe("Reason for collaboration (overlapping work, similar tasks, etc.)"),
  })).describe("Suggestions for team member collaborations"),
  risks: z.array(z.object({
    description: z.string().describe("Description of the risk"),
    severity: z.enum(["low", "medium", "high"]).describe("Severity level of the risk"),
  })).describe("Identified risks (e.g., multiple people blocked on same issue)"),
  keyHighlights: z.array(z.string()).describe("Key highlights from team standups"),
});

export type IndividualAnalysis = z.infer<typeof IndividualAnalysisSchema>;
export type TeamAnalysis = z.infer<typeof TeamAnalysisSchema>;

// Individual Standup Analysis
export async function analyzeIndividualStandup(
  standupEntry: {
    yesterdayWork: string;
    todayPlan: string;
    blockers: string;
    userName?: string;
  }
): Promise<IndividualAnalysis> {
  try {
    const structuredLLM = llm.withStructuredOutput(IndividualAnalysisSchema);

    const prompt = `You are an AI assistant analyzing daily standup entries. Analyze the following standup entry and provide structured feedback.

Standup Entry:
- Yesterday's Work: ${standupEntry.yesterdayWork}
- Today's Plan: ${standupEntry.todayPlan}
- Blockers: ${standupEntry.blockers}
${standupEntry.userName ? `- Team Member: ${standupEntry.userName}` : ""}

Please analyze this standup and:
1. Extract all key tasks mentioned (be specific and actionable)
2. Determine if the update is too vague (e.g., "worked on stuff", "fixing bugs", "making progress", "doing things")
3. If vague, provide specific suggestions for improvement (be constructive and helpful)
4. Detect the emotional tone (frustrated, overwhelmed, positive, neutral, stressed) based on language and context
5. Provide a brief summary of the standup entry

Be thorough and provide actionable insights. Return your response as valid JSON matching this schema:
{
  "keyTasks": ["task1", "task2"],
  "isVague": false,
  "vagueSuggestions": [],
  "emotionalTone": "positive",
  "summary": "Brief summary here"
}`;

    const result = await structuredLLM.invoke(prompt);
    return result;
  } catch (error) {
    console.error("Error in individual standup analysis:", error);
    // Return default analysis on error
    return {
      keyTasks: [],
      isVague: false,
      vagueSuggestions: [],
      emotionalTone: "neutral",
      summary: "Analysis unavailable",
    };
  }
}

// Team Standups Analysis
export async function analyzeTeamStandups(
  standups: Array<{
    userName: string;
    yesterdayWork: string;
    todayPlan: string;
    blockers: string;
  }>
): Promise<TeamAnalysis> {
  try {
    const structuredLLM = llm.withStructuredOutput(TeamAnalysisSchema);

    // Format standups for prompt
    const standupsText = standups
      .map(
        (s, idx) => `
Team Member ${idx + 1}: ${s.userName}
- Yesterday's Work: ${s.yesterdayWork}
- Today's Plan: ${s.todayPlan}
- Blockers: ${s.blockers}
`
      )
      .join("\n");

    const prompt = `You are an AI assistant analyzing team daily standups. Analyze all the following standup entries and provide team-level intelligence.

Team Standups:
${standupsText}

Please analyze these standups and provide:
1. A single paragraph team summary (3-5 sentences) that captures the overall status, progress, and team dynamics
2. List of common blockers that appear across multiple team members (be specific)
3. Collaboration suggestions - identify team members who should sync up based on:
   - Overlapping work or similar tasks
   - Dependencies between their work
   - Opportunities for knowledge sharing or pair programming
   - Complementary skills or expertise
4. Identify risks with severity levels (e.g., "3 people blocked on same API" = high, "multiple critical blockers" = medium, "team overload" = high)
5. Key highlights - important achievements, milestones, positive developments, or wins

Be insightful and provide actionable recommendations. Return your response as valid JSON matching this schema:
{
  "summary": "Team summary paragraph",
  "commonBlockers": ["blocker1", "blocker2"],
  "collaborationSuggestions": [{"members": ["name1", "name2"], "reason": "reason here"}],
  "risks": [{"description": "risk description", "severity": "high"}],
  "keyHighlights": ["highlight1", "highlight2"]
}`;

    const result = await structuredLLM.invoke(prompt);
    return result;
  } catch (error) {
    console.error("Error in team standups analysis:", error);
    // Return default analysis on error
    return {
      summary: `Team standup summary for ${standups.length} members`,
      commonBlockers: [],
      collaborationSuggestions: [],
      risks: [],
      keyHighlights: [],
    };
  }
}

