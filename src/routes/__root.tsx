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
    <>
      <div className="bg-black grid place-items-center h-screen text-white p-4">
        <Link
          to="/"
          className="absolute top-2 lg:right-0 z-10 text-3xl font-extrabold uppercase inline-flex lg:block mx-auto"
        >
          <span className="text-white relative right-0">Triv</span>
          <span className="text-red-500 flex flex-col lg:leading-none lg:rotate-90 lg:translate-y-3 lg:translate-x-9">
            IA
          </span>
        </Link>
        <Outlet />
      </div>

      <TanStackRouterDevtools />
    </>
  );
};

export const Route = createRootRoute({
  component: RootComponent,
});
