export interface Column {
  id: string;
  label: string;
  visible: boolean;
  sortable: boolean;
  editable: boolean;
}

export interface TableRow {
  id: string;
  name: string;
  email: string;
  age: number;
  role: string;
  [key: string]: string | number;
}

export type SortDirection = 'asc' | 'desc' | null;

export interface SortConfig {
  key: string;
  direction: SortDirection;
}
