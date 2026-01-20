# SoMe Manager - Social Media Campaign Management Platform

A multi-tenant social media campaign management platform that integrates Meta Ads performance metrics with manual event management.

## Features

- **Multi-tenancy**: Automatic company assignment based on email domain
- **Client Management**: Meta Ad Account integration via OAuth
- **Event Management**: Manual event creation and tracking
- **Meta Ads Integration**: Complete hierarchy (Campaigns → Ad Sets → Ads)
- **Campaign Ideas**: Ideation and planning workflow
- **Analytics**: Performance metrics and risk analysis
- **AI Content Generation**: OpenAI-powered text generation

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: React Query (TanStack Query)
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **Authentication**: Supabase Auth
- **APIs**: Meta Ads API, OpenAI API

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- Meta Developer account (for Meta Ads integration)
- OpenAI API key (for AI features)

### 1. Clone and Install

```bash
git clone <repository-url>
cd cm2
npm install
```

### 2. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your Project URL and anon key
3. Create a `.env` file in the root:

```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Database Setup

Run the SQL migrations in your Supabase SQL Editor (in order):

1. **Migration 1: Core Tables** - Creates all database tables
2. **Migration 2: Indexes and Functions** - Adds performance indexes and triggers
3. **Migration 3: Row Level Security** - Implements multi-tenancy security

See the build order document for complete SQL scripts.

### 4. Storage Buckets

Create these buckets in Supabase Storage:

- `event-assets` (Private)
- `campaign-assets` (Private)

Configure RLS policies to allow authenticated users to upload/download.

### 5. Edge Functions Setup

Deploy these Supabase Edge Functions:

- `meta-oauth-callback` - Handles Meta OAuth flow
- `fetch-meta-campaigns` - Syncs Meta Ads hierarchy
- `generate-some-text` - AI text generation
- `send-push-notification` - Push notifications

Add these secrets in your Supabase dashboard:

```
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
OPENAI_API_KEY=your_openai_key
```

### 6. Meta App Configuration

1. Go to [developers.facebook.com](https://developers.facebook.com)
2. Create a new app
3. Add "Facebook Login" product
4. Configure OAuth redirect URI: `https://your-app.com/meta-oauth-callback`
5. Add permissions: `ads_read`, `ads_management`

### 7. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`

## Project Structure

```
src/
├── components/
│   ├── ui/                    # shadcn/ui components
│   ├── dashboard/
│   ├── events/
│   ├── meta/                  # Meta Ads hierarchy components
│   ├── clients/
│   └── ...
├── pages/
│   ├── Dashboard.tsx
│   ├── Auth.tsx
│   └── ...
├── hooks/
│   ├── useAuth.tsx
│   ├── useClients.ts
│   ├── useEvents.ts
│   ├── useMetaCampaigns.ts
│   └── ...
├── lib/
│   ├── utils.ts
│   └── riskEngine.ts
├── contexts/
│   └── ClientFilterContext.tsx
├── integrations/
│   └── supabase/
├── types/
│   └── database.ts
└── App.tsx
```

## Key Concepts

### Multi-Tenancy

- Users are automatically assigned to companies based on email domain
- All data is isolated by company_id
- Row Level Security (RLS) enforces data access control

### Client Filtering

- Global client filter allows users to focus on specific clients
- All data hooks respect the client filter
- Filter persists across page navigation

### Meta Ads Hierarchy

```
Client (Meta Ad Account)
  └── Campaign
      └── Ad Set
          └── Ad
```

Each level has:
- Metrics (impressions, clicks, spend, CTR, CPC, etc.)
- Status tracking
- Budget management
- Performance insights

### Risk Engine

Analyzes events and campaigns for:
- Missing campaigns
- Low spend
- Creative fatigue
- Poor performance metrics
- Timeline risks

## Development Roadmap

- [x] Phase 1: Foundation (Auth, Routing, UI)
- [x] Phase 2: Multi-tenancy & Client Management
- [ ] Phase 3: Dashboard
- [ ] Phase 4: Events Module
- [ ] Phase 5: Meta Campaigns View
- [ ] Phase 6: Campaign Ideas
- [ ] Phase 7: Analytics
- [ ] Phase 8: Assets & AI
- [ ] Phase 9: Notifications
- [ ] Phase 10: Testing & Deployment

## Contributing

This is a proprietary project. Contact the team for contribution guidelines.

## License

Proprietary - All rights reserved

## Support

For issues and questions, contact the development team.
