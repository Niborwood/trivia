interface TextQuestionProps {
  askQuestion: (question: string) => Promise<void>;
}

export const TextQuestion = ({ askQuestion }: TextQuestionProps) => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const question = formData.get("question") as string;
    askQuestion(question);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="question"
        placeholder="Ask a question"
        id="question"
      />
      <button type="submit">Ask</button>
    </form>
  );
};
