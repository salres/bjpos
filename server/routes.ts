import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertProductSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import { parse } from "csv-parse";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Products
  app.get(api.products.list.path, async (req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  app.post(api.products.create.path, async (req, res) => {
    try {
      const input = api.products.create.input.parse(req.body);
      // Check SKU uniqueness
      const existing = await storage.getProductBySku(input.sku);
      if (existing) {
        return res.status(400).json({ message: "SKU already exists" });
      }
      const product = await storage.createProduct(input);
      res.status(201).json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.products.update.path, async (req, res) => {
    try {
      const input = api.products.update.input.parse(req.body);
      const product = await storage.updateProduct(Number(req.params.id), input);
      if (!product) return res.status(404).json({ message: "Product not found" });
      res.json(product);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.products.delete.path, async (req, res) => {
    await storage.deleteProduct(Number(req.params.id));
    res.sendStatus(204);
  });

  // Zero out stock for all products
  app.post(api.products.zeroStock.path, async (_req, res) => {
    await storage.zeroAllStock();
    res.json({ message: "All product stock has been set to zero." });
  });

  // Orders
  app.get(api.orders.list.path, async (req, res) => {
    const orders = await storage.getOrders();
    res.json(orders);
  });

  app.post(api.orders.create.path, async (req, res) => {
    try {
      const input = api.orders.create.input.parse(req.body);
      const order = await storage.createOrder(input);
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      } else if (err instanceof Error) {
        return res.status(400).json({ message: err.message });
      }
      throw err;
    }
  });

  // CSV Import
  app.post(api.products.import.path, upload.single('file'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const records: any[] = [];
    const parser = parse({
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    parser.on('readable', function(){
      let record;
      while ((record = parser.read()) !== null) {
        records.push(record);
      }
    });

    parser.on('error', function(err){
      console.error(err.message);
      res.status(400).json({ message: "Error parsing CSV" });
    });

    parser.on('end', async function(){
      let count = 0;
      const errors: string[] = [];

      for (const record of records) {
        try {
          // Map CSV columns to schema based on user specified headers:
          // item no.,item name,department name,item description,size,regular price,quantity,order cost,average unit cost,upc,item type,vendor name
          const name = record["item name"];
          const regularPrice = record["regular price"];
          const rawUpc = record["upc"]?.toString().trim();
          const rawItemNo = record["item no."]?.toString().trim();

          if (!name) {
            throw new Error("Missing required column: item name");
          }
          if (!regularPrice) {
            throw new Error("Missing required column: regular price");
          }

          const priceFloat = parseFloat(regularPrice);
          if (Number.isNaN(priceFloat)) {
            throw new Error(`Invalid regular price: ${regularPrice}`);
          }
          const priceCents = Math.round(priceFloat * 100);

          const quantityRaw = record["quantity"];
          const quantity =
            quantityRaw === undefined || quantityRaw === ""
              ? 0
              : parseInt(quantityRaw, 10);
          if (Number.isNaN(quantity)) {
            throw new Error(`Invalid quantity: ${quantityRaw}`);
          }

          const orderCostRaw = record["order cost"];
          const orderCostCents =
            orderCostRaw && orderCostRaw !== ""
              ? Math.round(parseFloat(orderCostRaw) * 100)
              : null;

          const avgUnitCostRaw = record["average unit cost"];
          const avgUnitCostCents =
            avgUnitCostRaw && avgUnitCostRaw !== ""
              ? Math.round(parseFloat(avgUnitCostRaw) * 100)
              : null;

          const productData = {
            itemNo: rawItemNo,
            name,
            departmentName: record["department name"],
            description: record["item description"],
            size: record["size"],
            price: priceCents,
            stock: quantity,
            orderCost: orderCostCents ?? undefined,
            averageUnitCost: avgUnitCostCents ?? undefined,
            // Prefer UPC as SKU; fall back to item no. only if UPC is empty,
            // so we still have a stable identifier but don't invent random values.
            sku: rawUpc || rawItemNo,
            itemType: record["item type"],
            vendorName: record["vendor name"],
          };

          const parsed = insertProductSchema.parse(productData);
          
          // Check if exists by SKU (UPC)
          const existing = await storage.getProductBySku(parsed.sku);
          if (existing) {
            await storage.updateProduct(existing.id, parsed);
          } else {
            await storage.createProduct(parsed);
          }
          count++;
        } catch (err) {
          console.error(`Failed to import record: ${JSON.stringify(record)}`, err);
          errors.push(`Failed to import item: ${(err as Error).message}`);
        }
      }

      res.json({ message: `Imported ${count} products`, count, errors });
    });

    parser.write(req.file.buffer);
    parser.end();
  });

  return httpServer;
}
