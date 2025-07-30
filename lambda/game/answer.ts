import type { APIGatewayProxyEvent } from "aws-lambda";
import { getBedrockResponse } from "lambda/utils/bedrock";
import { getGame, getUserData } from "lambda/utils/dynamo";
import { getAnswerPrompt } from "lambda/utils/prompt";
import z from "zod";

const eventPathParametersSchema = z.object({
  gameId: z.string(),
});

const eventBodySchema = z.object({
  answer: z.string(),
});

export const handler = async (event: APIGatewayProxyEvent) => {
  const { gameId } = eventPathParametersSchema.parse(event.pathParameters);
  const { username: userId } = getUserData(event.headers);
  const { answer } = eventBodySchema.parse(JSON.parse(event.body || "{}"));

  const game = await getGame({ userId, gameId });

  const prompt = getAnswerPrompt({
    answer,
    fullStory: game.story.fullStory,
  });

  const bedrockResponse = await getBedrockResponse({ prompt });

  return {
    statusCode: 200,
    body: JSON.stringify({ evaluation: parseInt(bedrockResponse ?? "0") }),
  };
};
