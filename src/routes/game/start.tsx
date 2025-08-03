import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import type { Story } from "@/models/schemas";

export const Route = createFileRoute("/game/start")({
  component: RouteComponent,
});

import "swiper/css";
import "swiper/css/navigation";
import { ArrowLeft, ArrowRight, Loader2, Play } from "lucide-react";
import { useRef } from "react";
import { EffectCards } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCognito } from "@/hooks/useCognito";

function RouteComponent() {
  const navigate = useNavigate();
  const swiperRef = useRef<typeof Swiper | null>(null);
  const { user } = useCognito();

  if (!user) {
    navigate({ to: "/login" });
  }

  // FETCH STORIES
  const {
    data: stories,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["stories"],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/stories`, {
        headers: {
          Authorization: `${localStorage.getItem("accessToken")}`,
        },
      });
      const data = await response.json();
      return data as Story[];
    },
    refetchOnWindowFocus: false,
  });

  // START MUTATION
  const startGameMutation = useMutation({
    mutationFn: async (storyId: string) => {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/game/start`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${localStorage.getItem("accessToken")}`,
          },
          body: JSON.stringify({ storyId }),
        },
      );

      if (!response.ok) {
        console.error("Error starting game", response);
        return;
      }

      const data = await response.json();

      navigate({ to: `/game/${data.storyId}/play` });
      return data;
    },
  });

  if (isLoading) return <div>Loading stories...</div>;
  if (isError) return <div>Error loading stories</div>;

  return (
    <section className="grid place-items-center">
      <Swiper
        spaceBetween={20}
        slidesPerView={1}
        className="w-full mt-16"
        effect={"cards"}
        grabCursor={true}
        modules={[EffectCards]}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
      >
        {stories?.map((story) => (
          <SwiperSlide key={story.storyId} className="shadow-md">
            <Card
              key={story.storyId}
              className="flex flex-col justify-between h-[300px] cursor-grab"
              noShadow={true}
            >
              <p className="font-bold text-lg text-center">{story.excerpt}</p>
              <Button
                onClick={() => startGameMutation.mutate(story.storyId)}
                type="button"
                variant="dark"
                className="w-full flex gap-2 items-center justify-center text-lg"
              >
                {startGameMutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin" /> Création du jeu...
                  </>
                ) : (
                  <>
                    <Play strokeWidth={2.5} /> Commencer
                  </>
                )}
              </Button>
            </Card>
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="flex gap-8 mt-8">
        <Button
          className="-rotate-6"
          aria-label="Choisir une autre histoire"
          title="Choisir une autre histoire"
          onClick={() => swiperRef.current?.slidePrev()}
        >
          <ArrowLeft strokeWidth={2.5} className="size-10 rotate-6" />
        </Button>
        <Button
          className="rotate-6"
          aria-label="Choisir une autre histoire"
          title="Choisir une autre histoire"
          onClick={() => swiperRef.current?.slideNext()}
        >
          <ArrowRight strokeWidth={2.5} className="size-10 rotate-6" />
        </Button>
      </div>
    </section>
  );
}
