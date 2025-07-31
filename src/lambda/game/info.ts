import type { APIGatewayProxyEvent } from "aws-lambda";
import { z } from "zod";
import type { GameInfo } from "@/models/schemas";
import { getGame, getUserData } from "../utils/dynamo";

const eventPathSchema = z.object({
  gameId: z.string(),
});

export const handler = async (event: APIGatewayProxyEvent) => {
  try {
    const { gameId } = eventPathSchema.parse(event.pathParameters);
    const { username: userId } = getUserData(event.headers);
    const game = await getGame({ userId, gameId });
    const gameInfo: GameInfo = {
      questionsLeft: game.maxQuestions - game.currentQuestion,
      excerpt: game.story.excerpt,
      history: game.history,
    };
    return {
      statusCode: 200,
      body: JSON.stringify(gameInfo),
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Internal server error" }),
    };
  }
};
