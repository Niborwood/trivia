import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/game")({
  beforeLoad: async ({ location }) => {
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      // Redirect to login if not authenticated
      throw redirect({
        to: "/login",
        search: {
          redirect: location.href,
        },
      });
    }
  },
  component: GameLayout,
});

function GameLayout() {
  return <Outlet />;
}
