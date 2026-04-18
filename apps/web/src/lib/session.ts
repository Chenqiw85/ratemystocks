import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

export const useSession = () =>
  useQuery({
    queryKey: ["session"],
    queryFn: api.currentUser,
    retry: false
  });
