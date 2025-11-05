import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Settings, Plus } from "lucide-react";
import { Column } from "@/types/table";
import { toast } from "sonner";

interface ManageColumnsModalProps {
  columns: Column[];
  onUpdateColumns: (columns: Column[]) => void;
}

export const ManageColumnsModal = ({
  columns,
  onUpdateColumns,
}: ManageColumnsModalProps) => {
  const [open, setOpen] = useState(false);
  const [newColumnName, setNewColumnName] = useState("");

  const handleToggleColumn = (columnId: string) => {
    const updatedColumns = columns.map((col) =>
      col.id === columnId ? { ...col, visible: !col.visible } : col
    );
    onUpdateColumns(updatedColumns);
  };

  const handleAddColumn = () => {
    if (!newColumnName.trim()) {
      toast.error("Please enter a column name");
      return;
    }

    const columnId = newColumnName.toLowerCase().replace(/\s+/g, "_");
    
    if (columns.some((col) => col.id === columnId)) {
      toast.error("Column already exists");
      return;
    }

    const newColumn: Column = {
      id: columnId,
      label: newColumnName,
      visible: true,
      sortable: true,
      editable: true,
    };

    onUpdateColumns([...columns, newColumn]);
    setNewColumnName("");
    toast.success(`Column "${newColumnName}" added successfully`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Settings className="h-4 w-4" />
          Manage Columns
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Columns</DialogTitle>
          <DialogDescription>
            Add new columns or show/hide existing ones
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="new-column">Add New Column</Label>
            <div className="flex gap-2">
              <Input
                id="new-column"
                placeholder="e.g., Department"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddColumn()}
              />
              <Button onClick={handleAddColumn} size="icon" className="shrink-0">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Column Visibility</Label>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {columns.map((column) => (
                <div key={column.id} className="flex items-center gap-2">
                  <Checkbox
                    id={column.id}
                    checked={column.visible}
                    onCheckedChange={() => handleToggleColumn(column.id)}
                  />
                  <Label
                    htmlFor={column.id}
                    className="cursor-pointer font-normal"
                  >
                    {column.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
