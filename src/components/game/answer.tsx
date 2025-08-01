import { twMerge } from "tailwind-merge";

export const AnswerDisplay = ({ answer }: { answer: string | null }) => {
  const getStyle = () => {
    const defaultStyle = "text-gray-800";

    if (!answer) return defaultStyle;

    if (answer.toLowerCase().includes("oui")) {
      return "text-green-700/60";
    }
    if (answer.toLowerCase().includes("non")) {
      return "text-red-700/60";
    }

    return defaultStyle;
  };

  return (
    <div
      className={twMerge(
        "grid place-items-center h-full text-6xl font-extrabold rounded-md p-4 uppercase",
        getStyle(),
      )}
    >
      {answer}
    </div>
  );
};
