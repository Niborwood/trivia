import { useCognito } from '../hooks/useCognito';
import { createFileRoute, useNavigate } from '@tanstack/react-router';

export const Route = createFileRoute('/login')({
  component: RouteComponent,
})

function RouteComponent() {

  const { signUp } = useCognito();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    await signUp({ username, password, type: "signUp" });

    navigate({ to: '/' });
  }

  return <div>
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <input type="text" name="username" className="border border-gray-300 rounded-md p-2" />
      <input type="password" name="password" className="border border-gray-300 rounded-md p-2" />
      <button type="submit" className="bg-blue-500 text-white rounded-md p-2">Login</button>
    </form>
  </div>
}
