
import { auth } from "@clerk/nextjs/server";

import { createServerSupabaseClient } from "@/app/lib/supabase/server";
import { propertyDetails } from "@/services/propertyDetails";

import SavedPropertiesList from "@/component/property/SavedPropertiesList";
import type { Property } from "@/types/property";

type SavedPropertyRecord = {
  property_id: string;
  listing_id: string | null;
};

export default async function SavedPages() {
  // 1. Authenticate the user
  await auth.protect();

  // 2. Connect to Supabase
  const supabase = await createServerSupabaseClient();

  // 3. Fetch saved property IDs
  const { data: savedRecords, error } = await supabase
    .from("saved_properties")
    .select("property_id, listing_id")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Saved properties error:", error.message);

    return (
      <main className="mx-auto max-w-7xl px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-900">
          My Saved Properties
        </h1>

        <p className="mt-4 text-red-600">
          Unable to load your saved properties.
        </p>
      </main>
    );
  }

  const records = (savedRecords ?? []) as SavedPropertyRecord[];

  if (records.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-900">
          My Saved Properties
        </h1>

        <p className="mt-4 text-slate-500">
          You haven not saved any properties yet.
        </p>
      </main>
    );
  }

  // 4. Fetch property details
  const results = await Promise.allSettled(
    records.map((record) =>
      propertyDetails(
        record.property_id,
        record.listing_id ?? undefined
      )
    )
  );

  // 5. Convert API responses into Property objects
  const properties: Property[] = results.flatMap((result) => {
    if (result.status === "rejected") {
      console.error("Property details fetch failed:", result.reason);
      return [];
    }

    const detail = result.value.detail;

    return [
      {
        id: detail.property_id,
        listingId: detail.listing_id,

        address:
          detail.address.line ??
          [
            detail.address.city,
            detail.address.state_code,
            detail.address.postal_code,
          ]
            .filter(Boolean)
            .join(", "),

        city: detail.address.city ?? "",
        state: detail.address.state_code ?? "",
        zipCode: detail.address.postal_code ?? "",

        price: detail.list_price ?? detail.list_price_min ?? 0,

        bedrooms: Number(
          detail.details.beds_max ?? detail.details.beds ?? 0
        ),

        bathrooms: Number(
          detail.details.baths_max ?? detail.details.baths ?? 0
        ),

        squareFootage: Number(
          detail.details.sqft_max ?? detail.details.sqft ?? 0
        ),

        propertyType: "Unknown",
        latitude: 0,
        longitude: 0,

        imageUrl: detail.photos?.[0]?.href ?? null,
        listingUrl: detail.href ?? null,
        description: null,
      },
    ];
  });

  // 6. Render the page
  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          My Saved Properties
        </h1>

        <p className="mt-2 text-slate-500">
          Properties you have saved for later.
        </p>
      </div>

      {properties.length === 0 ? (
        <p className="text-slate-500">
          Your saved properties are currently unavailable.
        </p>
      ) : (
        <SavedPropertiesList initialProperties={properties} />
      )}
    </main>
  );
}
