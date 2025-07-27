import {
  BedrockRuntimeClient,
  ConversationRole,
  ConverseCommand,
} from "@aws-sdk/client-bedrock-runtime";
import { getPrompt } from "./utils/prompt";

const TEST = true;

export const handler = async (event: any) => {
  const { question } = JSON.parse(event.body);

  const client = new BedrockRuntimeClient({ region: "eu-west-3" });

  const modelId = "eu.amazon.nova-micro-v1:0";

  const testContext = `En octobre 1958, le pape Pie XII décède au palais de Castel Gandolfo de Rome. Son médecin personnel, Dr Riccardo Galeazzi‑Lisi, décide d'employer une méthode expérimentale : il enduit le corps d'huiles, de résines et l'enveloppe dans du plastique au lieu d'enlever les organes internes pour stopper la décomposition.

Résultat : une chaleur d'automne humide, aucun refroidissement et un corps scellé favorisent la putréfaction. Des bactéries produisent du gaz à l'intérieur du cadavre. Quelques jours plus tard, la poitrine se dilate, une odeur nauséabonde envahit la salle et, selon les témoins, le corps a subitement explosé lors de son transport vers la basilique Saint‑Pierre. La peau devient verdâtre, le visage se couvre de rides, et plusieurs gardes suisses, incommodés, s'évanouissent.

Les cardinaux sont obligés de confisquer l'embaumement : pour éviter un nouveau scandale, le corps est ré-embaumé la nuit et masqué avec un masque de cire et argent avant d'être présenté neuf jours de plus aux fidèles.

Le Dr Galeazzi‑Lisi est immédiatement renvoyé, radié de l'Ordre des médecins et exclu du Vatican.`;

  const message = {
    content: [
      {
        text: TEST
          ? `Dis uniquement "Test"`
          : getPrompt({ question, context: testContext }),
      },
    ],
    role: ConversationRole.USER,
  };

  const request = {
    modelId,
    messages: [message],
    inferenceConfig: {
      maxTokens: 10, // The maximum response length
      temperature: 0.1, // Using temperature for randomness control
    },
  };

  try {
    const response = await client.send(new ConverseCommand(request));
    console.log("TOKEN", response.usage?.totalTokens);
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: response.output?.message?.content?.[0]?.text,
      }),
    };
  } catch (error: any) {
    console.error(`ERROR: Can't invoke '${modelId}'. Reason: ${error.message}`);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
