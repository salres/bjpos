import { storage } from "./storage";

async function seed() {
  try {
    const existing = await storage.getProducts();
    if (existing.length === 0) {
      console.log("Seeding products...");
      await storage.createProduct({
        name: "Espresso",
        description: "Rich and bold single shot",
        price: 250, // $2.50
        sku: "COF-001",
        stock: 100
      });
      await storage.createProduct({
        name: "Cappuccino",
        description: "Espresso with steamed milk and foam",
        price: 350, // $3.50
        sku: "COF-002",
        stock: 50
      });
      await storage.createProduct({
        name: "Latte",
        description: "Espresso with steamed milk",
        price: 400, // $4.00
        sku: "COF-003",
        stock: 75
      });
      await storage.createProduct({
        name: "Croissant",
        description: "Buttery pastry",
        price: 300, // $3.00
        sku: "FOD-001",
        stock: 40
      });
      console.log("Seeding complete.");
    } else {
      console.log("Products already exist, skipping seed.");
    }
  } catch (error) {
    console.error("Seeding failed:", error);
  }
}

seed().catch(console.error).finally(() => process.exit(0));
