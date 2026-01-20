import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

export function Campaigns() {
  return (
    <div>
      <PageHeader
        title="Meta Campaigns"
        description="View and manage your Meta advertising campaigns"
      >
        <Button variant="outline" onClick={() => console.log('Sync campaigns')}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Sync Campaigns
        </Button>
      </PageHeader>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-500">Meta Campaigns module coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
