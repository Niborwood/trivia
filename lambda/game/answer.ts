import type { APIGatewayProxyEvent } from "aws-lambda";
import { getGame, getUserData } from "lambda/utils/dynamo";
import z from "zod";

const eventPathParametersSchema = z.object({
  gameId: z.string(),
});

export const handler = async (event: APIGatewayProxyEvent) => {
  const { gameId } = eventPathParametersSchema.parse(event.pathParameters);
  const { username: userId } = getUserData(event.headers);

  const game = await getGame({ userId, gameId });

  return {
    statusCode: 200,
    body: JSON.stringify({ game }),
  };
};
