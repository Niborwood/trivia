import z from "zod";

export const storySchema = z.object({
  storyId: z.string(),
  fullStory: z.string(),
  excerpt: z.string(),
});

export const gameSchema = z.object({
  userId: z.string(),
  gameId: z.string().uuid(),
  maxQuestions: z.number(),
  currentQuestion: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  story: storySchema,
  history: z.array(
    z.object({
      question: z.string(),
      answer: z.string().nullable(),
      createdAt: z.string(),
      updatedAt: z.string(),
    }),
  ),
});

export type Game = z.infer<typeof gameSchema>;
export type Story = z.infer<typeof storySchema>;
