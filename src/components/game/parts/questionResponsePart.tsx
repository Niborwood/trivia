import { twMerge } from "tailwind-merge";

export const QuestionResponsePart = ({ answer }: { answer: string | null }) => {
  const getStyle = () => {
    const defaultStyle = "text-gray-800";

    if (!answer) return defaultStyle;

    if (answer.toLowerCase().includes("oui")) {
      return "text-green-700";
    }
    if (answer.toLowerCase().includes("non")) {
      return "text-red-700";
    }

    return defaultStyle;
  };

  const getEmoji = () => {
    if (!answer) return "";
    if (answer.toLowerCase().includes("oui")) return "👍";
    if (answer.toLowerCase().includes("non")) return "👎";
    return "🥸";
  };

  return (
    <div
      className={twMerge(
        "grid place-items-center h-full text-3xl lg:text-5xl font-extrabold rounded-md p-4 uppercase animate-in fade-in-0 duration-1000",
        getStyle(),
      )}
    >
      {answer} {getEmoji()}
    </div>
  );
};
