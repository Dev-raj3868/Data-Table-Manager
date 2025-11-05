import { useState, useMemo, RefObject } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Edit2,
  Trash2,
  Save,
  X,
  GripVertical,
  Plus,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TableRow as TableRowType, Column, SortConfig } from "@/types/table";
import { FilterConfig } from "@/components/AdvancedFilters";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";

interface DataTableProps {
  data: TableRowType[];
  columns: Column[];
  onUpdateData: (data: TableRowType[]) => void;
  onReorderColumns: (columns: Column[]) => void;
  filters?: FilterConfig[];
  addNewButtonRef?: RefObject<HTMLButtonElement>;
}

export const DataTable = ({
  data,
  columns,
  onUpdateData,
  onReorderColumns,
  filters = [],
  addNewButtonRef,
}: DataTableProps) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: "",
    direction: null,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editedData, setEditedData] = useState<TableRowType | null>(null);
  const [deleteRowId, setDeleteRowId] = useState<string | null>(null);
  const [editingRows, setEditingRows] = useState<Set<string>>(new Set());
  const [editedRows, setEditedRows] = useState<Map<string, TableRowType>>(new Map());
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const rowsPerPage = 10;

  const visibleColumns = columns.filter((col) => col.visible);

  const handleSort = (columnKey: string) => {
    let direction: "asc" | "desc" | null = "asc";
    if (sortConfig.key === columnKey && sortConfig.direction === "asc") {
      direction = "desc";
    } else if (sortConfig.key === columnKey && sortConfig.direction === "desc") {
      direction = null;
    }
    setSortConfig({ key: columnKey, direction });
  };

  const filteredAndSortedData = useMemo(() => {
    let filtered = [...data];

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter((row) =>
        Object.values(row).some((value) =>
          value.toString().toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply advanced filters
    if (filters.length > 0) {
      filtered = filtered.filter((row) => {
        return filters.every((filter) => {
          const cellValue = String(row[filter.columnId] || '').toLowerCase();
          const filterValue = filter.value.toLowerCase();

          switch (filter.operator) {
            case 'contains':
              return cellValue.includes(filterValue);
            case 'equals':
              return cellValue === filterValue;
            case 'startsWith':
              return cellValue.startsWith(filterValue);
            case 'endsWith':
              return cellValue.endsWith(filterValue);
            default:
              return true;
          }
        });
      });
    }

    // Apply sorting
    if (sortConfig.direction) {
      filtered.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];
        
        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [data, searchQuery, sortConfig, filters]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredAndSortedData.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredAndSortedData, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedData.length / rowsPerPage);

  const handleEdit = (row: TableRowType) => {
    setEditingRowId(row.id);
    setEditedData({ ...row });
  };

  const handleSave = () => {
    if (!editedData) return;

    if (!editedData.name.trim() || !editedData.email.trim()) {
      toast.error("Name and Email are required");
      return;
    }

    if (isNaN(editedData.age) || editedData.age < 0) {
      toast.error("Age must be a valid number");
      return;
    }

    const updatedData = data.map((row) =>
      row.id === editingRowId ? editedData : row
    );
    onUpdateData(updatedData);
    setEditingRowId(null);
    setEditedData(null);
    toast.success("Changes saved successfully");
  };

  const handleCancel = () => {
    setEditingRowId(null);
    setEditedData(null);
  };

  const handleAddNew = () => {
    const newRow: TableRowType = {
      id: Date.now().toString(),
      name: "",
      email: "",
      age: 0,
      role: "",
    };
    
    // Add any dynamic columns with empty values
    columns.forEach((col) => {
      if (!newRow.hasOwnProperty(col.id)) {
        newRow[col.id] = "";
      }
    });

    onUpdateData([newRow, ...data]);
    setEditingRowId(newRow.id);
    setEditedData(newRow);
    toast.success("New row added - fill in the details");
  };

  const handleDelete = (rowId: string) => {
    setDeleteRowId(rowId);
  };

  const confirmDelete = () => {
    if (!deleteRowId) return;
    const updatedData = data.filter((row) => row.id !== deleteRowId);
    onUpdateData(updatedData);
    setDeleteRowId(null);
    toast.success("Row deleted successfully");
  };

  const handleEditAll = (row: TableRowType) => {
    const newEditingRows = new Set(editingRows);
    newEditingRows.add(row.id);
    setEditingRows(newEditingRows);
    
    const newEditedRows = new Map(editedRows);
    newEditedRows.set(row.id, { ...row });
    setEditedRows(newEditedRows);
  };

  const handleSaveAll = () => {
    const updatedData = data.map((row) => {
      const editedRow = editedRows.get(row.id);
      return editedRow || row;
    });
    
    onUpdateData(updatedData);
    setEditingRows(new Set());
    setEditedRows(new Map());
    toast.success("All changes saved successfully");
  };

  const handleCancelAll = () => {
    setEditingRows(new Set());
    setEditedRows(new Map());
    toast.info("All changes cancelled");
  };

  const updateEditedRow = (rowId: string, field: string, value: any) => {
    const newEditedRows = new Map(editedRows);
    const currentRow = newEditedRows.get(rowId);
    if (currentRow) {
      newEditedRows.set(rowId, { ...currentRow, [field]: value });
      setEditedRows(newEditedRows);
    }
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(visibleColumns);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    const newColumns = columns.map((col) => {
      const newIndex = items.findIndex((item) => item.id === col.id);
      return newIndex >= 0 ? items[newIndex] : col;
    });

    onReorderColumns(newColumns);
  };

  const getSortIcon = (columnKey: string) => {
    if (sortConfig.key !== columnKey || !sortConfig.direction) {
      return <ArrowUpDown className="ml-2 h-4 w-4" />;
    }
    return sortConfig.direction === "asc" ? (
      <ArrowUp className="ml-2 h-4 w-4" />
    ) : (
      <ArrowDown className="ml-2 h-4 w-4" />
    );
  };

  const hasUnsavedChanges = editingRows.size > 0;
  const allSelected = selectedRows.size > 0 && selectedRows.size === paginatedData.length;
  const someSelected = selectedRows.size > 0 && selectedRows.size < paginatedData.length;

  const handleSelectAll = () => {
    if (allSelected) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(paginatedData.map(row => row.id)));
    }
  };

  const handleSelectRow = (rowId: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(rowId)) {
      newSelected.delete(rowId);
    } else {
      newSelected.add(rowId);
    }
    setSelectedRows(newSelected);
  };

  const handleBulkDelete = () => {
    const updatedData = data.filter((row) => !selectedRows.has(row.id));
    onUpdateData(updatedData);
    setSelectedRows(new Set());
    toast.success(`Deleted ${selectedRows.size} rows`);
  };

  const handleBulkExport = () => {
    const selectedData = data.filter((row) => selectedRows.has(row.id));
    const csv = [
      visibleColumns.map(col => col.label).join(','),
      ...selectedData.map(row =>
        visibleColumns.map(col => `"${row[col.id] || ''}"`).join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `selected-data-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success(`Exported ${selectedRows.size} rows`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <Input
          placeholder="Search all fields..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className="max-w-xs"
        />
        <div className="flex items-center gap-2">
          {selectedRows.size > 0 && (
            <>
              <Button size="sm" onClick={handleBulkExport} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Selected ({selectedRows.size})
              </Button>
              <Button size="sm" onClick={handleBulkDelete} variant="destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Selected
              </Button>
            </>
          )}
          {hasUnsavedChanges && (
            <>
              <Button size="sm" onClick={handleSaveAll} variant="default">
                <Save className="h-4 w-4 mr-2" />
                Save All
              </Button>
              <Button size="sm" onClick={handleCancelAll} variant="outline">
                <X className="h-4 w-4 mr-2" />
                Cancel All
              </Button>
            </>
          )}
          <Button ref={addNewButtonRef} size="sm" onClick={handleAddNew} variant="default">
            <Plus className="h-4 w-4 mr-2" />
            Add New
          </Button>
        </div>
      </div>
      
      <div className="text-sm text-muted-foreground">
        Showing {filteredAndSortedData.length} of {data.length} rows
      </div>

      <div className="rounded-lg border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <DragDropContext onDragEnd={handleDragEnd}>
            <Table>
              <TableHeader>
                <Droppable droppableId="columns" direction="horizontal">
                  {(provided) => (
                    <TableRow
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                    >
                      <TableHead className="w-12">
                        <Checkbox
                          checked={allSelected}
                          onCheckedChange={handleSelectAll}
                          aria-label="Select all"
                        />
                      </TableHead>
                      {visibleColumns.map((column, index) => (
                        <Draggable
                          key={column.id}
                          draggableId={column.id}
                          index={index}
                        >
                          {(provided) => (
                            <TableHead
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              className="group"
                            >
                              <div className="flex items-center gap-2">
                                <div
                                  {...provided.dragHandleProps}
                                  className="cursor-grab opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <GripVertical className="h-4 w-4" />
                                </div>
                                {column.sortable ? (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleSort(column.id)}
                                    className="-ml-3 h-8 data-[state=open]:bg-accent"
                                  >
                                    {column.label}
                                    {getSortIcon(column.id)}
                                  </Button>
                                ) : (
                                  <span>{column.label}</span>
                                )}
                              </div>
                            </TableHead>
                          )}
                        </Draggable>
                      ))}
                      <TableHead className="w-[100px]">Actions</TableHead>
                      {provided.placeholder}
                    </TableRow>
                  )}
                </Droppable>
              </TableHeader>
              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={visibleColumns.length + 1}
                      className="h-24 text-center"
                    >
                      No results found.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((row) => {
                    const isEditing = editingRowId === row.id || editingRows.has(row.id);
                    const currentData = editingRows.has(row.id) 
                      ? editedRows.get(row.id) 
                      : (editingRowId === row.id ? editedData : row);

                    return (
                      <TableRow 
                        key={row.id}
                        onDoubleClick={() => !isEditing && handleEditAll(row)}
                        className="cursor-pointer"
                      >
                        <TableCell>
                          <Checkbox
                            checked={selectedRows.has(row.id)}
                            onCheckedChange={() => handleSelectRow(row.id)}
                            aria-label={`Select row ${row.id}`}
                          />
                        </TableCell>
                        {visibleColumns.map((column) => (
                          <TableCell key={column.id}>
                            {isEditing && column.editable ? (
                              <Input
                                value={currentData?.[column.id] || ""}
                                onChange={(e) => {
                                  if (editingRows.has(row.id)) {
                                    updateEditedRow(
                                      row.id,
                                      column.id,
                                      column.id === "age" ? parseInt(e.target.value) || 0 : e.target.value
                                    );
                                  } else if (editingRowId === row.id) {
                                    setEditedData({
                                      ...editedData!,
                                      [column.id]:
                                        column.id === "age"
                                          ? parseInt(e.target.value) || 0
                                          : e.target.value,
                                    });
                                  }
                                }}
                                type={column.id === "age" ? "number" : "text"}
                                className="h-8"
                              />
                            ) : (
                              row[column.id]
                            )}
                          </TableCell>
                        ))}
                        <TableCell>
                          {editingRowId === row.id ? (
                            <div className="flex gap-2">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={handleSave}
                                className="h-8 w-8 text-accent"
                              >
                                <Save className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={handleCancel}
                                className="h-8 w-8"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : editingRows.has(row.id) ? (
                            <div className="flex gap-2">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => {
                                  const newEditingRows = new Set(editingRows);
                                  newEditingRows.delete(row.id);
                                  setEditingRows(newEditingRows);
                                  const newEditedRows = new Map(editedRows);
                                  newEditedRows.delete(row.id);
                                  setEditedRows(newEditedRows);
                                }}
                                className="h-8 w-8"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleEdit(row)}
                                className="h-8 w-8"
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                onClick={() => handleDelete(row.id)}
                                className="h-8 w-8 text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </DragDropContext>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <AlertDialog open={!!deleteRowId} onOpenChange={() => setDeleteRowId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the row.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
