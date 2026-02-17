import { 
  products, orders, orderItems,
  type Product, type InsertProduct, type UpdateProduct,
  type Order, type CreateOrderRequest, type OrderItem
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  getProductBySku(sku: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: UpdateProduct): Promise<Product>;
  deleteProduct(id: number): Promise<void>;
  zeroAllStock(): Promise<void>;
  
  // Orders
  getOrders(): Promise<(Order & { items: OrderItem[] })[]>;
  createOrder(order: CreateOrderRequest): Promise<Order>;
}

export class DatabaseStorage implements IStorage {
  async getProducts(): Promise<Product[]> {
    return await db.select().from(products).orderBy(desc(products.id));
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async getProductBySku(sku: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.sku, sku));
    return product;
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db
      .insert(products)
      .values(insertProduct)
      .returning();
    return product;
  }

  async updateProduct(id: number, updateProduct: UpdateProduct): Promise<Product> {
    const [product] = await db
      .update(products)
      .set(updateProduct)
      .where(eq(products.id, id))
      .returning();
    return product;
  }

  async deleteProduct(id: number): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  async zeroAllStock(): Promise<void> {
    await db.update(products).set({ stock: 0 });
  }

  async getOrders(): Promise<(Order & { items: OrderItem[] })[]> {
    const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
    const allItems = await db.select().from(orderItems);
    
    return allOrders.map(order => ({
      ...order,
      items: allItems.filter(item => item.orderId === order.id)
    }));
  }

  async createOrder(request: CreateOrderRequest): Promise<Order> {
    let total = 0;
    const itemsToInsert = [];

    for (const item of request.items) {
      const product = await this.getProduct(item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);
      
      total += product.price * item.quantity;
      itemsToInsert.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
        productName: product.name
      });
    }

    const [order] = await db.insert(orders).values({ total }).returning();

    for (const item of itemsToInsert) {
      await db.insert(orderItems).values({
        ...item,
        orderId: order.id
      });
      
      await db.update(products)
        .set({ 
          stock: (await this.getProduct(item.productId))!.stock - item.quantity 
        })
        .where(eq(products.id, item.productId));
    }

    return order;
  }
}

export const storage = new DatabaseStorage();
