import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import { Resource } from "sst";
import z from "zod";

export const dynamoClient = new DynamoDBClient({ region: "eu-west-3" });

const gameSchema = z.object({
  userId: z.string(),
  gameId: z.string().uuid(),
  maxQuestions: z.number(),
  currentQuestion: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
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

export const getGame = async ({
  userId,
  gameId,
}: {
  userId: string;
  gameId: string;
}): Promise<Game> => {
  try {
    const command = new GetItemCommand({
      TableName: Resource.UserGames.name,
      Key: marshall({
        userId,
        gameId,
      }),
    });

    const result = await dynamoClient.send(command);

    if (!result.Item) {
      throw new Error("Game not found");
    }

    const game = unmarshall(result.Item);
    return gameSchema.parse(game);
  } catch (error) {
    console.error(error);
    throw error;
  }
};
