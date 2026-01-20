import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Plus } from 'lucide-react';

export function Ideas() {
  return (
    <div>
      <PageHeader
        title="Campaign Ideas"
        description="Plan and manage campaign ideas"
        action={{
          label: 'New Idea',
          onClick: () => console.log('Create idea'),
          icon: Plus,
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-500">Campaign Ideas module coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
