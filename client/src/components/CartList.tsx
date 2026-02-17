import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCreateOrder } from "@/hooks/use-orders";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export function CartList() {
  const { items, updateQuantity, removeItem, total, clearCart } = useCart();
  const createOrder = useCreateOrder();

  const handleCheckout = () => {
    if (items.length === 0) return;
    
    createOrder.mutate(
      {
        items: items.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      },
      {
        onSuccess: () => {
          clearCart();
        }
      }
    );
  };

  if (items.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
        <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-4">
          <ShoppingBag className="w-10 h-10 opacity-50" />
        </div>
        <h3 className="font-semibold text-lg text-foreground">Cart is empty</h3>
        <p className="text-sm mt-2 max-w-[200px]">Select items from the product grid to start an order.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white shadow-xl shadow-black/5">
      <div className="p-6 border-b bg-white/50 backdrop-blur-sm z-10">
        <h2 className="font-display font-bold text-xl">Current Order</h2>
        <p className="text-sm text-muted-foreground">{items.length} items selected</p>
      </div>

      <ScrollArea className="flex-1 p-6">
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="flex gap-4">
              <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center shrink-0 font-bold text-xs text-muted-foreground">
                {item.name.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h4 className="font-medium truncate pr-4">{item.name}</h4>
                  <p className="font-semibold text-foreground">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="text-xs text-muted-foreground">
                    {formatCurrency(item.price)} each
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 bg-secondary rounded-md p-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-sm hover:bg-white hover:text-destructive hover:shadow-sm"
                        onClick={() =>
                          item.quantity === 1
                            ? removeItem(item.id)
                            : updateQuantity(item.id, -1)
                        }
                      >
                        {item.quantity === 1 ? (
                          <Trash2 className="w-3 h-3" />
                        ) : (
                          <Minus className="w-3 h-3" />
                        )}
                      </Button>
                      <span className="text-xs font-mono font-medium w-6 text-center">
                        {item.quantity}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-sm hover:bg-white hover:text-primary hover:shadow-sm"
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 px-2 text-[11px]"
                        onClick={() => updateQuantity(item.id, -10)}
                        disabled={item.quantity <= 0}
                      >
                        -10
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 px-2 text-[11px]"
                        onClick={() => updateQuantity(item.id, -100)}
                        disabled={item.quantity <= 0}
                      >
                        -100
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-sm hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-6 bg-secondary/30 border-t space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span>{formatCurrency(total())}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax (0%)</span>
            <span>$0.00</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between items-end">
            <span className="font-bold text-lg">Total</span>
            <span className="font-display font-bold text-2xl text-primary">{formatCurrency(total())}</span>
          </div>
        </div>

        <Button 
          className="w-full h-12 text-lg font-semibold shadow-lg shadow-primary/20" 
          size="lg"
          onClick={handleCheckout}
          disabled={createOrder.isPending}
        >
          {createOrder.isPending ? "Processing..." : `Checkout • ${formatCurrency(total())}`}
        </Button>
      </div>
    </div>
  );
}
