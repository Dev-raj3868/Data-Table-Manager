import { RefObject, useRef } from "react";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import Papa from "papaparse";
import { TableRow, Column } from "@/types/table";
import { toast } from "sonner";

interface ImportExportButtonsProps {
  data: TableRow[];
  columns: Column[];
  onImport: (data: TableRow[]) => void;
  exportButtonRef?: RefObject<HTMLButtonElement>;
  importButtonRef?: RefObject<HTMLButtonElement>;
}

export const ImportExportButtons = ({
  data,
  columns,
  onImport,
  exportButtonRef,
  importButtonRef,
}: ImportExportButtonsProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const visibleColumns = columns.filter((col) => col.visible);
    const exportData = data.map((row) => {
      const exportRow: any = {};
      visibleColumns.forEach((col) => {
        exportRow[col.label] = row[col.id] || "";
      });
      return exportRow;
    });

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `table-export-${Date.now()}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Data exported successfully");
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      toast.error("Please upload a valid CSV file");
      return;
    }

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          toast.error("Error parsing CSV file");
          console.error(results.errors);
          return;
        }

        try {
          const importedData = results.data
            .filter((row: any) => Object.values(row).some((val) => val))
            .map((row: any, index: number) => ({
              id: `imported-${Date.now()}-${index}`,
              name: row.Name || row.name || "",
              email: row.Email || row.email || "",
              age: parseInt(row.Age || row.age) || 0,
              role: row.Role || row.role || "",
              ...Object.keys(row).reduce((acc, key) => {
                const normalizedKey = key.toLowerCase().replace(/\s+/g, "_");
                if (!["name", "email", "age", "role"].includes(normalizedKey)) {
                  acc[normalizedKey] = row[key];
                }
                return acc;
              }, {} as any),
            }));

          onImport(importedData);
          toast.success(`Imported ${importedData.length} rows successfully`);
        } catch (error) {
          toast.error("Error processing imported data");
          console.error(error);
        }
      },
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={handleImport}
        className="hidden"
        id="csv-upload"
      />
      <Button
        ref={importButtonRef}
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        className="gap-2"
      >
        <Upload className="h-4 w-4" />
        Import CSV
      </Button>
      <Button ref={exportButtonRef} onClick={handleExport} className="gap-2">
        <Download className="h-4 w-4" />
        Export CSV
      </Button>
    </div>
  );
};
