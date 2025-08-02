import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import { z } from "zod";
import type { GameInfo } from "@/models/schemas";
import { getGame, getUserData } from "../utils/dynamo";

const eventPathSchema = z.object({
  storyId: z.string(),
});

export const handler = async (
  event: APIGatewayProxyEventV2WithJWTAuthorizer,
) => {
  console.log(
    "--- EVENT REQUEST CONTEXT",
    event.requestContext.authorizer?.jwt.claims,
  );
  try {
    const { storyId } = eventPathSchema.parse(event.pathParameters);
    const { username: userId } = getUserData(event.requestContext.authorizer);
    const game = await getGame({ userId, storyId });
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
