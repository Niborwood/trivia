import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import { useCognito } from "../hooks/useCognito";

const RootComponent = () => {
  const { checkForRefreshToken } = useCognito();

  useEffect(() => {
    checkForRefreshToken();
  }, [checkForRefreshToken]);

  return (
    <>
      <div className="bg-black grid place-items-center h-screen text-white p-4">
        <div className="absolute top-2 right-2 z-10 text-2xl font-extrabold uppercase">
          Noir <span className="text-red-500">Stories</span>
        </div>
        <Outlet />
      </div>

      <TanStackRouterDevtools />
    </>
  );
};

export const Route = createRootRoute({
  component: RootComponent,
});
