import { useCognito } from '../hooks/useCognito';
import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';
import { useEffect } from 'react';


const RootComponent = () => {
  const { checkForRefreshToken } = useCognito();

  useEffect(() => {
    checkForRefreshToken();
  }, [checkForRefreshToken]);

  return (
    <>
      <div className="bg-black grid place-items-center h-screen text-white">
        <Outlet />

      </div>

      <TanStackRouterDevtools />
    </>
  );
}


export const Route = createRootRoute({
  component: RootComponent,
});

