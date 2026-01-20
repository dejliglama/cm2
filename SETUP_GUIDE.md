# SoMe Manager - Complete Setup Guide

This guide provides step-by-step instructions to set up the entire SoMe Manager platform.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Supabase Project Setup](#supabase-project-setup)
3. [Database Migrations](#database-migrations)
4. [Edge Functions](#edge-functions)
5. [Meta App Configuration](#meta-app-configuration)
6. [Frontend Configuration](#frontend-configuration)
7. [Testing](#testing)

---

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- Meta Developer account
- OpenAI API key (optional, for AI features)
- Git

---

## Supabase Project Setup

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose your organization
4. Fill in:
   - **Name**: `some-manager` (or your preferred name)
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to your users
5. Click "Create new project"
6. Wait for project to be ready (~2 minutes)

### Step 2: Get Credentials

1. In your project dashboard, go to **Settings** → **API**
2. Copy these values (you'll need them later):
   - **Project URL**: `https://your-project-id.supabase.co`
   - **anon public key**: `eyJ...` (long string)
   - **service_role key**: `eyJ...` (different long string)

---

## Database Migrations

Run these SQL scripts in order in the Supabase SQL Editor (**SQL Editor** → **New Query**).

### Migration 1: Core Tables

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Companies table (multi-tenancy based on email domain)
CREATE TABLE companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user',
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Clients table (represents Meta Ad Accounts)
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  meta_ad_account_id TEXT UNIQUE NOT NULL,
  meta_access_token TEXT NOT NULL,
  meta_token_expires_at TIMESTAMPTZ,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Events table (manually created, no longer synced from Yesplan)
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  location TEXT,
  description TEXT,
  event_type TEXT,
  some_status TEXT DEFAULT 'ikke_planlagt',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Campaign Ideas table
CREATE TABLE campaign_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'draft',
  priority TEXT DEFAULT 'medium',
  target_audience TEXT,
  budget_estimate NUMERIC,
  created_by UUID REFERENCES profiles(id),
  assigned_to UUID REFERENCES profiles(id),
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Meta Campaigns table (synced from Meta Ads API)
CREATE TABLE meta_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  meta_campaign_id TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT,
  objective TEXT,
  spend_cap NUMERIC,
  daily_budget NUMERIC,
  lifetime_budget NUMERIC,
  start_time TIMESTAMPTZ,
  stop_time TIMESTAMPTZ,
  effective_status TEXT,
  configured_status TEXT,
  insights JSONB DEFAULT '{}',
  last_synced_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(client_id, meta_campaign_id)
);

-- Meta Ad Sets table (synced from Meta Ads API)
CREATE TABLE meta_ad_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  meta_campaign_id UUID REFERENCES meta_campaigns(id) ON DELETE CASCADE,
  meta_ad_set_id TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT,
  optimization_goal TEXT,
  billing_event TEXT,
  bid_amount NUMERIC,
  daily_budget NUMERIC,
  lifetime_budget NUMERIC,
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  effective_status TEXT,
  configured_status TEXT,
  targeting JSONB DEFAULT '{}',
  insights JSONB DEFAULT '{}',
  last_synced_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(client_id, meta_ad_set_id)
);

-- Meta Ads table (synced from Meta Ads API)
CREATE TABLE meta_ads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  meta_ad_set_id UUID REFERENCES meta_ad_sets(id) ON DELETE CASCADE,
  meta_ad_id TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT,
  effective_status TEXT,
  configured_status TEXT,
  creative JSONB DEFAULT '{}',
  insights JSONB DEFAULT '{}',
  last_synced_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(client_id, meta_ad_id)
);

-- Event-Campaign Links table (links events to Meta campaigns)
CREATE TABLE event_meta_campaign_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  meta_campaign_id UUID REFERENCES meta_campaigns(id) ON DELETE CASCADE,
  linked_at TIMESTAMPTZ DEFAULT now(),
  linked_by UUID REFERENCES profiles(id),
  UNIQUE(event_id, meta_campaign_id)
);

-- Event Assets table
CREATE TABLE event_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  uploaded_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  link TEXT,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Comments table (for events and campaign ideas)
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  created_by UUID REFERENCES profiles(id),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- AI Prompts table
CREATE TABLE ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  system_prompt TEXT NOT NULL,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Error Logs table
CREATE TABLE error_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  error_type TEXT NOT NULL,
  error_message TEXT NOT NULL,
  stack_trace TEXT,
  user_id UUID REFERENCES profiles(id),
  context JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### Migration 2: Indexes and Functions

```sql
-- Indexes for better performance
CREATE INDEX idx_events_start_date ON events(start_date);
CREATE INDEX idx_events_client_id ON events(client_id);
CREATE INDEX idx_campaign_ideas_status ON campaign_ideas(status);
CREATE INDEX idx_campaign_ideas_client_id ON campaign_ideas(client_id);
CREATE INDEX idx_clients_company_id ON clients(company_id);
CREATE INDEX idx_profiles_company_id ON profiles(company_id);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read);
CREATE INDEX idx_comments_entity ON comments(entity_type, entity_id);

-- Meta structure indexes
CREATE INDEX idx_meta_campaigns_client_id ON meta_campaigns(client_id);
CREATE INDEX idx_meta_campaigns_meta_id ON meta_campaigns(meta_campaign_id);
CREATE INDEX idx_meta_ad_sets_client_id ON meta_ad_sets(client_id);
CREATE INDEX idx_meta_ad_sets_campaign_id ON meta_ad_sets(meta_campaign_id);
CREATE INDEX idx_meta_ad_sets_meta_id ON meta_ad_sets(meta_ad_set_id);
CREATE INDEX idx_meta_ads_client_id ON meta_ads(client_id);
CREATE INDEX idx_meta_ads_ad_set_id ON meta_ads(meta_ad_set_id);
CREATE INDEX idx_meta_ads_meta_id ON meta_ads(meta_ad_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaign_ideas_updated_at BEFORE UPDATE ON campaign_ideas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meta_campaigns_updated_at BEFORE UPDATE ON meta_campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meta_ad_sets_updated_at BEFORE UPDATE ON meta_ad_sets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meta_ads_updated_at BEFORE UPDATE ON meta_ads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ai_prompts_updated_at BEFORE UPDATE ON ai_prompts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to extract domain from email
CREATE OR REPLACE FUNCTION extract_domain(email TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN LOWER(SPLIT_PART(email, '@', 2));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to auto-assign user to company on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_domain TEXT;
  company_record RECORD;
BEGIN
  -- Extract domain from email
  user_domain := extract_domain(NEW.email);

  -- Check if company exists for this domain
  SELECT * INTO company_record FROM companies WHERE domain = user_domain;

  -- If company doesn't exist, create it
  IF company_record IS NULL THEN
    INSERT INTO companies (domain, name)
    VALUES (user_domain, user_domain)
    RETURNING * INTO company_record;
  END IF;

  -- Insert profile with company_id
  INSERT INTO profiles (id, email, company_id)
  VALUES (NEW.id, NEW.email, company_record.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

### Migration 3: Row Level Security (RLS)

```sql
-- Enable RLS on all tables
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE meta_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE meta_ad_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE meta_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_meta_campaign_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE error_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to get user's company_id
CREATE OR REPLACE FUNCTION auth.user_company_id()
RETURNS UUID AS $$
  SELECT company_id FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Companies policies
CREATE POLICY "Users can view own company" ON companies FOR SELECT
  USING (id = auth.user_company_id());

-- Profiles policies
CREATE POLICY "Users can view profiles in own company" ON profiles FOR SELECT
  USING (company_id = auth.user_company_id());
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Clients policies
CREATE POLICY "Users can view clients in own company" ON clients FOR SELECT
  USING (company_id = auth.user_company_id());
CREATE POLICY "Users can create clients in own company" ON clients FOR INSERT
  WITH CHECK (company_id = auth.user_company_id());
CREATE POLICY "Users can update clients in own company" ON clients FOR UPDATE
  USING (company_id = auth.user_company_id());
CREATE POLICY "Users can delete clients in own company" ON clients FOR DELETE
  USING (company_id = auth.user_company_id());

-- Events policies
CREATE POLICY "Users can view events in own company" ON events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = events.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "Users can create events in own company" ON events FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = events.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "Users can update events in own company" ON events FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = events.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "Users can delete events in own company" ON events FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = events.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );

-- Campaign ideas policies
CREATE POLICY "Users can view campaign ideas in own company" ON campaign_ideas FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = campaign_ideas.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "Users can create campaign ideas in own company" ON campaign_ideas FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = campaign_ideas.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "Users can update campaign ideas in own company" ON campaign_ideas FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = campaign_ideas.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "Users can delete campaign ideas in own company" ON campaign_ideas FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = campaign_ideas.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );

-- Meta Campaigns policies
CREATE POLICY "Users can view meta campaigns in own company" ON meta_campaigns FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = meta_campaigns.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "System can manage meta campaigns" ON meta_campaigns FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = meta_campaigns.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );

-- Meta Ad Sets policies
CREATE POLICY "Users can view meta ad sets in own company" ON meta_ad_sets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = meta_ad_sets.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "System can manage meta ad sets" ON meta_ad_sets FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = meta_ad_sets.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );

-- Meta Ads policies
CREATE POLICY "Users can view meta ads in own company" ON meta_ads FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = meta_ads.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "System can manage meta ads" ON meta_ads FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = meta_ads.client_id
      AND clients.company_id = auth.user_company_id()
    )
  );

-- Event-Campaign links policies
CREATE POLICY "Users can view links in own company" ON event_meta_campaign_links FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM events e
      JOIN clients c ON c.id = e.client_id
      WHERE e.id = event_meta_campaign_links.event_id
      AND c.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "Users can manage links in own company" ON event_meta_campaign_links FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM events e
      JOIN clients c ON c.id = e.client_id
      WHERE e.id = event_meta_campaign_links.event_id
      AND c.company_id = auth.user_company_id()
    )
  );

-- Event Assets policies
CREATE POLICY "Users can view assets in own company" ON event_assets FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM events e
      JOIN clients c ON c.id = e.client_id
      WHERE e.id = event_assets.event_id
      AND c.company_id = auth.user_company_id()
    )
  );
CREATE POLICY "Users can upload assets in own company" ON event_assets FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM events e
      JOIN clients c ON c.id = e.client_id
      WHERE e.id = event_assets.event_id
      AND c.company_id = auth.user_company_id()
    )
  );

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT
  USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE
  USING (auth.uid() = user_id);
CREATE POLICY "System can create notifications" ON notifications FOR INSERT
  WITH CHECK (true);

-- Comments policies
CREATE POLICY "Users can view comments in own company" ON comments FOR SELECT
  USING (
    CASE entity_type
      WHEN 'event' THEN EXISTS (
        SELECT 1 FROM events e
        JOIN clients c ON c.id = e.client_id
        WHERE e.id::text = comments.entity_id
        AND c.company_id = auth.user_company_id()
      )
      WHEN 'campaign_idea' THEN EXISTS (
        SELECT 1 FROM campaign_ideas ci
        JOIN clients c ON c.id = ci.client_id
        WHERE ci.id::text = comments.entity_id
        AND c.company_id = auth.user_company_id()
      )
      ELSE false
    END
  );
CREATE POLICY "Users can create comments in own company" ON comments FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE
  USING (auth.uid() = created_by);

-- AI Prompts policies
CREATE POLICY "Users can view prompts in own company" ON ai_prompts FOR SELECT
  USING (company_id = auth.user_company_id());
CREATE POLICY "Users can manage prompts in own company" ON ai_prompts FOR ALL
  USING (company_id = auth.user_company_id());

-- Error logs policies
CREATE POLICY "Users can insert errors" ON error_logs FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Users can view errors in own company" ON error_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = error_logs.user_id
      AND profiles.company_id = auth.user_company_id()
    )
  );
```

---

## Edge Functions

Create these Edge Functions in Supabase. For detailed instructions on deploying Edge Functions, see [Supabase Edge Functions Documentation](https://supabase.com/docs/guides/functions).

### Setting Up Edge Functions Locally (Optional)

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Create functions directory
mkdir -p supabase/functions
```

### Edge Function 1: meta-oauth-callback

**File**: `supabase/functions/meta-oauth-callback/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { code, clientId, userId } = await req.json();

    const appId = Deno.env.get('META_APP_ID');
    const appSecret = Deno.env.get('META_APP_SECRET');
    const redirectUri = `${req.headers.get('origin')}/meta-oauth-callback`;

    // Exchange code for access token
    const tokenUrl = `https://graph.facebook.com/v18.0/oauth/access_token?client_id=${appId}&redirect_uri=${redirectUri}&client_secret=${appSecret}&code=${code}`;

    const tokenResponse = await fetch(tokenUrl);
    const tokenData = await tokenResponse.json();

    if (tokenData.error) {
      throw new Error(tokenData.error.message);
    }

    const accessToken = tokenData.access_token;

    // Get ad accounts
    const adAccountsUrl = `https://graph.facebook.com/v18.0/me/adaccounts?access_token=${accessToken}`;
    const adAccountsResponse = await fetch(adAccountsUrl);
    const adAccountsData = await adAccountsResponse.json();

    if (adAccountsData.error) {
      throw new Error(adAccountsData.error.message);
    }

    // Return ad accounts for user to select
    return new Response(
      JSON.stringify({
        accessToken,
        expiresIn: tokenData.expires_in,
        adAccounts: adAccountsData.data,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
```

### Edge Function 2: fetch-meta-campaigns

**File**: `supabase/functions/fetch-meta-campaigns/index.ts`

See the build order document for the complete code (too large to include here in full).

Key functionality:
- Fetches complete Meta Ads hierarchy
- Stores Campaigns → Ad Sets → Ads
- Includes performance insights at each level
- Handles pagination and rate limiting

### Deploying Edge Functions

```bash
# Deploy a single function
supabase functions deploy meta-oauth-callback

# Deploy all functions
supabase functions deploy
```

### Setting Secrets

```bash
# Set Meta App credentials
supabase secrets set META_APP_ID=your_app_id
supabase secrets set META_APP_SECRET=your_app_secret

# Set OpenAI key
supabase secrets set OPENAI_API_KEY=your_openai_key
```

Or set them in the Supabase Dashboard: **Settings** → **Edge Functions** → **Secrets**

---

## Meta App Configuration

### Step 1: Create Meta App

1. Go to [developers.facebook.com](https://developers.facebook.com)
2. Click **My Apps** → **Create App**
3. Choose **Business** as the app type
4. Fill in app details and create

### Step 2: Add Facebook Login

1. In your app dashboard, click **Add Product**
2. Find **Facebook Login** and click **Set Up**
3. Choose **Web** platform

### Step 3: Configure OAuth Settings

1. Go to **Facebook Login** → **Settings**
2. Add Valid OAuth Redirect URIs:
   - For local development: `http://localhost:5173/meta-oauth-callback`
   - For production: `https://your-app.com/meta-oauth-callback`
3. Save changes

### Step 4: Add Permissions

1. Go to **App Review** → **Permissions and Features**
2. Request these permissions:
   - `ads_read`
   - `ads_management`
3. Follow the review process (may require business verification)

### Step 5: Get App Credentials

1. Go to **Settings** → **Basic**
2. Copy:
   - **App ID**
   - **App Secret** (click Show)
3. Add these to your Supabase Edge Functions secrets

---

## Frontend Configuration

### Step 1: Create .env File

In the project root, create `.env`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_public_key_here
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`

---

## Testing

### Test Multi-Tenancy

1. Sign up with `user1@company-a.com`
2. Create some test data (clients, events)
3. Sign out
4. Sign up with `user2@company-b.com`
5. Verify you don't see company-a's data
6. Sign up with `user3@company-a.com`
7. Verify you see the same data as user1

### Test Client Management

1. Add Meta App credentials to `.env`
2. Click "Add Client" (to be implemented)
3. Complete OAuth flow
4. Select ad account
5. Verify client appears in dashboard

### Test Meta Sync

1. With a client added, trigger sync
2. Check `meta_campaigns` table for data
3. Check `meta_ad_sets` table
4. Check `meta_ads` table
5. Verify hierarchy relationships

---

## Troubleshooting

### Database Connection Issues

- Verify `VITE_SUPABASE_URL` is correct
- Verify `VITE_SUPABASE_ANON_KEY` is correct
- Check Supabase project status

### RLS Policy Errors

- Verify all migrations ran successfully
- Check if user is authenticated
- Verify company_id is set in profile

### Meta OAuth Issues

- Verify redirect URI matches exactly
- Check Meta App is not in development mode restrictions
- Verify permissions are approved

### Edge Function Errors

- Check Edge Function logs in Supabase dashboard
- Verify secrets are set correctly
- Check CORS headers

---

## Next Steps

1. Complete UI implementation (Events, Campaigns, Analytics pages)
2. Add more Edge Functions as needed
3. Implement file upload for assets
4. Add real-time subscriptions
5. Deploy to production (Vercel, Netlify, or Replit)

---

## Production Deployment

### Vercel Deployment

```bash
npm install -g vercel
vercel
```

### Environment Variables on Vercel

Add these in Vercel Dashboard → Settings → Environment Variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Update Meta OAuth Redirect URI

Add your production URL to Meta App settings:
- `https://your-app.vercel.app/meta-oauth-callback`

---

## Support

For issues and questions, contact the development team or create an issue in the repository.
