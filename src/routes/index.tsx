import { useCognito } from "../hooks/useCognito";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
	component: Index,
});

function Index() {
	const { checkForRefreshToken, user } = useCognito();

	useEffect(() => {
		checkForRefreshToken();
	}, [checkForRefreshToken]);

	console.log({
		metas: import.meta.env,
		user
	});

	return (
		<div className="p-2">
			<h3>Black GPT</h3>
			<Link to="/game/start">Game</Link>
			<Link to="/login">Login</Link>
		</div>
	);
}
