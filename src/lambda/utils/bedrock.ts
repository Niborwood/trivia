import {
  BedrockRuntimeClient,
  ConversationRole,
  ConverseCommand,
} from "@aws-sdk/client-bedrock-runtime";

const MODEL_ID = "eu.amazon.nova-micro-v1:0";

export const bedrockClient = new BedrockRuntimeClient({ region: "eu-west-3" });

export const getBedrockResponse = async ({
  prompt,
  maxTokens = 10,
  temperature = 0.1,
  testMode = false,
}: {
  prompt: string;
  maxTokens?: number;
  temperature?: number;
  testMode?: boolean;
}) => {
  try {
    const message = {
      content: [
        {
          text: testMode ? `Réponds UNIQUEMENT "Test OK"` : prompt,
        },
      ],
      role: ConversationRole.USER,
    };

    const request = {
      modelId: MODEL_ID,
      messages: [message],
      inferenceConfig: {
        maxTokens, // The maximum response length
        temperature, // Using temperature for randomness control
      },
    };

    const response = await bedrockClient.send(new ConverseCommand(request));

    const bedrockOutputResponse = response.output?.message?.content?.[0]?.text;
    console.log("BEDROCK OVERALL TOKENS", response.usage?.totalTokens);

    return bedrockOutputResponse;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
