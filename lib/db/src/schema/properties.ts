import { pgTable, text, serial, timestamp, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  titleEn: text("title_en").notNull(),
  titleKn: text("title_kn").notNull(),
  titleFr: text("title_fr").notNull(),
  descriptionEn: text("description_en"),
  descriptionKn: text("description_kn"),
  descriptionFr: text("description_fr"),
  priceRwf: integer("price_rwf").notNull(),
  district: text("district").notNull(),
  sector: text("sector").notNull(),
  category: text("category").notNull(),
  rooms: integer("rooms").notNull().default(1),
  isFurnished: boolean("is_furnished").notNull().default(false),
  latitude: real("latitude"),
  longitude: real("longitude"),
  whatsappNumber: text("whatsapp_number").notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
