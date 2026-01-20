import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';

export function Events() {
  return (
    <div>
      <PageHeader
        title="Events"
        description="Manage your social media events"
        action={{
          label: 'Create Event',
          onClick: () => console.log('Create event'),
          icon: Plus,
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-500">Events module coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
