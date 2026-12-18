import "server-only";
import { formatMonth } from "@/lib/months";
import type { Review } from "@/lib/reviews";
import { SCORE_FIELDS, type Scores } from "@/lib/scores";

export type ReviewCheck = {
  /** Places where a score and the comment say different things. */
  mismatches: { area: string; message: string }[];
  /** What the comment leaves out, asked as questions the manager can answer in it. */
  questions: string[];
  /** Things earlier reviews asked the employee to work on, and whether this draft shows progress. */
  commitments: { commitment: string; month: string; status: "addressed" | "partly" | "open"; note: string }[];
};

const MAX_HISTORY = 6;

const INSTRUCTIONS = `You help a manager check a monthly employee review before it is saved.
Scores are 1 (Poor) to 5 (Excellent) for Output quality, Attendance and Teamwork.
You never decide scores and never rewrite the comment. Return only:
- mismatches: where a score contradicts the comment (e.g. Teamwork 2 but the comment praises collaboration). Skip areas the comment doesn't mention unless the score is 1, 2 or 5 and needs a reason.
- questions: up to 3 short, specific questions about what the comment is missing (concrete examples, expected standard, measurable goal for next month). Empty if the comment is already specific and actionable.
- commitments: only things an earlier review explicitly asked the employee to do or improve (e.g. "work on X", "next month: Y", "needs to Z"). Praise or a description of past work is never a commitment. Write each as the action asked for, with the month it was asked. Judge from the draft whether it is addressed, partly addressed or still open, with a one-sentence note on what the draft says about it. If no earlier review asked for anything, return an empty list: never add an item to say there is nothing.
Write in plain, short English, addressed to the manager.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    mismatches: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { area: { type: "STRING" }, message: { type: "STRING" } },
        required: ["area", "message"],
      },
    },
    questions: { type: "ARRAY", items: { type: "STRING" } },
    commitments: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          commitment: { type: "STRING" },
          month: { type: "STRING" },
          status: { type: "STRING", enum: ["addressed", "partly", "open"] },
          note: { type: "STRING" },
        },
        required: ["commitment", "month", "status", "note"],
      },
    },
  },
  required: ["mismatches", "questions", "commitments"],
};

function describe(scores: Scores, comment: string) {
  const lines = SCORE_FIELDS.map(({ key, label }) => `${label}: ${scores[key]}/5`);
  return `${lines.join("\n")}\nComment: ${comment}`;
}

// Live models only stream audio and can't answer a normal request, so they aren't here.
const DEFAULT_MODELS = [
  "gemini-4-carbon",
  "gemini-4-hydrogen",
  "gemini-4-neon",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-omni-1.2-flash",
];

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

/**
 * Asks every Gemini model at once and returns the first valid JSON answer, then cancels the rest.
 */
async function askGemini<T>(instructions: string, parts: Part[], schema: object, timeoutMs: number) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set. See .env.example.");
  const models = process.env.GEMINI_MODELS?.split(",").map((m) => m.trim()).filter(Boolean);

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: instructions }] },
    contents: [{ role: "user", parts }],
    generationConfig: {
      temperature: 0.2,
      responseMimeType: "application/json",
      responseSchema: schema,
    },
  });
  const losers = new AbortController();
  const signal = AbortSignal.any([losers.signal, AbortSignal.timeout(timeoutMs)]);

  async function ask(model: string) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey! },
        body,
        signal,
      },
    );
    if (!response.ok) {
      throw new Error(`${model} returned ${response.status}: ${(await response.text()).slice(0, 200)}`);
    }
    const data = await response.json();
    const text: string | undefined = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error(`${model} returned no answer.`);
    return { model, result: JSON.parse(text) as T };
  }

  try {
    const winner = await Promise.any((models?.length ? models : DEFAULT_MODELS).map(ask));
    console.info(`Gemini answer from ${winner.model}`);
    return winner.result;
  } catch (error) {
    // Every model failed: pass on their reasons for the server log.
    throw error instanceof AggregateError ? new Error(error.errors.map(String).join("\n")) : error;
  } finally {
    losers.abort();
  }
}

/**
 * Checks a draft against its scores and the earlier reviews.
 * Sends scores and comments only: no names or emails.
 */
export async function checkReviewWithAi(draft: Scores & { comment: string }, history: Review[]) {
  const earlier = history
    .slice(0, MAX_HISTORY)
    .reverse()
    .map((review) => `${formatMonth(review.review_month)}\n${describe(review, review.comment)}`)
    .join("\n\n");
  const prompt = `Earlier reviews, oldest first:\n${earlier || "None"}\n\nDraft for this month:\n${describe(draft, draft.comment)}`;
  return askGemini<ReviewCheck>(INSTRUCTIONS, [{ text: prompt }], SCHEMA, 20_000);
}

export type VoiceDraft = { [Key in keyof Scores]?: number | null } & { comment: string };

const VOICE_INSTRUCTIONS = `A manager is talking through an employee's monthly review in a voice recording.
Turn it into a draft review. Never invent anything that wasn't said.
- output_quality, attendance, teamwork: a score from 1 (Poor) to 5 (Excellent), only if the manager says one or clearly describes that area, otherwise null. A score is often a number word said before or after the reason ("I'd give her a four", "she missed stand-ups, so two", "three out of five"): match each number to the area being talked about at that moment.
- comment: the written feedback the employee will read, in the manager's own points, clear and specific. Include what went well and the one thing to work on if mentioned. Leave out filler, hesitations and anything said only to the tool. Use the same language as the recording. Under 1000 characters.`;

// Null when not said. Required and listed first: with optional scores written after the
// comment, models skipped scores they had clearly heard.
const SCORE_SCHEMA = { type: "INTEGER", minimum: 1, maximum: 5, nullable: true };
const VOICE_SCHEMA = {
  type: "OBJECT",
  properties: {
    output_quality: SCORE_SCHEMA,
    attendance: SCORE_SCHEMA,
    teamwork: SCORE_SCHEMA,
    comment: { type: "STRING" },
  },
  required: ["output_quality", "attendance", "teamwork", "comment"],
  propertyOrdering: ["output_quality", "attendance", "teamwork", "comment"],
};

/** Turns a spoken review into scores and a comment for the manager to check. */
export async function draftReviewFromVoice(audio: Blob) {
  const data = Buffer.from(await audio.arrayBuffer()).toString("base64");
  // The browser reports e.g. "audio/webm;codecs=opus"; Gemini wants the bare type.
  const mimeType = audio.type.split(";")[0];
  return askGemini<VoiceDraft>(
    VOICE_INSTRUCTIONS,
    [{ inlineData: { mimeType, data } }, { text: "Draft the review from this recording." }],
    VOICE_SCHEMA,
    40_000,
  );
}
