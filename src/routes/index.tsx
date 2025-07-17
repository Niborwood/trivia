import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  return (
    <div className="bg-black text-white h-screen w-screen grid place-items-center">
      <header className="flex flex-col items-center justify-center gap-4">
        <p className='text-5xl font-bold'>
          BlackGPT
        </p>
        <Link to="/game" className='text-2xl font-bold'>Jouer</Link>
      </header>
    </div>
  )
}
