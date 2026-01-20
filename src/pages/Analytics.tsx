import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

export function Analytics() {
  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Performance metrics and insights"
      >
        <Button variant="outline" onClick={() => console.log('Export report')}>
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </PageHeader>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-500">Analytics module coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
