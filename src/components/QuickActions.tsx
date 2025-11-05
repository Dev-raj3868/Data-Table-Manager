import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Download, Upload, RefreshCw } from 'lucide-react';

interface QuickActionsProps {
  onAddNew: () => void;
  onExport: () => void;
  onImport: () => void;
  onRefresh: () => void;
}

export const QuickActions = ({ onAddNew, onExport, onImport, onRefresh }: QuickActionsProps) => {
  const actions = [
    {
      title: 'Add Entry',
      description: 'Create new row',
      icon: Plus,
      onClick: onAddNew,
      variant: 'default' as const,
    },
    {
      title: 'Export Data',
      description: 'Download CSV',
      icon: Download,
      onClick: onExport,
      variant: 'outline' as const,
    },
    {
      title: 'Import Data',
      description: 'Upload CSV',
      icon: Upload,
      onClick: onImport,
      variant: 'outline' as const,
    },
    {
      title: 'Refresh',
      description: 'Reload data',
      icon: RefreshCw,
      onClick: onRefresh,
      variant: 'outline' as const,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common operations at your fingertips</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {actions.map((action) => (
          <Button
            key={action.title}
            variant={action.variant}
            onClick={action.onClick}
            className="h-auto flex flex-col items-center justify-center gap-2 p-4"
          >
            <action.icon className="h-5 w-5" />
            <div className="text-center">
              <div className="text-sm font-medium">{action.title}</div>
              <div className="text-xs text-muted-foreground">{action.description}</div>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
};
