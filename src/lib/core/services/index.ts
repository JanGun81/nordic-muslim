/**
 * Factory för tjänster – kopplar repository-implementation till tjänsten.
 * Här byter du implementation (t.ex. Prisma → Supabase) på ett ställe.
 */

import { PrismaProductRepository } from "@/lib/core/repositories/product.prisma.repository";
import { PrismaCategoryRepository } from "@/lib/core/repositories/category.prisma.repository";
import { PrismaOccasionRepository } from "@/lib/core/repositories/occasion.prisma.repository";
import { PrismaOrderRepository } from "@/lib/core/repositories/order.prisma.repository";
import { PrismaUserRepository } from "@/lib/core/repositories/user.prisma.repository";
import { PrismaNewsRepository } from "@/lib/core/repositories/news.prisma.repository";
import { ProductService } from "./product.service";
import { CategoryService } from "./category.service";
import { OccasionService } from "./occasion.service";
import { OrderService } from "./order.service";
import { AdminAuthService } from "./admin-auth.service";
import { NewsService } from "./news.service";
import { CheckoutService, LivePaymentGateway } from "./checkout.service";
import { createMailer } from "@/lib/core/mail/smtp-mailer";

const productRepository = new PrismaProductRepository();
const categoryRepository = new PrismaCategoryRepository();
const occasionRepository = new PrismaOccasionRepository();
const orderRepository = new PrismaOrderRepository();
const userRepository = new PrismaUserRepository();
const newsRepository = new PrismaNewsRepository();

export const productService = new ProductService(productRepository);
export const categoryService = new CategoryService(categoryRepository);
export const occasionService = new OccasionService(occasionRepository);
export const orderService = new OrderService(productRepository, orderRepository);
export const adminAuthService = new AdminAuthService(userRepository);
export const newsService = new NewsService(newsRepository);
export const checkoutService = new CheckoutService(
  orderService,
  orderRepository,
  new LivePaymentGateway(),
  createMailer(),
);
