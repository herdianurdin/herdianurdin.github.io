import { z } from "astro/zod";

const challengeIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const localizedTextSchema = z.object({
  id: z.string().trim().min(1),
  en: z.string().trim().min(1),
});

const testCaseSchema = z.object({
  id: z.string().regex(challengeIdPattern),
  label: localizedTextSchema,
  stdin: z.array(z.string()).max(100),
  expectedOutput: z.string(),
});

export const pythonChallengeSchema = z.object({
  schemaVersion: z.literal(1),
  challengeId: z.string().regex(challengeIdPattern),
  challengeVersion: z.number().int().positive(),
  slug: z.string().regex(challengeIdPattern),
  order: z.number().int().nonnegative(),
  difficulty: z.enum(["beginner", "easy", "intermediate", "advanced"]),
  tags: z.array(z.string().regex(challengeIdPattern)).min(1).max(10),
  title: localizedTextSchema,
  problemStatement: localizedTextSchema,
  instructions: z.object({
    id: z.array(z.string().trim().min(1)).min(1),
    en: z.array(z.string().trim().min(1)).min(1),
  }),
  starterCode: z.string(),
  testCases: z.array(testCaseSchema).min(1).max(20),
}).superRefine((challenge, context) => {
  const testCaseIds = new Set();

  for (const [index, testCase] of challenge.testCases.entries()) {
    if (testCaseIds.has(testCase.id)) {
      context.addIssue({
        code: "custom",
        path: ["testCases", index, "id"],
        message: `Duplicate test case ID: ${testCase.id}`,
      });
    }
    testCaseIds.add(testCase.id);
  }
});

export const PYTHON_CHALLENGE_SCHEMA_VERSION = 1;
