import { Sidebar } from "@/components/Sidebar";
import { useProducts, useUpdateProduct } from "@/hooks/use-products";
import { formatCurrency } from "@/lib/formatters";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";

export default function Purchasing() {
  const { data: products } = useProducts();
  const updateProduct = useUpdateProduct();
  const [selectedVendor, setSelectedVendor] = useState<string>("all");
  const [quantities, setQuantities] = useState<Record<number, string>>({});

  const vendors = useMemo(() => {
    const set = new Set<string>();
    products?.forEach((p) => {
      if (p.vendorName) set.add(p.vendorName);
    });
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(
    () =>
      (products || []).filter((p) =>
        selectedVendor === "all" ? true : p.vendorName === selectedVendor
      ),
    [products, selectedVendor]
  );

  const handleQuantityChange = (id: number, value: string) => {
    if (!/^-?\d*$/.test(value)) return;
    setQuantities((prev) => ({ ...prev, [id]: value }));
  };

  const handleRestock = () => {
    const updates = filteredProducts
      .map((p) => {
        const raw = quantities[p.id];
        if (!raw) return null;
        const qty = parseInt(raw, 10);
        if (!qty) return null;
        return { product: p, qty };
      })
      .filter(Boolean) as { product: (typeof filteredProducts)[number]; qty: number }[];

    if (!updates.length) return;

    updates.forEach(({ product, qty }) => {
      updateProduct.mutate({
        id: product.id,
        stock: product.stock + qty,
      });
    });

    setQuantities({});
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="p-8 border-b bg-white flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display font-bold text-3xl text-foreground">
              Purchasing
            </h2>
            <p className="text-muted-foreground mt-1">
              Plan and record restocks grouped by vendor.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-muted-foreground">
              Vendor
            </label>
            <select
              className="border rounded-md px-3 py-2 text-sm bg-background"
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
            >
              <option value="all">All vendors</option>
              {vendors.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8 space-y-4">
          <div className="rounded-xl border bg-card shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Product</TableHead>
                  <TableHead>Vendor</TableHead>
                  <TableHead className="text-right">Current Stock</TableHead>
                  <TableHead className="text-right">
                    Order Cost / Avg. Cost
                  </TableHead>
                  <TableHead className="text-right">Restock Qty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No products for this vendor.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="max-w-xs">
                        <div className="font-medium">{product.name}</div>
                        {product.description && (
                          <div className="text-xs text-muted-foreground line-clamp-1">
                            {product.description}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {product.vendorName || "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        {product.stock}
                      </TableCell>
                      <TableCell className="text-right text-xs">
                        {product.orderCost != null
                          ? formatCurrency(product.orderCost)
                          : "—"}
                        {" / "}
                        {product.averageUnitCost != null
                          ? formatCurrency(product.averageUnitCost)
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Input
                          className="w-24 ml-auto text-right"
                          value={quantities[product.id] ?? ""}
                          onChange={(e) =>
                            handleQuantityChange(product.id, e.target.value)
                          }
                          placeholder="0"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleRestock} disabled={updateProduct.isPending}>
              Apply Restock
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}







