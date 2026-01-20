import { useAuth } from '@/hooks/useAuth';
import { useClients } from '@/hooks/useClients';
import { useEvents } from '@/hooks/useEvents';
import { useMetaCampaigns } from '@/hooks/useMetaCampaigns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function Dashboard() {
  const { user, signOut } = useAuth();
  const { data: clients, isLoading: clientsLoading } = useClients();
  const { data: events, isLoading: eventsLoading } = useEvents();
  const { data: campaigns, isLoading: campaignsLoading } = useMetaCampaigns();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">SoMe Manager</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {user?.email}
              </span>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-4">Welcome to SoMe Manager</h2>
            <p className="text-gray-600 mb-6">
              Multi-tenant social media campaign management platform
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Clients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {clientsLoading ? '...' : clients?.length || 0}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Total Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {eventsLoading ? '...' : events?.length || 0}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600">
                  Meta Campaigns
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {campaignsLoading ? '...' : campaigns?.length || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Setup Instructions */}
          <Card>
            <CardHeader>
              <CardTitle>Getting Started</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-semibold">To get started:</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
                  <li>Set up your Supabase project and add environment variables</li>
                  <li>Run the database migrations in Supabase SQL Editor</li>
                  <li>Create Supabase Edge Functions for Meta integration</li>
                  <li>Configure Meta App credentials</li>
                  <li>Add your first client via Meta OAuth</li>
                </ol>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-2">Next Steps:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-blue-800">
                  <li>Complete Supabase configuration</li>
                  <li>Set up Meta OAuth flow</li>
                  <li>Create your first event</li>
                  <li>Link Meta campaigns to events</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
