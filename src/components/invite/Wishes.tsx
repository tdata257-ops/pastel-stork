import { useEffect, useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { ParentsNames } from "@/components/invite/ParentsNames";
import { EVENT } from "@/config/event";
import { publishWish } from "@/lib/wishes.functions";
import { wishesQuery } from "@/lib/wishes-query";
import { wishInput } from "@/lib/wishes-schema";

const avatarInitial = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? "?";

export function Wishes({ guestName = "" }: { guestName?: string }) {
  const { data: wishes } = useSuspenseQuery(wishesQuery());
  const queryClient = useQueryClient();
  const publish = useServerFn(publishWish);
  const [name, setName] = useState(guestName);
  const [message, setMessage] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const mutation = useMutation({
    mutationFn: publish,
    onSuccess: async () => {
      setMessage("");
      await queryClient.invalidateQueries({ queryKey: ["public-wishes"] });
    },
  });

  useEffect(() => {
    if (!api) return;
    const update = () => setCurrent(api.selectedScrollSnap());
    update();
    api.on("select", update);
    api.on("reInit", update);
    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  useEffect(() => {
    if (!api || wishes.length < 2 || paused) return;
    const id = window.setInterval(() => api.scrollNext(), 5000);
    return () => window.clearInterval(id);
  }, [api, wishes.length, paused]);
  return (
    <div className="mx-auto mt-8 max-w-xl">
      <form
        className="space-y-5 border-y border-pink-soft py-7"
        onSubmit={(event) => {
          event.preventDefault();
          const parsed = wishInput.safeParse({ guest_name: name, message });
          setInvalid(!parsed.success);
          if (parsed.success) mutation.mutate({ data: parsed.data });
        }}
      >
        <div>
          <label htmlFor="wish-name" className="mb-2 block text-lg font-medium">
            {EVENT.wishesNameLabel}
          </label>
          <input
            id="wish-name"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-input bg-card px-4 py-3 outline-none focus:ring-2 focus:ring-blue-soft"
          />
        </div>
        <div>
          <label htmlFor="parents-message" className="mb-3 block text-lg font-medium">
            <ParentsNames text={EVENT.wishesLabel} />
          </label>
          <textarea
            id="parents-message"
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={500}
            rows={4}
            className="max-h-40 w-full resize-none overflow-y-auto rounded-md border border-input bg-card p-4 outline-none focus:ring-2 focus:ring-blue-soft"
          />
        </div>
        <p className="text-sm text-muted-foreground">{EVENT.wishesNotice}</p>
        {(invalid || mutation.isError) && (
          <p role="alert" className="text-sm text-destructive">
            {EVENT.wishesError}
          </p>
        )}
        {mutation.isSuccess && (
          <p role="status" className="text-sm text-blue-deep">
            {EVENT.wishesSuccess}
          </p>
        )}
        <Button
          type="submit"
          disabled={mutation.isPending}
          className="h-auto w-full gap-3 rounded-full bg-reveal-gradient py-4 text-base text-primary-foreground"
        >
          <Send className={mutation.isPending ? "animate-pulse" : ""} />
          {EVENT.wishesSubmit}
        </Button>
      </form>
      <div
        className="mt-8"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        {wishes.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">{EVENT.wishesEmpty}</p>
        ) : (
          <>
            <Carousel
              opts={{ align: "start", loop: wishes.length > 1 }}
              setApi={setApi}
              aria-label="Mensajes de los invitados"
              aria-roledescription="carrusel"
            >
              <CarouselContent>
                {wishes.map((wish, index) => (
                  <CarouselItem key={wish.id}>
                    <article
                      className={`flex h-full flex-col rounded-2xl border-2 bg-card p-6 ${index % 2 ? "border-blue-soft" : "border-pink-soft"}`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`flex size-9 shrink-0 items-center justify-center rounded-full font-display text-base font-semibold ${index % 2 ? "bg-blue-soft text-blue-deep" : "bg-pink-soft text-pink-deep"}`}
                        >
                          {avatarInitial(wish.guest_name)}
                        </span>
                        <h3 className="break-words font-display text-xl font-semibold">
                          {wish.guest_name}
                        </h3>
                      </div>
                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
                        {wish.message}
                      </p>
                    </article>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
            {wishes.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  type="button"
                  aria-label="Mensaje anterior"
                  onClick={() => api?.scrollPrev()}
                  className="flex size-9 items-center justify-center rounded-full border border-pink-soft bg-card text-pink-deep transition hover:bg-pink-soft/40"
                >
                  <ChevronLeft className="size-5" strokeWidth={1.5} />
                </button>
                <div className="flex items-center gap-2">
                  {wishes.map((wish, index) => (
                    <button
                      key={wish.id}
                      type="button"
                      aria-label={`Ver mensaje ${index + 1}`}
                      aria-current={index === current}
                      onClick={() => api?.scrollTo(index)}
                      className={`h-2 rounded-full transition-all ${index === current ? "w-6 bg-reveal-gradient" : "w-2 bg-pink-soft"}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Mensaje siguiente"
                  onClick={() => api?.scrollNext()}
                  className="flex size-9 items-center justify-center rounded-full border border-pink-soft bg-card text-pink-deep transition hover:bg-pink-soft/40"
                >
                  <ChevronRight className="size-5" strokeWidth={1.5} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
