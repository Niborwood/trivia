import type { APIGatewayProxyEvent } from "aws-lambda";
import { jwtDecode } from "jwt-decode";
import { getGame } from "lambda/utils/dynamo";
import z from "zod";

const eventPathParametersSchema = z.object({
  gameId: z.string(),
});

const eventHeadersSchema = z.object({
  authorization: z.string(),
});

export const handler = async (event: APIGatewayProxyEvent) => {
  const { gameId } = eventPathParametersSchema.parse(event.pathParameters);
  const { authorization } = eventHeadersSchema.parse(event.headers);
  const decoded = jwtDecode<{ username: string }>(authorization);

  const game = await getGame({ userId: decoded.username, gameId });

  return {
    statusCode: 200,
    body: JSON.stringify({ game }),
  };
};
