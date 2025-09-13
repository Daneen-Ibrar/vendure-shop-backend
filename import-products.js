#!/usr/bin/env node
import fetch from "node-fetch";

const API_URL = "http://localhost:3000/admin-api";
const ADMIN_USER = "superadmin";
const ADMIN_PASS = "superadmin";

// 🛍️ Final curated product list
const products = [
  {
    name: "Minimalist Tote Bag",
    slug: "minimalist-tote-bag",
    desc: "Structured handbag with clean lines and neutral tones.",
    sku: "BAG-001",
    price: 4999, // £49.99
  },
  {
    name: "Faux Fur Hooded Coat",
    slug: "faux-fur-hooded-coat",
    desc: "Long winter coat with padded lining and a soft fur-trimmed hood.",
    sku: "COAT-001",
    price: 12999, // £129.99
  },
  {
    name: "Flared Denim Jeans",
    slug: "flared-denim-jeans",
    desc: "Retro-style high-waist flare jeans with a clean cut.",
    sku: "JEANS-001",
    price: 3999, // £39.99
  },
  {
    name: "Ribbed Tank Top",
    slug: "ribbed-tank-top",
    desc: "Slim fit ribbed cotton tank, neutral colours.",
    sku: "TOP-001",
    price: 1999, // £19.99
  },
  {
    name: "Classic Polo Shirt",
    slug: "classic-polo-shirt",
    desc: "Timeless polo shirt, slim fit cotton with short sleeves.",
    sku: "POLO-001",
    price: 2999, // £29.99
  },
  {
    name: "Navy V-Neck Jumper",
    slug: "navy-v-neck-jumper",
    desc: "Professional navy jumper with a classic v-neck cut.",
    sku: "JUMPER-001",
    price: 3499, // £34.99
  },
  {
    name: "Off-Shoulder Black Jumper",
    slug: "off-shoulder-black-jumper",
    desc: "Soft knit jumper with an elegant off-shoulder silhouette.",
    sku: "JUMPER-002",
    price: 3999, // £39.99
  },
];

// 🔐 Login to Vendure and get token
async function login() {
  const query = `mutation {
    login(username: "${ADMIN_USER}", password: "${ADMIN_PASS}") {
      ... on CurrentUser { id identifier }
    }
  }`;

  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  const token = res.headers.get("vendure-auth-token");
  if (!token) throw new Error("Failed to get token");
  return token;
}

// ➕ Create product
async function createProduct(token, product) {
  const query = `mutation {
    createProduct(input: {
      enabled: true,
      translations: [
        { languageCode: en, name: "${product.name}", slug: "${product.slug}", description: "${product.desc}" }
      ]
    }) {
      id
      name
    }
  }`;

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token,
    },
    body: JSON.stringify({ query }),
  });

  const data = await res.json();
  if (data.errors) throw new Error(JSON.stringify(data.errors));
  return data.data.createProduct.id;
}

// ➕ Add product variant
async function createVariant(token, productId, product) {
  const query = `mutation {
    createProductVariants(input: [{
      productId: "${productId}",
      sku: "${product.sku}",
      price: ${product.price},
      translations: [{ languageCode: en, name: "${product.name} Default Variant" }]
    }]) {
      id
      name
      price
    }
  }`;

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token,
    },
    body: JSON.stringify({ query }),
  });

  const data = await res.json();
  if (data.errors) throw new Error(JSON.stringify(data.errors));
  return data.data.createProductVariants[0];
}

// 🚀 Run the import
(async () => {
  try {
    console.log("🔑 Logging in...");
    const token = await login();
    console.log("✅ Got token:", token);

    for (const product of products) {
      console.log(`\n📦 Creating product: ${product.name}`);
      const productId = await createProduct(token, product);
      console.log(`   → Product ID: ${productId}`);

      const variant = await createVariant(token, productId, product);
      console.log(`   → Variant: ${variant.name}, Price: ${variant.price}`);
    }

    console.log("\n🎉 Import finished successfully!");
  } catch (err) {
    console.error("❌ Error:", err);
  }
})();
