import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useClientFilter } from '@/contexts/ClientFilterContext';
import type { Tables } from '@/types/database';

export function useMetaCampaigns() {
  const { selectedClients, isFiltered } = useClientFilter();

  return useQuery({
    queryKey: ['meta-campaigns', selectedClients],
    queryFn: async () => {
      let query = supabase
        .from('meta_campaigns')
        .select('*, clients(*)')
        .order('name', { ascending: true });

      if (isFiltered) {
        query = query.in('client_id', selectedClients);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useMetaCampaign(id: string | undefined) {
  return useQuery({
    queryKey: ['meta-campaigns', id],
    queryFn: async () => {
      if (!id) return null;

      const { data, error } = await supabase
        .from('meta_campaigns')
        .select('*, clients(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useMetaAdSets(campaignId?: string) {
  return useQuery({
    queryKey: ['meta-ad-sets', campaignId],
    queryFn: async () => {
      if (!campaignId) return [];

      const { data, error } = await supabase
        .from('meta_ad_sets')
        .select('*')
        .eq('meta_campaign_id', campaignId)
        .order('name', { ascending: true });

      if (error) throw error;
      return data as Tables<'meta_ad_sets'>[];
    },
    enabled: !!campaignId,
  });
}

export function useMetaAdSet(id: string | undefined) {
  return useQuery({
    queryKey: ['meta-ad-sets', id],
    queryFn: async () => {
      if (!id) return null;

      const { data, error } = await supabase
        .from('meta_ad_sets')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Tables<'meta_ad_sets'>;
    },
    enabled: !!id,
  });
}

export function useMetaAds(adSetId?: string) {
  return useQuery({
    queryKey: ['meta-ads', adSetId],
    queryFn: async () => {
      if (!adSetId) return [];

      const { data, error } = await supabase
        .from('meta_ads')
        .select('*')
        .eq('meta_ad_set_id', adSetId)
        .order('name', { ascending: true });

      if (error) throw error;
      return data as Tables<'meta_ads'>[];
    },
    enabled: !!adSetId,
  });
}

export function useMetaAd(id: string | undefined) {
  return useQuery({
    queryKey: ['meta-ads', id],
    queryFn: async () => {
      if (!id) return null;

      const { data, error } = await supabase
        .from('meta_ads')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Tables<'meta_ads'>;
    },
    enabled: !!id,
  });
}

// Get complete hierarchy for a campaign
export function useMetaCampaignHierarchy(campaignId: string | undefined) {
  return useQuery({
    queryKey: ['meta-campaign-hierarchy', campaignId],
    queryFn: async () => {
      if (!campaignId) return null;

      // Fetch campaign
      const { data: campaign, error: campaignError } = await supabase
        .from('meta_campaigns')
        .select('*, clients(*)')
        .eq('id', campaignId)
        .single();

      if (campaignError) throw campaignError;

      // Fetch ad sets for this campaign
      const { data: adSets, error: adSetsError } = await supabase
        .from('meta_ad_sets')
        .select('*')
        .eq('meta_campaign_id', campaignId)
        .order('name', { ascending: true });

      if (adSetsError) throw adSetsError;

      // Fetch ads for all ad sets
      const adSetIds = adSets.map((as) => as.id);
      let ads: Tables<'meta_ads'>[] = [];

      if (adSetIds.length > 0) {
        const { data: adsData, error: adsError } = await supabase
          .from('meta_ads')
          .select('*')
          .in('meta_ad_set_id', adSetIds)
          .order('name', { ascending: true });

        if (adsError) throw adsError;
        ads = adsData;
      }

      // Organize into hierarchy
      const adsByAdSet = ads.reduce((acc, ad) => {
        if (!acc[ad.meta_ad_set_id]) acc[ad.meta_ad_set_id] = [];
        acc[ad.meta_ad_set_id].push(ad);
        return acc;
      }, {} as Record<string, Tables<'meta_ads'>[]>);

      const adSetsWithAds = adSets.map((adSet) => ({
        ...adSet,
        ads: adsByAdSet[adSet.id] || [],
      }));

      return {
        ...campaign,
        adSets: adSetsWithAds,
      };
    },
    enabled: !!campaignId,
  });
}

// Sync campaigns from Meta API
export function useSyncMetaCampaigns() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (clientId: string) => {
      const { data, error } = await supabase.functions.invoke('fetch-meta-campaigns', {
        body: { clientId },
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meta-campaigns'] });
      queryClient.invalidateQueries({ queryKey: ['meta-ad-sets'] });
      queryClient.invalidateQueries({ queryKey: ['meta-ads'] });
    },
  });
}

// Get campaigns for a specific client
export function useClientMetaCampaigns(clientId: string | undefined) {
  return useQuery({
    queryKey: ['meta-campaigns', 'client', clientId],
    queryFn: async () => {
      if (!clientId) return [];

      const { data, error } = await supabase
        .from('meta_campaigns')
        .select('*')
        .eq('client_id', clientId)
        .order('name', { ascending: true });

      if (error) throw error;
      return data as Tables<'meta_campaigns'>[];
    },
    enabled: !!clientId,
  });
}
