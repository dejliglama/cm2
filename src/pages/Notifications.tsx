import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function Notifications() {
  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Stay updated with alerts and activity"
      >
        <Button variant="outline" onClick={() => console.log('Mark all read')}>
          Mark All Read
        </Button>
      </PageHeader>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-500">Notifications module coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
