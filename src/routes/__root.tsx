import { createRootRoute, Link, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import { useCognito } from "../hooks/useCognito";

const RootComponent = () => {
  const { checkForRefreshToken } = useCognito();

  useEffect(() => {
    checkForRefreshToken();
  }, [checkForRefreshToken]);

  return (
    <div className="flex flex-col bg-black p-4 min-h-screen">
      <Link
        to="/"
        className="text-3xl font-extrabold uppercase inline-flex lg:block mx-auto p-2"
      >
        <span className="text-white">Triv</span>
        <span className="text-red-500">IA</span>
      </Link>
      <div className="bg-black grid place-items-center text-white pt-0 flex-1">
        <Outlet />
      </div>

      <TanStackRouterDevtools />
    </div>
  );
};

export const Route = createRootRoute({
  component: RootComponent,
});
