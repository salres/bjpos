import { Product } from "@shared/schema";
import { formatCurrency } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCart((state) => state.addItem);
  const addItemWithQuantity = useCart((state) => state.addItemWithQuantity);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Card
        className="overflow-hidden group hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 border-transparent hover:border-primary/20 bg-white h-full flex flex-col cursor-pointer"
        onClick={() => addItem(product)}
      >
        <div className="h-32 md:h-36 bg-secondary/50 flex items-center justify-center relative overflow-hidden">
          {/* Placeholder thumbnail; could be replaced with real image if thumbnail URL is set */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-background flex items-center justify-center font-display font-bold text-xl md:text-2xl text-primary shadow-inner">
            {product.name.substring(0, 2).toUpperCase()}
          </div>
        </div>
        <div className="p-4 flex-1 flex flex-col gap-2">
          <div className="space-y-1">
            <h3 className="font-semibold text-foreground line-clamp-2 text-sm md:text-base">
              {product.name}
            </h3>
            <p className="text-[11px] md:text-xs text-muted-foreground font-mono">
              UPC/SKU: {product.sku}
            </p>
            {product.size && (
              <p className="text-[11px] md:text-xs text-muted-foreground">
                Size: {product.size}
              </p>
            )}
            {product.description && (
              <p className="text-[11px] md:text-xs text-muted-foreground line-clamp-2">
                {product.description}
              </p>
            )}
          </div>
          <div className="mt-auto space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-primary text-base md:text-lg">
                {formatCurrency(product.price)}
              </span>
              <div className="text-[11px] md:text-xs text-muted-foreground flex items-center gap-1">
                Stock:{" "}
                <span
                  className={
                    product.stock < 10
                      ? "text-destructive font-medium"
                      : "text-foreground"
                  }
                >
                  {product.stock}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-11 text-[10px] md:h-8 md:w-12 md:text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  addItemWithQuantity(product, 10);
                }}
              >
                +10
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-11 text-[10px] md:h-8 md:w-12 md:text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  addItemWithQuantity(product, 100);
                }}
              >
                +100
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
