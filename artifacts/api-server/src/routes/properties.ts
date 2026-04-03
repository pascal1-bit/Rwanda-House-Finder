import { Router, type IRouter } from "express";
import { eq, and, gte, lte, desc, count, avg, countDistinct } from "drizzle-orm";
import { db, propertiesTable } from "@workspace/db";
import {
  ListPropertiesQueryParams,
  ListPropertiesResponse,
  CreatePropertyBody,
  GetFeaturedPropertiesResponse,
  GetPropertyParams,
  GetPropertyResponse,
  DeletePropertyParams,
  GetStatsOverviewResponse,
  GetStatsByDistrictResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/properties", async (req, res): Promise<void> => {
  const parsed = ListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { district, sector, category, minPrice, maxPrice, isFurnished } = parsed.data;

  const conditions = [];
  if (district) conditions.push(eq(propertiesTable.district, district));
  if (sector) conditions.push(eq(propertiesTable.sector, sector));
  if (category) conditions.push(eq(propertiesTable.category, category));
  if (minPrice != null) conditions.push(gte(propertiesTable.priceRwf, minPrice));
  if (maxPrice != null) conditions.push(lte(propertiesTable.priceRwf, maxPrice));
  if (isFurnished != null) conditions.push(eq(propertiesTable.isFurnished, isFurnished));

  const properties = await db
    .select()
    .from(propertiesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(propertiesTable.createdAt));

  res.json(ListPropertiesResponse.parse(properties));
});

router.post("/properties", async (req, res): Promise<void> => {
  const parsed = CreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [property] = await db
    .insert(propertiesTable)
    .values({
      titleEn: parsed.data.titleEn,
      titleKn: parsed.data.titleKn,
      titleFr: parsed.data.titleFr,
      descriptionEn: parsed.data.descriptionEn ?? null,
      descriptionKn: parsed.data.descriptionKn ?? null,
      descriptionFr: parsed.data.descriptionFr ?? null,
      priceRwf: parsed.data.priceRwf,
      district: parsed.data.district,
      sector: parsed.data.sector,
      category: parsed.data.category,
      rooms: parsed.data.rooms,
      isFurnished: parsed.data.isFurnished,
      latitude: parsed.data.latitude ?? null,
      longitude: parsed.data.longitude ?? null,
      whatsappNumber: parsed.data.whatsappNumber,
      imageUrl: parsed.data.imageUrl ?? null,
    })
    .returning();

  res.status(201).json(GetPropertyResponse.parse(property));
});

router.get("/properties/featured", async (_req, res): Promise<void> => {
  const properties = await db
    .select()
    .from(propertiesTable)
    .orderBy(desc(propertiesTable.createdAt))
    .limit(6);

  res.json(GetFeaturedPropertiesResponse.parse(properties));
});

router.get("/properties/:id", async (req, res): Promise<void> => {
  const params = GetPropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [property] = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.id, params.data.id));

  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(GetPropertyResponse.parse(property));
});

router.delete("/properties/:id", async (req, res): Promise<void> => {
  const params = DeletePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(propertiesTable)
    .where(eq(propertiesTable.id, params.data.id))
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/stats/overview", async (_req, res): Promise<void> => {
  const [stats] = await db
    .select({
      totalListings: count(),
      avgPriceRwf: avg(propertiesTable.priceRwf),
      totalDistricts: countDistinct(propertiesTable.district),
    })
    .from(propertiesTable);

  const furnished = await db
    .select({ cnt: count() })
    .from(propertiesTable)
    .where(eq(propertiesTable.isFurnished, true));

  const unfurnished = await db
    .select({ cnt: count() })
    .from(propertiesTable)
    .where(eq(propertiesTable.isFurnished, false));

  const result = {
    totalListings: Number(stats.totalListings),
    avgPriceRwf: Math.round(Number(stats.avgPriceRwf ?? 0)),
    totalDistricts: Number(stats.totalDistricts),
    furnishedCount: Number(furnished[0]?.cnt ?? 0),
    unfurnishedCount: Number(unfurnished[0]?.cnt ?? 0),
  };

  res.json(GetStatsOverviewResponse.parse(result));
});

router.get("/stats/by-district", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      district: propertiesTable.district,
      count: count(),
      avgPriceRwf: avg(propertiesTable.priceRwf),
    })
    .from(propertiesTable)
    .groupBy(propertiesTable.district)
    .orderBy(desc(count()));

  const result = rows.map((r) => ({
    district: r.district,
    count: Number(r.count),
    avgPriceRwf: Math.round(Number(r.avgPriceRwf ?? 0)),
  }));

  res.json(GetStatsByDistrictResponse.parse(result));
});

export default router;
