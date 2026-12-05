import { useQuery } from "@tanstack/react-query";
import adminAxios from "./adminAxios";

/**
 * Role of the second admin login: it may open only the custom-assessment pages
 * (build, test run, publish). The server enforces this; the panel only hides
 * what this login cannot use.
 */
export const ASSESSMENT_EDITOR = "ASSESSMENT_EDITOR";
export const ASSESSMENTS_HOME = "/dashboard/admin/why-not-you/coming-soon";

/** The signed-in user's role (shares the navbar's "authUser" query). undefined while loading. */
export function useAuthRole(): string | null | undefined {
  const { data, isLoading } = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      try {
        const response = await adminAxios.get("/auth/me");
        return response.data.user;
      } catch {
        return null;
      }
    },
  });
  if (isLoading) return undefined;
  return data?.role ?? null;
}
