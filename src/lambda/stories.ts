import { getStories } from "./utils/dynamo";

export const handler = async () => {
  try {
    const stories = await getStories();
    return {
      statusCode: 200,
      body: JSON.stringify(stories),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Internal server error" }),
    };
  }
};
