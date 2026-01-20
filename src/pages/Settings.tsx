import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent } from '@/components/ui/card';

export function Settings() {
  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your account and preferences"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-500">Settings module coming soon...</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
