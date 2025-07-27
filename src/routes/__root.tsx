import { createRootRoute, Outlet } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'

export const Route = createRootRoute({
  component: () => (
    <>
      <div className="bg-black grid place-items-center h-screen text-white">
      <Outlet />

        </div>
        
      <TanStackRouterDevtools />
    </>
  ),
})
