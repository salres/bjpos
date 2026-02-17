import { Sidebar } from "@/components/Sidebar";
import { useProducts, useDeleteProduct, useImportProducts, useZeroStock } from "@/hooks/use-products";
import { ProductFormDialog } from "@/components/ProductFormDialog";
import { formatCurrency } from "@/lib/formatters";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Search, Trash2, Edit, Upload, SlidersHorizontal } from "lucide-react";
import { useMemo, useState, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Inventory() {
  const { data: products, isLoading } = useProducts();
  const deleteProduct = useDeleteProduct();
  const importProducts = useImportProducts();
  const zeroStock = useZeroStock();
  const [search, setSearch] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    sku: true,
    name: true,
    description: true,
    size: true,
    price: true,
    stock: true,
    departmentName: false,
    vendorName: false,
    orderCost: false,
    averageUnitCost: false,
  });

  const [sortBy, setSortBy] = useState<keyof typeof sortFields>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sortFields = {
    sku: (p: any) => p.sku ?? "",
    name: (p: any) => p.name ?? "",
    price: (p: any) => p.price ?? 0,
    stock: (p: any) => p.stock ?? 0,
    departmentName: (p: any) => p.departmentName ?? "",
    vendorName: (p: any) => p.vendorName ?? "",
  } as const;

  const filteredProducts = useMemo(
    () =>
      products
        ?.filter(
          (p) =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.sku.toLowerCase().includes(search.toLowerCase())
        ) ?? [],
    [products, search]
  );

  const sortedProducts = useMemo(() => {
    const arr = [...filteredProducts];
    const fieldGetter = sortFields[sortBy];
    arr.sort((a, b) => {
      const va = fieldGetter(a);
      const vb = fieldGetter(b);
      if (va < vb) return sortDir === "asc" ? -1 : 1;
      if (va > vb) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return arr;
  }, [filteredProducts, sortBy, sortDir]);

  const toggleSort = (key: keyof typeof sortFields) => {
    if (sortBy === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir("asc");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importProducts.mutate(file);
      // Reset input so same file can be selected again if needed
      if (fileInputRef.current) fileInputRef.current.value = ""; 
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="p-8 border-b bg-white">
            <div className="flex justify-between items-start mb-6 gap-4">
            <div>
              <h2 className="font-display font-bold text-3xl text-foreground">Inventory</h2>
              <p className="text-muted-foreground mt-1">Manage your products, stock levels, and prices.</p>
            </div>
            <div className="flex gap-3 flex-wrap justify-end">
              <input
                type="file"
                accept=".csv"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              <Button 
                variant="outline" 
                className="gap-2"
                onClick={() => fileInputRef.current?.click()}
                disabled={importProducts.isPending}
              >
                {importProducts.isPending ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Upload className="w-4 h-4" />}
                Import CSV
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="gap-2 text-destructive border-destructive/40 hover:bg-destructive/5"
                    disabled={zeroStock.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                    Zero All Stock
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Set all stock to zero?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will update every product&apos;s stock level to 0. This action cannot be
                      undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => zeroStock.mutate()}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Confirm
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <ProductFormDialog />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 mt-4">
            <div className="relative max-w-md w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or SKU..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Visible columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {Object.entries(visibleColumns).map(([key, value]) => (
                  <DropdownMenuCheckboxItem
                    key={key}
                    checked={value}
                    onCheckedChange={(checked) =>
                      setVisibleColumns((prev) => ({
                        ...prev,
                        [key]: Boolean(checked),
                      }))
                    }
                  >
                    {key === "sku"
                      ? "UPC / SKU"
                      : key === "departmentName"
                        ? "Department"
                        : key === "vendorName"
                          ? "Vendor"
                          : key === "orderCost"
                            ? "Order Cost"
                            : key === "averageUnitCost"
                              ? "Average Unit Cost"
                              : key[0].toUpperCase() + key.slice(1)}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          <div className="rounded-xl border bg-card shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {visibleColumns.sku && (
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => toggleSort("sku")}
                    >
                      UPC / SKU
                    </TableHead>
                  )}
                  {visibleColumns.name && (
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => toggleSort("name")}
                    >
                      Name
                    </TableHead>
                  )}
                  {visibleColumns.description && <TableHead>Description</TableHead>}
                  {visibleColumns.size && <TableHead>Size</TableHead>}
                  {visibleColumns.price && (
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => toggleSort("price")}
                    >
                      Price
                    </TableHead>
                  )}
                  {visibleColumns.stock && (
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => toggleSort("stock")}
                    >
                      Stock
                    </TableHead>
                  )}
                  {visibleColumns.departmentName && <TableHead>Department</TableHead>}
                  {visibleColumns.vendorName && (
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => toggleSort("vendorName")}
                    >
                      Vendor
                    </TableHead>
                  )}
                  {visibleColumns.orderCost && <TableHead>Order Cost</TableHead>}
                  {visibleColumns.averageUnitCost && (
                    <TableHead>Average Unit Cost</TableHead>
                  )}
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                   <TableRow>
                     <TableCell colSpan={6} className="h-24 text-center">Loading inventory...</TableCell>
                   </TableRow>
                ) : sortedProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No products found
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedProducts.map((product) => (
                    <TableRow key={product.id}>
                      {visibleColumns.sku && (
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {product.sku}
                        </TableCell>
                      )}
                      {visibleColumns.name && (
                        <TableCell className="font-medium">{product.name}</TableCell>
                      )}
                      {visibleColumns.description && (
                        <TableCell className="max-w-xs truncate">
                          {product.description}
                        </TableCell>
                      )}
                      {visibleColumns.size && (
                        <TableCell className="text-xs text-muted-foreground">
                          {product.size}
                        </TableCell>
                      )}
                      {visibleColumns.price && (
                        <TableCell>{formatCurrency(product.price)}</TableCell>
                      )}
                      {visibleColumns.stock && (
                        <TableCell>{product.stock}</TableCell>
                      )}
                      {visibleColumns.departmentName && (
                        <TableCell className="text-xs text-muted-foreground">
                          {product.departmentName}
                        </TableCell>
                      )}
                      {visibleColumns.vendorName && (
                        <TableCell className="text-xs text-muted-foreground">
                          {product.vendorName}
                        </TableCell>
                      )}
                      {visibleColumns.orderCost && (
                        <TableCell>
                          {product.orderCost != null
                            ? formatCurrency(product.orderCost)
                            : "—"}
                        </TableCell>
                      )}
                      {visibleColumns.averageUnitCost && (
                        <TableCell>
                          {product.averageUnitCost != null
                            ? formatCurrency(product.averageUnitCost)
                            : "—"}
                        </TableCell>
                      )}
                      <TableCell>
                        <Badge variant={product.stock > 10 ? "secondary" : product.stock > 0 ? "outline" : "destructive"}>
                          {product.stock > 10 ? "In Stock" : product.stock > 0 ? "Low Stock" : "Out of Stock"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <ProductFormDialog 
                            product={product} 
                            trigger={
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Edit className="w-4 h-4" />
                              </Button>
                            }
                          />
                          
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Product?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently remove "{product.name}" from your inventory. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => deleteProduct.mutate(product.id)}
                                  className="bg-destructive hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>
    </div>
  );
}
