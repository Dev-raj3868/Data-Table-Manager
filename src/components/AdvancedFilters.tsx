import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Column } from '@/types/table';
import { Filter, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AdvancedFiltersProps {
  columns: Column[];
  onFilterChange: (filters: FilterConfig[]) => void;
}

export interface FilterConfig {
  columnId: string;
  operator: 'contains' | 'equals' | 'startsWith' | 'endsWith';
  value: string;
}

export const AdvancedFilters = ({ columns, onFilterChange }: AdvancedFiltersProps) => {
  const [filters, setFilters] = useState<FilterConfig[]>([]);
  const [selectedColumn, setSelectedColumn] = useState('');
  const [operator, setOperator] = useState<FilterConfig['operator']>('contains');
  const [filterValue, setFilterValue] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const visibleColumns = columns.filter(col => col.visible);

  const addFilter = () => {
    if (!selectedColumn || !filterValue) return;

    const newFilter: FilterConfig = {
      columnId: selectedColumn,
      operator,
      value: filterValue,
    };

    const updatedFilters = [...filters, newFilter];
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);

    // Reset form
    setSelectedColumn('');
    setOperator('contains');
    setFilterValue('');
  };

  const removeFilter = (index: number) => {
    const updatedFilters = filters.filter((_, i) => i !== index);
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const clearAllFilters = () => {
    setFilters([]);
    onFilterChange([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="h-4 w-4 mr-2" />
          Advanced Filters
          {filters.length > 0 && (
            <Badge variant="secondary" className="ml-2">
              {filters.length}
            </Badge>
          )}
        </Button>
        {filters.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            Clear All
          </Button>
        )}
      </div>

      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Filter Criteria</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="space-y-2">
                <Label>Column</Label>
                <Select value={selectedColumn} onValueChange={setSelectedColumn}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select column" />
                  </SelectTrigger>
                  <SelectContent>
                    {visibleColumns.map((col) => (
                      <SelectItem key={col.id} value={col.id}>
                        {col.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Operator</Label>
                <Select value={operator} onValueChange={(v) => setOperator(v as FilterConfig['operator'])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contains">Contains</SelectItem>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="startsWith">Starts with</SelectItem>
                    <SelectItem value="endsWith">Ends with</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Value</Label>
                <Input
                  placeholder="Filter value"
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addFilter()}
                />
              </div>

              <div className="space-y-2">
                <Label className="opacity-0">Action</Label>
                <Button onClick={addFilter} className="w-full">
                  Add Filter
                </Button>
              </div>
            </div>

            {filters.length > 0 && (
              <div className="space-y-2">
                <Label>Active Filters</Label>
                <div className="flex flex-wrap gap-2">
                  {filters.map((filter, index) => {
                    const column = columns.find(col => col.id === filter.columnId);
                    return (
                      <Badge key={index} variant="secondary" className="gap-2">
                        <span>
                          {column?.label} {filter.operator} "{filter.value}"
                        </span>
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-destructive"
                          onClick={() => removeFilter(index)}
                        />
                      </Badge>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
