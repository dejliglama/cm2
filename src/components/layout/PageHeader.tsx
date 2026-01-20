import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  description?: string;
  backButton?: boolean;
  action?: {
    label: string;
    onClick: () => void;
    icon?: React.ElementType;
  };
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  backButton = false,
  action,
  children,
}: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            {backButton && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(-1)}
                className="flex-shrink-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-bold text-gray-900 truncate">
                {title}
              </h1>
              {description && (
                <p className="mt-1 text-sm text-gray-500">{description}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            {action && (
              <Button onClick={action.onClick}>
                {action.icon && <action.icon className="h-4 w-4 mr-2" />}
                {action.label}
              </Button>
            )}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
