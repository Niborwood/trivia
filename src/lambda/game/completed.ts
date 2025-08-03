import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import {
  eventPathParametersSchema,
  gameCompletedSchema,
} from "@/models/schemas";
import { getGame, getUserData } from "../utils/dynamo";

export const handler = async (
  event: APIGatewayProxyEventV2WithJWTAuthorizer,
) => {
  try {
    const { storyId } = eventPathParametersSchema.parse(event.pathParameters);
    const { username: userId } = getUserData(event.requestContext.authorizer);
    const game = await getGame({ userId, storyId });

    if (game?.status === "pending") {
      return {
        statusCode: 403,
        body: JSON.stringify({ message: "Game not completed" }),
      };
    }

    const response = gameCompletedSchema.parse({
      status: game.status,
      history: game.history,
      story: game.story,
      questionsAttempted: game.currentQuestion,
      answersAttempted: game.currentAnswerAttempt,
      createdAt: game.createdAt,
      updatedAt: game.updatedAt,
    });

    return {
      statusCode: 200,
      body: JSON.stringify(response),
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Internal server error" }),
    };
  }
};
