import type { APIGatewayProxyEventV2WithJWTAuthorizer } from "aws-lambda";
import { getBedrockResponse } from "src/lambda/utils/bedrock";
import { getGame, getUserData } from "src/lambda/utils/dynamo";
import { getAnswerPrompt } from "src/lambda/utils/prompt";
import z from "zod";

const eventPathParametersSchema = z.object({
  storyId: z.string(),
});

const eventBodySchema = z.object({
  answer: z.string(),
});

export const handler = async (
  event: APIGatewayProxyEventV2WithJWTAuthorizer,
) => {
  const { storyId } = eventPathParametersSchema.parse(event.pathParameters);
  const { username: userId } = getUserData(event.requestContext.authorizer);
  const { answer } = eventBodySchema.parse(JSON.parse(event.body || "{}"));

  const game = await getGame({ userId, storyId });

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
