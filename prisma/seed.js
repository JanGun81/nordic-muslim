/**
 * Seed – kategorier, abaya-produkter, färgvarianter och admin-användare.
 * Kör: npx prisma db seed (eller node prisma/seed.js efter db push)
 */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

const categories = [
  { name: "Dirac", slug: "dirac", description: "Somaliska dirac – vardag och fest" },
  { name: "Baatis", slug: "baatis", description: "Baatis och traditionella plagg" },
  { name: "Klänningar", slug: "klanningar", description: "Abayas och klänningar" },
];

const occasions = [
  { name: "Vardag", slug: "vardag", sortOrder: 0, imageUrl: "/images/occasion-vardag.png" },
  { name: "Festligt", slug: "festligt", sortOrder: 1, imageUrl: "/images/occasion-festligt.png" },
  { name: "Natt", slug: "natt", sortOrder: 2, imageUrl: "/images/occasion-natt.png" },
  { name: "Bön", slug: "bon", sortOrder: 3, imageUrl: "/images/occasion-bon.png" },
];

const products = [
  {
    name: "Typ 1: Abaya malaysian",
    slug: "abaya-malaysian",
    description: "Abaya Malaysia med över- och underdel.",
    priceCents: 60000,
    categorySlug: "klanningar",
    imageUrl: "/images/abaya_brun.jpg",
    occasions: ["vardag"],
    variants: [
      { color: "Brun", size: "54-58", imageUrl: "/images/abaya_brun.jpg" },
      { color: "Grön", size: "54-58", imageUrl: "/images/abaya_green.jpg" },
      { color: "Lila", size: "54-58", imageUrl: "/images/abaya_purple.jpg" },
    ],
  },
  {
    name: "Typ 2: Abaya lövdekor",
    slug: "abaya-lovdekor",
    description: "Abaya öppen, lövdekoration.",
    priceCents: 60000,
    categorySlug: "klanningar",
    imageUrl: "/images/abaya_beige_dekor.jpg",
    occasions: ["festligt"],
    variants: [
      { color: "Beige", size: "54-58", imageUrl: "/images/abaya_beige_dekor.jpg" },
      { color: "Rosa", size: "54-58", imageUrl: "/images/abaya_pink_dekor.jpg" },
    ],
  },
  {
    name: "Typ 3: Abaya blomsterdekor",
    slug: "abaya-blomsterdekor",
    description: "Abaya blomsterdekor.",
    priceCents: 60000,
    categorySlug: "klanningar",
    imageUrl: "/images/abaya_green_blomst_dekor.jpg",
    occasions: ["festligt", "natt"],
    variants: [
      { color: "Grön", size: "54-58", imageUrl: "/images/abaya_green_blomst_dekor.jpg" },
      { color: "Mörkblå", size: "54-58", imageUrl: "/images/abaya_dark_blue_blomst_dekor.jpg" },
    ],
  },
];

async function main() {
  const created = {};
  for (const c of categories) {
    created[c.slug] = await prisma.category.upsert({
      where: { slug: c.slug },
      create: c,
      update: { name: c.name, description: c.description },
    });
  }
  for (const o of occasions) {
    await prisma.occasion.upsert({
      where: { slug: o.slug },
      create: o,
      update: { name: o.name, sortOrder: o.sortOrder, imageUrl: o.imageUrl },
    });
  }
  for (const p of products) {
    const cat = created[p.categorySlug];
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        priceCents: p.priceCents,
        imageUrl: p.imageUrl,
        categoryId: cat.id,
        occasions: p.occasions,
      },
      update: {
        name: p.name,
        description: p.description,
        priceCents: p.priceCents,
        imageUrl: p.imageUrl,
        categoryId: cat.id,
        occasions: p.occasions,
      },
    });
    await prisma.productVariant.deleteMany({ where: { productId: product.id } });
    for (const v of p.variants) {
      await prisma.productVariant.create({
        data: {
          productId: product.id,
          color: v.color,
          size: v.size,
          imageUrl: v.imageUrl,
        },
      });
    }
  }
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@nordicmuslim.local").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      name: "Admin",
      role: "ADMIN",
      passwordHash,
    },
    update: {
      role: "ADMIN",
      passwordHash,
      name: "Admin",
    },
  });

  const news = [
    {
      slug: "valkommen",
      title: "Välkommen till Nordic Muslim",
      body: "Butiken är öppen för beställning. Bläddra i sortimentet eller gå steg för steg via beställningsguiden.",
    },
    {
      slug: "nya-plagg",
      title: "Fler plagg är på väg",
      body: "Vi fyller på med baati, dirac, macwiis, khamis och klänningar. Håll utkik här på startsidan.",
    },
  ];
  for (const post of news) {
    await prisma.newsPost.upsert({
      where: { slug: post.slug },
      create: { ...post, published: true },
      update: { title: post.title, body: post.body, published: true },
    });
  }

  console.log(
    `Seed klar: kategorier, tillfällen, 3 abayas, färgvarianter, nyheter och admin (${adminEmail}).`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
