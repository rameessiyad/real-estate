import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { Client } = require("pg");
// Runs against an already started API and its database. It writes and edits rows
// and uploads tiny images to Cloudinary (removing them), so it only accepts a
// local database. See README, "Tests".
const API = process.env.TEST_API_URL ?? "http://localhost:5099/api";
const DB = process.env.TEST_DATABASE_URL;
if (!DB || !["localhost", "127.0.0.1"].includes(new URL(DB).hostname)) {
  console.error("Set TEST_DATABASE_URL to a local, disposable database.");
  process.exit(1);
}
const db = new Client({ connectionString: DB });
await db.connect();

let pass = 0, fail = 0;
const check = (name, ok, extra = "") => { ok ? pass++ : fail++; if (!ok) console.log("FAIL", name, extra); };

function client() {
  const jar = {};
  const call = async (method, path, body, headers = {}) => {
    const form = body instanceof FormData;
    const res = await fetch(API + path, {
      method,
      headers: { cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; "), ...(body && !form ? { "content-type": "application/json" } : {}), ...headers },
      body: body ? (form ? body : JSON.stringify(body)) : undefined,
    });
    for (const c of res.headers.getSetCookie()) {
      const [k, v] = c.split(";")[0].split("=");
      v ? (jar[k] = v) : delete jar[k];
    }
    const text = await res.text();
    let json = {};
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, ...json, text };
  };
  call.jar = jar;
  return call;
}
const run = Date.now().toString(36);
const anon = client();
async function user(name) {
  const c = client();
  const r = await c("POST", "/auth/signup", { email: `${name}${run}@test.dev`, password: "Password123!", firstName: name, lastName: "T", username: `${name}${run}` });
  check("signup " + name, r.status === 201, r.text);
  check("no tokens in body", !/Token|eyJ/.test(r.text));
  c.id = (await c("GET", "/auth/me")).data.id;
  return c;
}
const noSecrets = (name, r) => check(name + " leaks nothing", !/passwordHash|googleId|tokenHash|statusBeforeSuspension|publicId|@test\.dev/i.test(r.text), r.text.slice(0, 300));

const alice = await user("alice"), bob = await user("bob"), admin = await user("admin");
await db.query(`update users set role='ADMIN' where id=$1`, [admin.id]);

let r = await alice("GET", "/auth/me");
check("me safe", !/passwordHash|googleId/.test(r.text) && r.data.email.includes("alice"));
r = await anon("GET", "/auth/me"); check("guest me NO_SESSION", r.status === 401 && r.error === "NO_SESSION");
r = await anon("POST", "/auth/login", { email: `alice${run}@test.dev`, password: "nope" }); check("bad login", r.status === 401 && r.error === "INVALID_CREDENTIALS");
r = await anon("POST", "/auth/google", {}); check("google validation", r.status === 400);
r = await alice("POST", "/listings", { title: "x" }, { origin: "http://evil.example" }); check("foreign origin blocked", r.status === 403);

const body = { title: "Garden villa with pool", description: "A lovely villa with a very large garden.", propertyType: "VILLA", listingType: "SALE", price: 5000000, bedrooms: 3, bathrooms: 2, area: 1800, city: "Kochi", state: "Kerala", features: ["Pool"] };
r = await alice("POST", "/listings", { ...body, status: "PUBLISHED" }); check("create is draft", r.status === 201 && r.data.status === "DRAFT", r.text);
const id = r.data.id;
check("draft hidden from guest", (await anon("GET", `/listings/${id}`)).status === 404);
check("draft hidden from other user", (await bob("GET", `/listings/${id}`)).status === 404);
check("draft visible to owner", (await alice("GET", `/listings/${id}`)).status === 200);
check("draft visible to admin", (await admin("GET", `/listings/${id}`)).status === 200);
check("publish needs image", (await alice("POST", `/listings/${id}/publish`)).error === "NO_IMAGES");
check("non-owner patch", (await bob("PATCH", `/listings/${id}`, { price: 1 })).status === 403);
check("non-owner delete", (await bob("DELETE", `/listings/${id}`)).status === 403);
r = await alice("PATCH", `/listings/${id}`, { price: 6000000, features: ["Pool", "Lift"] });
check("partial update keeps fields, replaces features", r.data.bedrooms === 3 && r.data.features.length === 2, r.text);

// images (real Cloudinary; removed again below)
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const files = (field, list) => { const f = new FormData(); for (const [buf, type] of list) f.append(field, new Blob([buf], { type }), "a.png"); return f; };
check("fake image rejected", (await alice("POST", `/listings/${id}/images`, files("images", [[Buffer.from("<script>"), "image/png"]]))).status === 400);
check("wrong mime rejected", (await alice("POST", `/listings/${id}/images`, files("images", [[png, "text/html"]]))).status === 400);
check("non-owner upload", (await bob("POST", `/listings/${id}/images`, files("images", [[png, "image/png"]]))).status === 403);
r = await alice("POST", `/listings/${id}/images`, files("images", [[png, "image/png"], [png, "image/png"]]));
const cloud = r.status === 201;
check("upload", cloud, r.text);
let images = cloud ? r.data : [];
if (cloud) noSecrets("upload", r);
r = await bob("POST", "/listings", body); const bobId = r.data.id;
if (cloud) {
  check("reorder cross-listing blocked", (await bob("PATCH", `/listings/${bobId}/images/reorder`, { order: [{ id: images[0].id, order: 9 }] })).status === 400);
  check("reorder", (await alice("PATCH", `/listings/${id}/images/reorder`, { order: [{ id: images[1].id, order: 0 }, { id: images[0].id, order: 1 }] })).status === 200);
  check("delete image via other listing", (await bob("DELETE", `/listings/${bobId}/images/${images[0].id}`)).status === 404);
  check("delete image", (await alice("DELETE", `/listings/${id}/images/${images[0].id}`)).status === 200);
  check("publish", (await alice("POST", `/listings/${id}/publish`)).status === 200);
} else await db.query(`update listings set status='PUBLISHED' where id=$1`, [id]);

r = await anon("GET", `/listings/${id}`); check("public detail", r.status === 200); noSecrets("detail", r);
r = await anon("GET", "/listings?limit=100"); noSecrets("list", r);
check("list has only published", r.data.every((l) => l.status === "PUBLISHED"));
const find = async (q) => (await anon("GET", "/listings?limit=100&" + q)).data?.some((l) => l.id === id);
for (const [q, want] of [["q=GARDEN", true], ["q=zzzz", false], ["city=koc", true], ["city=delhi", false], ["propertyType=VILLA", true], ["propertyType=SHOP", false], ["listingType=SALE", true], ["listingType=RENT", false], ["minPrice=5500000&maxPrice=6500000", true], ["maxPrice=100", false], ["bedrooms=3&bathrooms=2", true], ["bedrooms=4", false], ["sortBy=area&sortOrder=asc", true]])
  check("filter " + q, (await find(q)) === want);
check("bad enum", (await anon("GET", "/listings?propertyType=Apartment")).status === 400);
check("bad price", (await anon("GET", "/listings?minPrice=abc")).status === 400);
check("bad id", (await anon("GET", "/listings/abc")).status === 400);
r = await anon("GET", `/users/alice${run}`); check("public profile", r.status === 200); noSecrets("profile", r);
r = await anon("GET", `/users/alice${run}/listings`); check("user listings", r.data.length === 1); noSecrets("user listings", r);

// social + contact
check("wishlist add", (await bob("POST", `/listings/${id}/wishlist`)).status === 201);
check("wishlist dup", (await bob("POST", `/listings/${id}/wishlist`)).status === 409);
r = await bob("GET", "/users/me/wishlist"); check("wishlist get", r.data.length === 1); noSecrets("wishlist", r);
check("like", (await bob("POST", `/listings/${id}/like`)).status === 201);
r = await anon("GET", `/listings/${id}/likes`); noSecrets("likes", r);
check("follow", (await bob("POST", `/users/${alice.id}/follow`)).status === 201);
r = await anon("GET", `/users/${alice.id}/followers`); check("followers", r.data.length === 1); noSecrets("followers", r);
check("self contact", (await alice("POST", "/contact", { listingId: id, message: "hi" })).status === 400);
check("empty contact", (await bob("POST", "/contact", { listingId: id, message: " " })).status === 400);
r = await bob("POST", "/contact", { listingId: id, message: "Is it available?" }); check("contact", r.status === 201);
const cid = r.data.id;
r = await alice("GET", "/contact/received"); check("received", r.data.length === 1 && !/passwordHash/.test(r.text));
check("admin sees no one else's inbox", (await admin("GET", "/contact/received")).data.length === 0);
check("sender can't set status", (await bob("PATCH", `/contact/${cid}`, { status: "READ" })).status === 404);
check("owner sets status", (await alice("PATCH", `/contact/${cid}`, { status: "READ" })).status === 200);
r = await alice("GET", "/notifications"); check("notifications", r.data.unread >= 3, r.text);
const nid = r.data.items[0].id;
check("other's notification", (await bob("PATCH", `/notifications/${nid}/read`)).status === 404);
await alice("PATCH", `/notifications/${nid}/read`); await alice("POST", "/notifications/read-all");
check("read all", (await alice("GET", "/notifications")).data.unread === 0);

// admin + moderation
check("user blocked from admin", (await bob("GET", "/admin/users")).status === 403);
check("guest blocked from admin", (await anon("GET", "/admin/stats")).status === 401);
r = await admin("GET", "/admin/users"); check("admin users", r.status === 200 && !/passwordHash|googleId/.test(r.text));
r = await admin("GET", "/admin/listings"); check("admin listings", r.status === 200 && !/passwordHash|googleId/.test(r.text));
r = await bob("POST", "/reports", { listingId: id, reason: "SPAM" }); check("report", r.status === 201);
r = await admin("GET", "/reports"); check("admin reports", r.status === 200 && !/passwordHash|googleId/.test(r.text));
check("suspend", (await admin("POST", `/admin/listings/${id}/suspend`, { reason: "test" })).status === 200);
check("suspended hidden", (await anon("GET", `/listings/${id}`)).status === 404 && !(await find("q=garden")));
check("owner can't republish", (await alice("POST", `/listings/${id}/publish`)).error === "LISTING_SUSPENDED");
check("owner can't change status", (await alice("PATCH", `/listings/${id}/status`, { status: "DRAFT" })).status === 403);
check("restore", (await admin("POST", `/admin/listings/${id}/restore`)).data.status === "PUBLISHED");
check("cannot sell a draft", (await bob("PATCH", `/listings/${bobId}/status`, { status: "SOLD" })).status === 409);
check("sold", (await alice("PATCH", `/listings/${id}/status`, { status: "SOLD" })).status === 200);
check("sold opens by link, not in search", (await anon("GET", `/listings/${id}`)).status === 200 && !(await find("q=garden")));
check("cannot suspend self", (await admin("POST", `/admin/users/${admin.id}/suspend`)).status === 403);

// prompt 3 endpoints
r = await alice("GET", "/users/me/dashboard"); check("dashboard counts", r.status === 200 && Object.values(r.data.listings).reduce((a, b) => a + b, 0) >= 1 && typeof r.data.newInquiries === "number", r.text);
check("dashboard needs auth", (await anon("GET", "/users/me/dashboard")).status === 401);
check("dashboard scoped to user", (await bob("GET", "/users/me/dashboard")).data.listings.PUBLISHED === undefined);
r = await alice("GET", "/listings/mine?q=garden"); check("mine search", r.data?.some((l) => l.id === id), r.text);
check("mine search miss", (await alice("GET", "/listings/mine?q=zzzz")).data?.length === 0);
const st = (await alice("GET", `/listings/${id}`)).data.status;
check("mine status filter", (await alice("GET", "/listings/mine?status=" + st)).data?.some((l) => l.id === id) && (await alice("GET", "/listings/mine?status=ARCHIVED")).data?.length === 0);
check("mine bad status", (await alice("GET", "/listings/mine?status=NOPE")).status === 400);
check("area range", (await find("minArea=1700&maxArea=1900")) === (st === "PUBLISHED") && !(await find("minArea=5000")));
r = await alice("PATCH", `/listings/${id}`, { area: null }); check("clear area", r.status === 200 && (await alice("GET", `/listings/${id}`)).data.area === null, r.text);
await bob("POST", `/listings/${id}/wishlist`);
check("wishlist ids", (await bob("GET", "/users/me/wishlist/ids")).data?.includes(id));
r = await admin("GET", "/admin/stats"); check("admin stats", r.data?.draftCount >= 0 && r.data.recentUsers.length > 0 && Array.isArray(r.data.recentActions), r.text);
check("admin stats no secrets", !/passwordHash|googleId|tokenHash/.test(r.text));
r = await admin("GET", `/admin/users/${alice.id}`); check("admin user detail", r.data?.email?.startsWith("alice") && !/passwordHash|googleId|PublicId/.test(r.text), r.text);
check("user detail admin only", (await alice("GET", `/admin/users/${bob.id}`)).status === 403);
check("admin listing search", (await admin("GET", "/admin/listings?q=garden")).data?.some((l) => l.id === id) && (await admin("GET", "/admin/listings?q=zzzz")).data?.length === 0);

// privilege escalation through extra fields
r = await alice("PATCH", "/users/me", { role: "ADMIN", status: "ACTIVE" });
check("profile cannot set role", (await alice("GET", "/auth/me")).data?.role === "USER");
r = await alice("POST", "/listings", { ...body, status: "PUBLISHED", ownerId: bob.id });
check("listing cannot set status or owner", r.data?.status === "DRAFT" && r.data.ownerId === alice.id, r.text);
await alice("DELETE", `/listings/${r.data.id}`);
check("cross-origin write refused", (await alice("POST", "/listings", body, { origin: "https://evil.example" })).status === 403);
check("readiness", (await fetch(API.replace(/\/api$/, "/health/ready"))).status === 200);

// profile
r = await bob("PATCH", "/users/me", { username: `alice${run}`.toUpperCase() }); check("username taken", r.status === 409);
r = await bob("PATCH", "/users/me", { username: `bobby${run}`, lastName: "", phone: "" }); check("username change", r.data?.username === `bobby${run}`, r.text);
r = await bob("POST", "/users/me/avatar", files("profileImage", [[png, "image/png"]])); check("avatar upload", !!r.data?.profileImage?.includes("cloudinary"), r.text);
const first = await db.query(`select "profileImagePublicId" p from profiles where "userId"=$1`, [bob.id]);

// sessions
const oldRefresh = alice.jar.refreshToken;
const other = client(); await other("POST", "/auth/login", { email: `ALICE${run}@test.dev`, password: "Password123!" });
check("case-insensitive login", !!other.jar.accessToken);
const both = await Promise.all([alice("POST", "/auth/refresh"), alice("POST", "/auth/refresh")]);
check("parallel refresh", both.every((x) => x.status === 200), both.map((x) => x.text).join());
check("still signed in", (await alice("GET", "/auth/me")).status === 200);
const current = alice.jar.refreshToken;
await db.query(`update auth_sessions set "rotatedAt" = (now() at time zone 'utc') - interval '1 hour' where "userId"=$1`, [alice.id]);
const thief = client(); thief.jar.refreshToken = oldRefresh;
check("replayed token rejected", (await thief("POST", "/auth/refresh")).status === 401);
check("replay ends that session", (await alice("GET", "/auth/me")).status === 401 && current !== oldRefresh);
r = await other("POST", "/auth/change-password", { currentPassword: "bad", newPassword: "Password456!" }); check("wrong current password is 400", r.status === 400);
check("change password", (await other("POST", "/auth/change-password", { currentPassword: "Password123!", newPassword: "Password456!" })).status === 200);
const stolen = { ...other.jar };
await other("POST", "/auth/logout");
const replay = client(); Object.assign(replay.jar, stolen);
check("logout revokes access", (await replay("GET", "/auth/me")).status === 401);
check("logout revokes refresh", (await replay("POST", "/auth/refresh")).status === 401);
await admin("POST", `/admin/users/${bob.id}/suspend`, {});
check("suspended user signed out", (await bob("GET", "/auth/me")).status === 401);

// cleanup of real Cloudinary assets
check("delete listing", (await admin("DELETE", `/admin/listings/${id}`)).status === 200);
check("report kept", (await db.query(`select 1 from reports where "reporterId"=$1`, [bob.id])).rowCount === 1);
require("dotenv").config();
const { v2 } = require("cloudinary");
v2.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
if (first.rows[0]?.p) await v2.uploader.destroy(first.rows[0].p);

console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exitCode = 1;
await db.end();
