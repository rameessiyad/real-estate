import "dotenv/config";
import { prisma } from "../src/config/database";
import { PropertyType, ListingType, ListingStatus } from "../src/types/prisma";

interface SeedListing {
  title: string;
  description: string;
  propertyType: PropertyType;
  listingType: ListingType;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  address: string;
  city: string;
  state: string;
  country: string;
  features: string[];
  images: string[];
}

const listings: SeedListing[] = [
  {
    title: "Modern 3BHK Villa in Kakkanad",
    description:
      "A beautifully designed 3-bedroom villa in the heart of Kakkanad, close to Infopark and major schools. Features a spacious living area, modular kitchen, and a private garden — perfect for families looking for a peaceful yet well-connected neighborhood.",
    propertyType: PropertyType.VILLA,
    listingType: ListingType.SALE,
    price: 8500000,
    bedrooms: 3,
    bathrooms: 3,
    area: 2100,
    address: "Kakkanad, near Infopark Expressway",
    city: "Kochi",
    state: "Kerala",
    country: "India",
    features: [
      "Private Garden",
      "Modular Kitchen",
      "Covered Parking",
      "24/7 Security",
      "Power Backup",
    ],
    images: [
      "https://media.istockphoto.com/id/1224866821/photo/three-small-houses.webp?a=1&b=1&s=612x612&w=0&k=20&c=HeGQF3nE_4i0NIw5fNdavXzmuCo16Nxbf82qD2bpIjM=",
      "https://media.istockphoto.com/id/1151742993/photo/scenes-of-city-where-high-rise-buildings-exists-and-some-trees-like-palm-tree-are-there.webp?a=1&b=1&s=612x612&w=0&k=20&c=q3EK7SrLkqqHAmHcTxfFqlTsMzwCe672ogSaE2lll30=",
      "https://media.istockphoto.com/id/1196150329/photo/paradise.webp?a=1&b=1&s=612x612&w=0&k=20&c=kxLywC3_ObNKSSiWcXPtL7_yQBoiaeVSfHW6PpSm608=",
    ],
  },
  {
    title: "Sea-view Apartment in Kozhikode",
    description:
      "Wake up to ocean views every morning in this well-maintained 2BHK apartment along the Kozhikode coastline. Walking distance to the beach, with easy access to the city center and railway station.",
    propertyType: PropertyType.APARTMENT,
    listingType: ListingType.SALE,
    price: 5200000,
    bedrooms: 2,
    bathrooms: 2,
    area: 1350,
    address: "Beach Road, near Kozhikode Beach",
    city: "Kozhikode",
    state: "Kerala",
    country: "India",
    features: ["Sea View", "Lift Access", "Gym", "Children's Play Area"],
    images: [
      "https://media.istockphoto.com/id/1196150329/photo/paradise.webp?a=1&b=1&s=612x612&w=0&k=20&c=kxLywC3_ObNKSSiWcXPtL7_yQBoiaeVSfHW6PpSm608=",
      "https://plus.unsplash.com/premium_photo-1705756177169-22ac6a8af7ec?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTN8fHNlYSUyMHZpZXclMjBhcGFydG1lbnR8ZW58MHx8MHx8fDA%3D",
    ],
  },
  {
    title: "Independent House in Thrissur Town",
    description:
      "Spacious 4-bedroom independent house on a quiet residential street in Thrissur, just 10 minutes from Swaraj Round. Comes with a large compound, dedicated parking for two cars, and an attached home office space.",
    propertyType: PropertyType.HOUSE,
    listingType: ListingType.SALE,
    price: 11000000,
    bedrooms: 4,
    bathrooms: 4,
    area: 2800,
    address: "Near Swaraj Round",
    city: "Thrissur",
    state: "Kerala",
    country: "India",
    features: [
      "Home Office",
      "Large Compound",
      "Two-Car Parking",
      "Rainwater Harvesting",
    ],
    images: [
      "https://images.unsplash.com/photo-1713719469527-254d1308e35c?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8a2VyYWxhJTIwaG91c2V8ZW58MHx8MHx8fDA%3D",
      "https://media.istockphoto.com/id/2236646362/photo/an-old-small-building-with-a-thatched-roof-and-a-separate-outhouse-with-a-corrugated-metal.webp?a=1&b=1&s=612x612&w=0&k=20&c=Fabr99gzW21U1OvJkZDlSOGwIeoIEe1YPwN7HiqKRXI=",
    ],
  },
  {
    title: "Cozy 2BHK Flat for Rent in Kottayam",
    description:
      "Fully furnished 2BHK apartment available for rent in a peaceful residential complex near Kottayam Medical College. Ideal for working professionals or small families, with all essential amenities within walking distance.",
    propertyType: PropertyType.APARTMENT,
    listingType: ListingType.RENT,
    price: 18000,
    bedrooms: 2,
    bathrooms: 2,
    area: 950,
    address: "Near Kottayam Medical College",
    city: "Kottayam",
    state: "Kerala",
    country: "India",
    features: ["Fully Furnished", "Covered Parking", "Water Supply 24/7"],
    images: [
      "https://media.istockphoto.com/id/2231166022/photo/colorful-outdoor-playground-with-slides-climbing-structures-and-play-equipment-in-a-modern.webp?a=1&b=1&s=612x612&w=0&k=20&c=2O9zITxaykuNfJ0RaOWLgbhGANLElQHLpuRzGsS5kjw=",
      "https://media.istockphoto.com/id/1257209873/photo/image-of-sofa-with-brightly-coloured-scatter-cushions-leaning-against-the-arms-and-covered.webp?a=1&b=1&s=612x612&w=0&k=20&c=a5aQytzDukG7q1aUqqzf5Zn22-yUp0MHUpyOIDZ4TlU=",
    ],
  },
  {
    title: "Commercial Space for Rent in Trivandrum",
    description:
      "Prime ground-floor commercial space suited for retail or office use, located on a busy street near Palayam. High footfall area with excellent visibility and easy customer access.",
    propertyType: PropertyType.COMMERCIAL,
    listingType: ListingType.RENT,
    price: 45000,
    bedrooms: 0,
    bathrooms: 1,
    area: 1600,
    address: "Palayam Junction",
    city: "Thiruvananthapuram",
    state: "Kerala",
    country: "India",
    features: [
      "High Footfall Area",
      "Ground Floor",
      "Parking Available",
      "Signage Space",
    ],
    images: [
      "https://images.unsplash.com/photo-1718220216044-006f43e3a9b1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8Y29tbWVyY2lhbCUyMHNwYWNlfGVufDB8fDB8fHww",
      "https://images.unsplash.com/photo-1503174971373-b1f69850bded?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8Y29tbWVyY2lhbCUyMHNwYWNlfGVufDB8fDB8fHww",
    ],
  },
  {
    title: "Residential Plot in Alappuzha",
    description:
      "8-cent residential plot in a developing neighborhood close to Alappuzha town, ideal for building your dream home. Clear title, road frontage, and close to schools and hospitals.",
    propertyType: PropertyType.LAND,
    listingType: ListingType.SALE,
    price: 3200000,
    bedrooms: 0,
    bathrooms: 0,
    area: 3485,
    address: "Near Alappuzha–Changanassery Road",
    city: "Alappuzha",
    state: "Kerala",
    country: "India",
    features: ["Road Frontage", "Clear Title", "Near Schools"],
    images: ["https://images.unsplash.com/photo-1693893850383-2269b46b7bf1?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8QWxhcHB1emhhJTIwcGxvdHxlbnwwfHwwfHx8MA%3D%3D"],
  },
];

// Listings belong to SEED_OWNER_EMAIL if given, otherwise to a demo account.
// The demo account has no password, so nobody can log in to it.
async function findOrCreateOwner() {
  const email = (process.env.SEED_OWNER_EMAIL ?? "demo-owner@homely.local").toLowerCase();
  const existing = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" } },
    select: { id: true },
  });
  if (existing) return existing.id;
  if (process.env.SEED_OWNER_EMAIL) throw new Error(`No user with email ${email}. Sign up first.`);

  const user = await prisma.user.create({
    data: {
      email,
      profile: { create: { firstName: "Demo", lastName: "Owner", username: "homely_demo" } },
    },
    select: { id: true },
  });
  return user.id;
}

async function main() {
  const ownerId = await findOrCreateOwner();
  console.log(`Seeding ${listings.length} sample listings...`);

  for (const item of listings) {
    // Safe to run twice.
    if (await prisma.listing.findFirst({ where: { ownerId, title: item.title }, select: { id: true } })) continue;

    const listing = await prisma.listing.create({
      data: {
        ownerId,
        title: item.title,
        description: item.description,
        propertyType: item.propertyType,
        listingType: item.listingType,
        price: item.price,
        bedrooms: item.bedrooms,
        bathrooms: item.bathrooms,
        area: item.area,
        address: item.address,
        city: item.city,
        state: item.state,
        country: item.country,
        status: ListingStatus.PUBLISHED,
        images: {
          create: item.images.map((url, order) => ({ url, order })),
        },
        features: {
          create: item.features.map((name) => ({ name })),
        },
      },
    });

    console.log(`  ✓ Created: ${listing.title} (${listing.id})`);
  }

  console.log("Seeding complete.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
