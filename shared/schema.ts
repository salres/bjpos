import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  itemNo: text("item_no"),
  name: text("name").notNull(),
  departmentName: text("department_name"),
  description: text("description"),
  size: text("size"),
  price: integer("price").notNull(), // Stored in cents (Philippine Peso)
  stock: integer("stock").notNull().default(0),
  orderCost: integer("order_cost"),
  averageUnitCost: integer("average_unit_cost"),
  sku: text("sku").notNull().unique(), // Maps to upc
  itemType: text("item_type"),
  vendorName: text("vendor_name"),
  thumbnail: text("thumbnail"),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  total: integer("total").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  productId: integer("product_id").notNull(),
  quantity: integer("quantity").notNull(),
  price: integer("price").notNull(), // Price at time of purchase
  productName: text("product_name").notNull(), // Snapshot of name
});

// === RELATIONS ===
export const productsRelations = relations(products, ({ many }) => ({
  orderItems: many(orderItems),
}));

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });
export const insertOrderItemSchema = createInsertSchema(orderItems).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;

// Request types
export type CreateProductRequest = InsertProduct;
export type UpdateProductRequest = Partial<InsertProduct>;

export type CartItem = {
  productId: number;
  quantity: number;
};

export type CreateOrderRequest = {
  items: CartItem[];
};

// Response types
export type ProductResponse = Product;
export type OrderResponse = Order & { items: OrderItem[] };
