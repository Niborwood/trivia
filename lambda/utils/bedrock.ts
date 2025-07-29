import {
  BedrockRuntimeClient,
  ConversationRole,
  ConverseCommand,
} from "@aws-sdk/client-bedrock-runtime";

const MODEL_ID = "eu.amazon.nova-micro-v1:0";
const TEST = true;

export const bedrockClient = new BedrockRuntimeClient({ region: "eu-west-3" });

export const getBedrockResponse = async ({ prompt }: { prompt: string }) => {
  const message = {
    content: [
      {
        text: TEST ? `Réponds UNIQUEMENT "Test"` : prompt,
      },
    ],
    role: ConversationRole.USER,
  };

  const request = {
    modelId: MODEL_ID,
    messages: [message],
    inferenceConfig: {
      maxTokens: 10, // The maximum response length
      temperature: 0.1, // Using temperature for randomness control
    },
  };

  try {
    const response = await bedrockClient.send(new ConverseCommand(request));

    const bedrockOutputResponse = response.output?.message?.content?.[0]?.text;

    return bedrockOutputResponse;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
