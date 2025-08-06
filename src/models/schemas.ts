import z from "zod";

export const storySchema = z.object({
  storyId: z.string(),
  fullStory: z.string(),
  excerpt: z.string(),
});

export const gameSchema = z.object({
  userId: z.string(),
  storyId: z.string().min(1),
  maxQuestions: z.number(),
  currentQuestion: z.number(),
  maxAnswerAttempts: z.number(),
  currentAnswerAttempt: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  status: z.enum(["pending", "won", "lost"]),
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

export const gameHistorySchema = z.object({
  question: z.string(),
  answer: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const gameQuestionResponseSchema = z.object({
  message: z.string(),
  questionsLeft: z.number(),
  history: z.array(gameHistorySchema),
});

export const gameAnswerResponseSchema = z.object({
  evaluation: z.number(),
  answersLeft: z.number(),
});

export const gameInfoSchema = z.object({
  questionsLeft: z.number(),
  answersLeft: z.number(),
  excerpt: storySchema.shape.excerpt,
  history: z.array(gameHistorySchema),
  status: gameSchema.shape.status,
});

export const gameCompletedSchema = z.object({
  status: z.enum(["won", "lost"]),
  history: z.array(gameHistorySchema),
  story: storySchema,
  questionsAttempted: z.number(),
  answersAttempted: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const eventPathParametersSchema = z.object({
  storyId: z.string(),
});

export type Game = z.infer<typeof gameSchema>;
export type Story = z.infer<typeof storySchema>;
export type GameInfo = z.infer<typeof gameInfoSchema>;
export type GameHistory = z.infer<typeof gameHistorySchema>;
export type GameQuestionResponse = z.infer<typeof gameQuestionResponseSchema>;
export type GameAnswerResponse = z.infer<typeof gameAnswerResponseSchema>;
export type GameCompleted = z.infer<typeof gameCompletedSchema>;

export interface User {
  sub: string;
  username: string;
  exp: number;
}
