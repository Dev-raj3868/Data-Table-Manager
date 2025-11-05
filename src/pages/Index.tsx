import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { DataTable } from "@/components/DataTable";
import { ManageColumnsModal } from "@/components/ManageColumnsModal";
import { ImportExportButtons } from "@/components/ImportExportButtons";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DashboardStats } from "@/components/DashboardStats";
import { QuickActions } from "@/components/QuickActions";
import { AdvancedFilters, FilterConfig } from "@/components/AdvancedFilters";
import { TableRow, Column } from "@/types/table";
import { Database } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const initialColumns: Column[] = [
  { id: "name", label: "Name", visible: true, sortable: true, editable: true },
  { id: "email", label: "Email", visible: true, sortable: true, editable: true },
  { id: "age", label: "Age", visible: true, sortable: true, editable: true },
  { id: "role", label: "Role", visible: true, sortable: true, editable: true },
];

const initialData: TableRow[] = [
  { id: "1", name: "John Doe", email: "john@example.com", age: 28, role: "Developer" },
  { id: "2", name: "Jane Smith", email: "jane@example.com", age: 32, role: "Designer" },
  { id: "3", name: "Bob Johnson", email: "bob@example.com", age: 45, role: "Manager" },
  { id: "4", name: "Alice Brown", email: "alice@example.com", age: 26, role: "Developer" },
  { id: "5", name: "Charlie Wilson", email: "charlie@example.com", age: 35, role: "Analyst" },
  { id: "6", name: "Diana Martinez", email: "diana@example.com", age: 29, role: "Designer" },
  { id: "7", name: "Edward Lee", email: "edward@example.com", age: 41, role: "Manager" },
  { id: "8", name: "Fiona Taylor", email: "fiona@example.com", age: 27, role: "Developer" },
  { id: "9", name: "George Anderson", email: "george@example.com", age: 38, role: "Analyst" },
  { id: "10", name: "Hannah White", email: "hannah@example.com", age: 31, role: "Designer" },
  { id: "11", name: "Ian Thomas", email: "ian@example.com", age: 43, role: "Manager" },
  { id: "12", name: "Julia Moore", email: "julia@example.com", age: 25, role: "Developer" },
];

const Index = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [data, setData] = useState<TableRow[]>([]);
  const [columns, setColumns] = useState<Column[]>(initialColumns);
  const [loadingData, setLoadingData] = useState(true);
  const [filters, setFilters] = useState<FilterConfig[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const addNewButtonRef = useRef<HTMLButtonElement>(null);
  const exportButtonRef = useRef<HTMLButtonElement>(null);
  const importButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      loadTableData();
    }
  }, [user]);

  const loadTableData = async () => {
    try {
      setLoadingData(true);
      const { data: tableData, error } = await supabase
        .from('table_data')
        .select('*')
        .eq('user_id', user?.id);

      if (error) throw error;

      if (tableData && tableData.length > 0) {
        const parsedData = tableData.map((item) => ({
          id: item.id,
          ...(item.data as Record<string, any>),
        })) as TableRow[];
        setData(parsedData);
      } else {
        setData(initialData);
      }

      const savedColumns = localStorage.getItem("tableColumns");
      if (savedColumns) {
        setColumns(JSON.parse(savedColumns));
      }
    } catch (error: any) {
      toast.error('Error loading data');
      setData(initialData);
    } finally {
      setLoadingData(false);
    }
  };

  const saveTableData = async (newData: TableRow[]) => {
    if (!user) return;

    try {
      // Delete all existing data for this user
      await supabase
        .from('table_data')
        .delete()
        .eq('user_id', user.id);

      // Insert new data
      const dataToInsert = newData.map((row) => {
        const { id, ...rest } = row;
        return {
          id,
          user_id: user.id,
          data: rest,
        };
      });

      const { error } = await supabase
        .from('table_data')
        .insert(dataToInsert);

      if (error) throw error;
    } catch (error: any) {
      toast.error('Error saving data');
    }
  };

  const handleUpdateData = (newData: TableRow[]) => {
    setData(newData);
    saveTableData(newData);
    setLastUpdated(new Date());
  };

  const handleRefresh = () => {
    loadTableData();
    toast.success('Data refreshed');
  };

  useEffect(() => {
    localStorage.setItem("tableColumns", JSON.stringify(columns));
  }, [columns]);

  const handleImport = (importedData: TableRow[]) => {
    setData(importedData);
    saveTableData(importedData);
    setLastUpdated(new Date());
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--gradient-subtle)] p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary text-primary-foreground">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Data Table Manager
              </h1>
              <p className="text-muted-foreground mt-1">
                Manage, edit, and export your data efficiently
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <DashboardStats data={data} columns={columns} lastUpdated={lastUpdated} />

        <QuickActions
          onAddNew={() => addNewButtonRef.current?.click()}
          onExport={() => exportButtonRef.current?.click()}
          onImport={() => importButtonRef.current?.click()}
          onRefresh={handleRefresh}
        />

        <AdvancedFilters columns={columns} onFilterChange={setFilters} />

        <div className="flex flex-col sm:flex-row gap-3 justify-end">
          <ManageColumnsModal columns={columns} onUpdateColumns={setColumns} />
          <ImportExportButtons
            data={data}
            columns={columns}
            onImport={handleImport}
            exportButtonRef={exportButtonRef}
            importButtonRef={importButtonRef}
          />
        </div>

        <DataTable
          data={data}
          columns={columns}
          onUpdateData={handleUpdateData}
          onReorderColumns={setColumns}
          filters={filters}
          addNewButtonRef={addNewButtonRef}
        />
      </div>
    </div>
  );
};

export default Index;
