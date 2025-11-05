import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, Columns3, Clock, TrendingUp } from 'lucide-react';
import { TableRow, Column } from '@/types/table';

interface DashboardStatsProps {
  data: TableRow[];
  columns: Column[];
  lastUpdated?: Date;
}

export const DashboardStats = ({ data, columns, lastUpdated }: DashboardStatsProps) => {
  const visibleColumns = columns.filter(col => col.visible);
  const totalRows = data.length;
  
  const stats = [
    {
      title: 'Total Rows',
      value: totalRows,
      icon: Database,
      description: 'Data entries',
    },
    {
      title: 'Active Columns',
      value: visibleColumns.length,
      icon: Columns3,
      description: `of ${columns.length} total`,
    },
    {
      title: 'Last Updated',
      value: lastUpdated ? new Date(lastUpdated).toLocaleDateString() : 'Today',
      icon: Clock,
      description: lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : 'Just now',
    },
    {
      title: 'Growth',
      value: totalRows > 0 ? '+12%' : '0%',
      icon: TrendingUp,
      description: 'vs last week',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stat.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
