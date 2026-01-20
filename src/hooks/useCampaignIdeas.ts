import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useClientFilter } from '@/contexts/ClientFilterContext';
import type { Tables, InsertDto } from '@/types/database';

export function useCampaignIdeas() {
  const { selectedClientId, isFiltered } = useClientFilter();

  return useQuery({
    queryKey: ['campaign-ideas', selectedClientId],
    queryFn: async () => {
      let query = supabase
        .from('campaign_ideas')
        .select('*, clients(*), events(*)')
        .order('created_at', { ascending: false });

      if (isFiltered && selectedClientId) {
        query = query.eq('client_id', selectedClientId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useCampaignIdea(id: string | undefined) {
  return useQuery({
    queryKey: ['campaign-ideas', id],
    queryFn: async () => {
      if (!id) return null;

      const { data, error } = await supabase
        .from('campaign_ideas')
        .select('*, clients(*), events(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateCampaignIdea() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ideaData: {
      client_id: string;
      title: string;
      description?: string;
      status?: string;
      priority?: string;
      target_audience?: string;
      budget_estimate?: number;
      assigned_to?: string;
      event_id?: string;
      due_date?: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('campaign_ideas')
        .insert({
          ...ideaData,
          created_by: user.id,
        } as InsertDto<'campaign_ideas'>)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<'campaign_ideas'>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign-ideas'] });
    },
  });
}

export function useUpdateCampaignIdea() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<InsertDto<'campaign_ideas'>> }) => {
      const { data, error } = await supabase
        .from('campaign_ideas')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Tables<'campaign_ideas'>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign-ideas'] });
    },
  });
}

export function useDeleteCampaignIdea() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('campaign_ideas')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaign-ideas'] });
    },
  });
}
