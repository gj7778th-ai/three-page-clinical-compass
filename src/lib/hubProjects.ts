import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type HubProject = { id: string; title: string; description: string; url: string; image_url: string; coming_soon: boolean; hidden: boolean; sort_order: number };

export function useHubProjects() {
  return useQuery({
    queryKey: ["hub_projects"],
    queryFn: async () => {
      const { data, error } = await supabase.from("hub_projects").select("*").order("sort_order").order("created_at");
      if (error) throw error;
      return (data ?? []) as HubProject[];
    },
  });
}
