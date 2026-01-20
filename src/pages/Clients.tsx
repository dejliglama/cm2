import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';

export function Clients() {
  return (
    <div>
      <PageHeader
        title="Clients"
        description="Manage your Meta Ad Account clients"
        action={{
          label: 'Add Client',
          onClick: () => console.log('Add client'),
          icon: Plus,
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-500">Clients module coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
