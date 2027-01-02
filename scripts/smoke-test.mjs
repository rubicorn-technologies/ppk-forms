#!/usr/bin/env node
/**
 * End-to-end smoke test for Palle Pandhem Kodi.
 *
 * Usage:
 *   1. Start the app:  npm run dev   (or npm run build && npm start)
 *   2. Run:            npm run smoke
 *
 * Env:
 *   SMOKE_BASE_URL        default http://localhost:3000
 *   SMOKE_SESSION_SECRET  defaults to SESSION_SECRET from .env.local
 *
 * Admin sign-in is Google OAuth only, so the smoke test mints a local session
 * cookie with the same HMAC scheme the app uses (it reads SESSION_SECRET from
 * .env.local). It never bypasses the server-side verification.
 */

import { createHmac, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const BASE = (process.env.SMOKE_BASE_URL || "http://localhost:3000").replace(/\/$/, "");

function readEnvLocal() {
  try {
    const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    const env = {};
    for (const line of raw.split(/\r?\n/)) {
      if (!line || line.startsWith("#") || !line.includes("=")) continue;
      const index = line.indexOf("=");
      env[line.slice(0, index).trim()] = line.slice(index + 1).trim();
    }
    return env;
  } catch {
    return {};
  }
}

function createLocalSessionCookie() {
  const env = readEnvLocal();
  const secret = process.env.SMOKE_SESSION_SECRET || env.SESSION_SECRET || "";
  if (!secret) {
    throw new Error("SESSION_SECRET not found. Set SMOKE_SESSION_SECRET or run from the project root with .env.local.");
  }
  const now = Math.floor(Date.now() / 1000);
  const allowed = (process.env.SMOKE_ADMIN_EMAIL || (env.ADMIN_EMAILS || "").split(",")[0] || "smoke-test@local").trim();
  const payload = { sub: "super-admin", iat: now, exp: now + 3600, jti: randomUUID(), email: allowed };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = createHmac("sha256", secret).update(body).digest("base64url");
  return "pnk_session=" + body + "." + signature;
}

let passed = 0;
let failed = 0;
const failures = [];

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    console.log("  PASS  " + name);
  } else {
    failed += 1;
    failures.push(name + (detail ? " — " + detail : ""));
    console.log("  FAIL  " + name + (detail ? " — " + detail : ""));
  }
}

async function request(path, { method = "GET", body, cookie, headers = {}, redirect = "manual" } = {}) {
  const init = {
    method,
    redirect,
    headers: {
      Origin: BASE,
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body !== undefined && !(body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
  };
  if (body !== undefined) init.body = body instanceof FormData ? body : JSON.stringify(body);
  const response = await fetch(BASE + path, init);
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // not JSON (HTML page)
  }
  return { status: response.status, headers: response.headers, text, json };
}

const newBird = {
  name: { te: "స్మోక్ టెస్ట్ కోడి", en: "Smoke Test Bird" },
  description: { te: "పరీక్ష కోసం సృష్టించిన రికార్డు.", en: "Record created by the smoke test." },
  collectionId: "bhimavaram",
  category: "male",
  age: { value: 12, unit: "months" },
  weightKg: 3.2,
  price: 5000,
  currency: "INR",
  gender: "male",
  quantity: 1,
  images: [],
  availability: "available",
  published: false,
  featured: false,
};

async function main() {
  console.log("Smoke testing " + BASE + "\n");

  // 1. Health
  console.log("Health & public catalogue");
  const health = await request("/api/health");
  check("GET /api/health returns ok", health.status === 200 && health.json?.ok === true, "status " + health.status);
  check("storage driver is reported", typeof health.json?.storage === "string", String(health.json?.storage));

  const birds = await request("/api/catalogue/birds");
  check("GET /api/catalogue/birds returns published birds", birds.status === 200 && Array.isArray(birds.json?.items) && birds.json.items.length > 0);
  const draftLeak = (birds.json?.items ?? []).some((item) => item.published === false);
  check("public catalogue never exposes drafts", !draftLeak);

  const home = await request("/te");
  check("GET /te renders the Telugu home page", home.status === 200 && home.text.includes("Palle Pandhem Kodi"), "status " + home.status);
  const homeEn = await request("/en");
  check("GET /en renders the English home page", homeEn.status === 200 && homeEn.text.includes("Palle Pandhem Kodi"), "status " + homeEn.status);
  const root = await request("/");
  check("GET / redirects to the default locale", [307, 308, 302, 303].includes(root.status) && (root.headers.get("location") || "").endsWith("/te"), "status " + root.status + " → " + root.headers.get("location"));

  // 2. Auth guard
  console.log("\nAuth guard");
  const guard = await request("/api/admin/birds");
  check("admin API rejects anonymous requests with 401", guard.status === 401, "status " + guard.status);
  const guardWrite = await request("/api/admin/birds", { method: "POST", body: newBird });
  check("admin write API rejects anonymous requests with 401", guardWrite.status === 401, "status " + guardWrite.status);
  const adminPage = await request("/admin");
  check("GET /admin redirects anonymous visitors to /admin/login", [307, 308, 302, 303].includes(adminPage.status) && (adminPage.headers.get("location") || "").includes("/admin/login"), "status " + adminPage.status + " → " + adminPage.headers.get("location"));
  const loginPage = await request("/admin/login");
  check("GET /admin/login renders the sign-in form", loginPage.status === 200 && loginPage.text.includes("Admin sign in"), "status " + loginPage.status);

  const googleStart = await request("/api/auth/google");
  const googleLocation = googleStart.headers.get("location") || "";
  check(
    "GET /api/auth/google redirects to Google (or reports missing config)",
    [302, 303, 307, 308].includes(googleStart.status) &&
      (googleLocation.includes("accounts.google.com") || googleLocation.includes("/admin/login?error=config")),
    "status " + googleStart.status + " → " + googleLocation.slice(0, 90),
  );
  const passwordLogin = await request("/api/auth/login", { method: "POST", body: { password: "anything" } });
  check("password login endpoint is removed", passwordLogin.status === 404 || passwordLogin.status === 405, "status " + passwordLogin.status);

  const cookie = createLocalSessionCookie();
  const session = await request("/api/auth/session", { cookie });
  check("session endpoint reports authenticated", session.status === 200 && session.json?.authenticated === true);

  // 3. Admin reads
  console.log("\nAdmin reads");
  const overview = await request("/api/admin/overview", { cookie });
  check("GET /api/admin/overview returns counts", overview.status === 200 && typeof overview.json?.overview?.counts?.totalProducts === "number");
  const settings = await request("/api/admin/settings", { cookie });
  check("GET /api/admin/settings returns settings", settings.status === 200 && typeof settings.json?.settings?.whatsappNumber === "string");
  const media = await request("/api/admin/media", { cookie });
  check("GET /api/admin/media lists images", media.status === 200 && Array.isArray(media.json?.items) && media.json.items.length > 0);
  const adminPageAuthed = await request("/admin", { cookie });
  check("GET /admin renders the dashboard when signed in", adminPageAuthed.status === 200 && adminPageAuthed.text.includes("Overview"), "status " + adminPageAuthed.status);

  // 4. CRUD roundtrip
  console.log("\nCRUD roundtrip (bird)");
  const created = await request("/api/admin/birds", { method: "POST", body: newBird, cookie });
  const id = created.json?.item?.id;
  check("POST /api/admin/birds creates a draft", created.status === 201 && typeof id === "string" && created.json?.item?.published === false, "status " + created.status + " " + (created.json?.error || ""));
  if (!id) throw new Error("Bird creation failed; aborting CRUD checks.");

  const hidden = await request("/api/catalogue/birds/" + id);
  check("draft bird is hidden from the public catalogue", hidden.status === 404, "status " + hidden.status);

  const invalid = await request("/api/admin/birds/" + id, { method: "PATCH", body: { price: -50 }, cookie });
  check("invalid update is rejected with 422", invalid.status === 422, "status " + invalid.status);

  const published = await request("/api/admin/birds/" + id, { method: "PATCH", body: { published: true }, cookie });
  check("PATCH published=true publishes the bird", published.status === 200 && published.json?.item?.published === true, "status " + published.status);

  const visible = await request("/api/catalogue/birds/" + id);
  check("published bird appears in the public catalogue", visible.status === 200 && visible.json?.item?.id === id, "status " + visible.status);

  const updated = await request("/api/admin/birds/" + id, { method: "PUT", body: { ...newBird, price: 5250, published: true }, cookie });
  check("PUT updates the bird price", updated.status === 200 && updated.json?.item?.price === 5250, "status " + updated.status);

  const duplicate = await request("/api/admin/birds/" + id + "/duplicate", { method: "POST", cookie });
  const copyId = duplicate.json?.item?.id;
  check("POST duplicate creates an unpublished copy", duplicate.status === 201 && typeof copyId === "string" && copyId !== id && duplicate.json?.item?.published === false, "status " + duplicate.status);

  if (copyId) {
    const removedCopy = await request("/api/admin/birds/" + copyId, { method: "DELETE", cookie });
    check("DELETE removes the duplicated bird", removedCopy.status === 200 && removedCopy.json?.ok === true, "status " + removedCopy.status);
  }
  const removed = await request("/api/admin/birds/" + id, { method: "DELETE", cookie });
  check("DELETE removes the test bird", removed.status === 200 && removed.json?.ok === true, "status " + removed.status);
  const gone = await request("/api/catalogue/birds/" + id);
  check("deleted bird is gone from the public catalogue", gone.status === 404, "status " + gone.status);

  // 4b. Collection & category roundtrip
  console.log("\nCollection & category roundtrip");
  const newCollection = {
    id: "smoke-test",
    name: { te: "స్మోక్ టెస్ట్", en: "Smoke Test Collection" },
    region: { te: "ప్రాంతం", en: "Region" },
    description: { te: "", en: "" },
    image: "",
    order: 9,
    published: false,
  };
  const collectionCreated = await request("/api/admin/collections", { method: "POST", body: newCollection, cookie });
  check(
    "POST /api/admin/collections creates a collection",
    collectionCreated.status === 201 && collectionCreated.json?.item?.id === "smoke-test",
    "status " + collectionCreated.status + " " + (collectionCreated.json?.error || ""),
  );
  const collectionUpdated = await request("/api/admin/collections/smoke-test", {
    method: "PUT",
    body: { ...newCollection, order: 10, published: true },
    cookie,
  });
  check(
    "PUT updates the collection",
    collectionUpdated.status === 200 && collectionUpdated.json?.item?.order === 10 && collectionUpdated.json?.item?.published === true,
    "status " + collectionUpdated.status,
  );
  const collectionDeleted = await request("/api/admin/collections/smoke-test", { method: "DELETE", cookie });
  check("DELETE removes the collection", collectionDeleted.status === 200 && collectionDeleted.json?.ok === true, "status " + collectionDeleted.status);

  const newCategory = {
    id: "smoke-cat",
    slug: "smoke-cat",
    name: { te: "స్మోక్ వర్గం", en: "Smoke Category" },
    description: { te: "", en: "" },
    order: 9,
    published: false,
  };
  const categoryCreated = await request("/api/admin/categories", { method: "POST", body: newCategory, cookie });
  check(
    "POST /api/admin/categories creates a category",
    categoryCreated.status === 201 && categoryCreated.json?.item?.id === "smoke-cat",
    "status " + categoryCreated.status + " " + (categoryCreated.json?.error || ""),
  );
  const categoryDeleted = await request("/api/admin/categories/smoke-cat", { method: "DELETE", cookie });
  check("DELETE removes the category", categoryDeleted.status === 200 && categoryDeleted.json?.ok === true, "status " + categoryDeleted.status);

  // 4c. Sales roundtrip
  console.log("\nSales roundtrip");
  const salePayload = {
    date: "2027-01-01",
    customerName: "Smoke Test Customer",
    customerPhone: "9876543210",
    itemType: "bird",
    itemId: "BRD-001",
    itemName: "Smoke Test Bird",
    quantity: 1,
    unit: "bird",
    unitPrice: 5000,
    total: 5000,
    amountPaid: 0,
    paymentStatus: "pending",
    paymentMethod: "upi",
    notes: "Smoke test sale",
  };
  const saleCreated = await request("/api/admin/sales", { method: "POST", body: salePayload, cookie });
  const saleId = saleCreated.json?.item?.id;
  check(
    "POST /api/admin/sales records a pending sale",
    saleCreated.status === 201 && typeof saleId === "string" && saleCreated.json?.item?.amountPaid === 0 && saleCreated.json?.item?.paymentStatus === "pending",
    "status " + saleCreated.status + " " + (saleCreated.json?.error || ""),
  );
  if (saleId) {
    const salePaid = await request("/api/admin/sales/" + saleId, { method: "PATCH", body: { paymentStatus: "paid" }, cookie });
    check(
      "PATCH paymentStatus=paid marks the sale as fully paid",
      salePaid.status === 200 && salePaid.json?.item?.amountPaid === 5000 && salePaid.json?.item?.paymentStatus === "paid",
      "status " + salePaid.status,
    );
    const saleUpdated = await request("/api/admin/sales/" + saleId, {
      method: "PUT",
      body: { ...salePayload, total: 4500, paymentStatus: "partial", amountPaid: 2000 },
      cookie,
    });
    check(
      "PUT updates sale total and partial payment",
      saleUpdated.status === 200 && saleUpdated.json?.item?.total === 4500 && saleUpdated.json?.item?.amountPaid === 2000,
      "status " + saleUpdated.status,
    );
    const saleInvalid = await request("/api/admin/sales/" + saleId, {
      method: "PATCH",
      body: { paymentStatus: "partial", amountPaid: 9999 },
      cookie,
    });
    check("invalid partial payment is rejected with 422", saleInvalid.status === 422, "status " + saleInvalid.status);
    const saleDeleted = await request("/api/admin/sales/" + saleId, { method: "DELETE", cookie });
    check("DELETE removes the test sale", saleDeleted.status === 200 && saleDeleted.json?.ok === true, "status " + saleDeleted.status);
  }
  const overviewWithSales = await request("/api/admin/overview", { cookie });
  const salesSummary = overviewWithSales.json?.overview?.sales;
  check(
    "overview includes the sales summary and 6-month series",
    overviewWithSales.status === 200 &&
      typeof salesSummary?.allTimeRevenue === "number" &&
      Array.isArray(salesSummary?.monthly) &&
      salesSummary.monthly.length === 6 &&
      Array.isArray(salesSummary?.topItems),
    "status " + overviewWithSales.status,
  );

  // 4d. Settings save
  console.log("\nSettings");
  const settingsSave = await request("/api/admin/settings", { method: "PUT", body: settings.json.settings, cookie });
  check(
    "PUT /api/admin/settings saves settings",
    settingsSave.status === 200 && settingsSave.json?.settings?.whatsappNumber === settings.json.settings.whatsappNumber,
    "status " + settingsSave.status + " " + (settingsSave.json?.error || ""),
  );

  // 4e. Media upload & delete
  console.log("\nMedia upload");
  const logoBytes = readFileSync(resolve(process.cwd(), "public/logo-mark.png"));
  const uploadForm = new FormData();
  uploadForm.append("file", new Blob([logoBytes], { type: "image/png" }), "smoke-test.png");
  uploadForm.append("folder", "smoke-test");
  const uploaded = await request("/api/admin/media", { method: "POST", body: uploadForm, cookie });
  const uploadedPath = uploaded.json?.item?.path;
  check(
    "POST /api/admin/media uploads and converts an image",
    uploaded.status === 201 && typeof uploadedPath === "string" && uploadedPath.startsWith("/uploads/smoke-test/"),
    "status " + uploaded.status + " " + (uploaded.json?.error || ""),
  );
  if (uploadedPath) {
    const removedImage = await request("/api/admin/media?path=" + encodeURIComponent(uploadedPath), { method: "DELETE", cookie });
    check("DELETE /api/admin/media removes the uploaded image", removedImage.status === 200 && removedImage.json?.ok === true, "status " + removedImage.status);
  }

  // 4f. Admin pages render
  console.log("\nAdmin pages");
  for (const path of [
    "/admin/sales",
    "/admin/birds",
    "/admin/breeders",
    "/admin/eggs",
    "/admin/chicks",
    "/admin/kg-sale",
    "/admin/collections",
    "/admin/categories",
    "/admin/media",
    "/admin/settings",
    "/admin/activity",
    "/admin/backups",
  ]) {
    const page = await request(path, { cookie });
    check("GET " + path + " renders", page.status === 200, "status " + page.status);
  }

  // 5. Backups
  console.log("\nBackups");
  const backup = await request("/api/admin/backups", { method: "POST", body: { label: "Smoke test backup" }, cookie });
  check("POST /api/admin/backups creates a snapshot", backup.status === 201 && typeof backup.json?.backup?.id === "string", "status " + backup.status);
  const backups = await request("/api/admin/backups", { cookie });
  check("GET /api/admin/backups lists the snapshot", backups.status === 200 && (backups.json?.items ?? []).some((item) => item.id === backup.json?.backup?.id));

  // 6. Logout
  console.log("\nLogout");
  const logout = await request("/api/auth/logout", { method: "POST", cookie });
  const cleared = (logout.headers.getSetCookie?.() ?? []).some((raw) => raw.startsWith("pnk_session=;") || raw.includes("Max-Age=0"));
  check("POST /api/auth/logout clears the session cookie", logout.status === 200 && cleared, "status " + logout.status);

  console.log("\n" + passed + " passed, " + failed + " failed");
  if (failed > 0) {
    console.log("\nFailures:");
    for (const failure of failures) console.log("  - " + failure);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("\nSmoke test aborted: " + (error instanceof Error ? error.message : String(error)));
  process.exit(1);
});
