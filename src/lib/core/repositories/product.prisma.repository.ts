/**
 * Prisma-implementation av IProductRepository.
 * Här är den enda platsen som importerar Prisma-modeller.
 */

import { prisma } from "@/lib/db";
import type { IProductRepository } from "./product.repository";
import type { ProductVariant, ProductWithCategory } from "@/lib/core/types/product";
import type { CreateProductInput, UpdateProductInput } from "@/lib/core/types/product-write";

const categorySelect = { id: true, name: true, slug: true } as const;

const includeProduct = {
  category: { select: categorySelect },
  variants: { orderBy: { color: "asc" as const } },
};

function mapVariant(row: {
  id: string;
  productId: string;
  style: string | null;
  color: string | null;
  size: string | null;
  material: string | null;
  sku: string | null;
  priceCents: number | null;
  imageUrl: string | null;
  inStock: boolean;
}): ProductVariant {
  return {
    id: row.id,
    productId: row.productId,
    style: row.style,
    color: row.color,
    size: row.size,
    material: row.material,
    sku: row.sku,
    priceCents: row.priceCents,
    imageUrl: row.imageUrl,
    inStock: row.inStock,
  };
}

function mapRow(row: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  priceCents: number;
  imageUrl: string | null;
  categoryId: string;
  inStock: boolean;
  stockQuantity: number;
  occasions: string[];
  createdAt: Date;
  updatedAt: Date;
  category: { id: string; name: string; slug: string };
  variants: Parameters<typeof mapVariant>[0][];
}): ProductWithCategory {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    priceCents: row.priceCents,
    imageUrl: row.imageUrl,
    categoryId: row.categoryId,
    inStock: row.inStock,
    stockQuantity: row.stockQuantity,
    occasions: row.occasions ?? [],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    category: { id: row.category.id, name: row.category.name, slug: row.category.slug },
    variants: row.variants.map(mapVariant),
  };
}

export class PrismaProductRepository implements IProductRepository {
  async findAll(): Promise<ProductWithCategory[]> {
    const rows = await prisma.product.findMany({
      include: includeProduct,
      orderBy: { createdAt: "desc" },
    });
    return rows.map(mapRow);
  }

  async findById(id: string): Promise<ProductWithCategory | null> {
    const row = await prisma.product.findUnique({
      where: { id },
      include: includeProduct,
    });
    return row ? mapRow(row) : null;
  }

  async findBySlug(slug: string): Promise<ProductWithCategory | null> {
    const row = await prisma.product.findUnique({
      where: { slug },
      include: includeProduct,
    });
    return row ? mapRow(row) : null;
  }

  async findByCategoryId(categoryId: string): Promise<ProductWithCategory[]> {
    const rows = await prisma.product.findMany({
      where: { categoryId },
      include: includeProduct,
      orderBy: { name: "asc" },
    });
    return rows.map(mapRow);
  }

  async create(input: CreateProductInput): Promise<ProductWithCategory> {
    const row = await prisma.product.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
        priceCents: input.priceCents,
        imageUrl: input.imageUrl ?? null,
        categoryId: input.categoryId,
        inStock: input.inStock ?? true,
        stockQuantity: input.stockQuantity ?? 0,
        occasions: input.occasions ?? [],
        variants: input.variants?.length
          ? {
              create: input.variants.map((v) => ({
                style: v.style ?? null,
                color: v.color ?? null,
                size: v.size ?? null,
                material: v.material ?? null,
                sku: v.sku ?? null,
                priceCents: v.priceCents ?? null,
                imageUrl: v.imageUrl ?? null,
                inStock: v.inStock ?? true,
              })),
            }
          : undefined,
      },
      include: includeProduct,
    });
    return mapRow(row);
  }

  async update(id: string, input: UpdateProductInput): Promise<ProductWithCategory | null> {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return null;
    }

    const row = await prisma.$transaction(async (tx) => {
      if (input.variants !== undefined) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
        if (input.variants.length > 0) {
          await tx.productVariant.createMany({
            data: input.variants.map((v) => ({
              productId: id,
              style: v.style ?? null,
              color: v.color ?? null,
              size: v.size ?? null,
              material: v.material ?? null,
              sku: v.sku ?? null,
              priceCents: v.priceCents ?? null,
              imageUrl: v.imageUrl ?? null,
              inStock: v.inStock ?? true,
            })),
          });
        }
      }

      return tx.product.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.priceCents !== undefined ? { priceCents: input.priceCents } : {}),
          ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
          ...(input.categoryId !== undefined
            ? { category: { connect: { id: input.categoryId } } }
            : {}),
          ...(input.inStock !== undefined ? { inStock: input.inStock } : {}),
          ...(input.stockQuantity !== undefined ? { stockQuantity: input.stockQuantity } : {}),
          ...(input.occasions !== undefined ? { occasions: input.occasions } : {}),
        },
        include: includeProduct,
      });
    });

    return mapRow(row);
  }

  async delete(id: string): Promise<boolean> {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return false;
    }
    await prisma.product.delete({ where: { id } });
    return true;
  }
}
