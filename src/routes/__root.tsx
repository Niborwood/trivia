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
    <div className="flex flex-col bg-black p-4">
      <Link
        to="/"
        className="lg:right-0 z-10 text-3xl font-extrabold uppercase inline-flex lg:block mx-auto p-2"
      >
        <span className="text-white">Triv</span>
        <span className="text-red-500">IA</span>
      </Link>
      <div className="bg-black grid place-items-center h-screen text-white pt-0">
        <Outlet />
      </div>

      <TanStackRouterDevtools />
    </div>
  );
};

export const Route = createRootRoute({
  component: RootComponent,
});
