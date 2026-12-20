import { queryOptions } from "@tanstack/react-query";
import { listWishes } from "@/lib/wishes.functions";

export const wishesQuery = () => queryOptions({ queryKey: ["public-wishes"], queryFn: () => listWishes(), staleTime: 0 });