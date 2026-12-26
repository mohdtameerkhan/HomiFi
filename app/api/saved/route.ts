
import { createServerSupabaseClient } from "@/app/lib/supabase/server";
import { auth } from "@clerk/nextjs/server";


// POST: Save a property
export async function POST(request: Request) {
  // 1. Verify the signed-in user
  const { userId } = await auth.protect();

  // 2. Read the frontend request
  const body: unknown = await request.json();

  // 3. Validate both IDs
  if (
    typeof body !== "object" ||
    body === null ||
    !("propertyId" in body) ||
    typeof body.propertyId !== "string" ||
    !body.propertyId.trim() ||
    !("listingId" in body) ||
    typeof body.listingId !== "string" ||
    !body.listingId.trim()
  ) {
    return Response.json(
      { message: "Valid propertyId and listingId are required" },
      { status: 400 }
    );
  }

  const propertyId = body.propertyId.trim();
  const listingId = body.listingId.trim();

  // 4. Connect to Supabase
  const supabase = await createServerSupabaseClient();

  // 5. Insert the saved property
  const { data, error } = await supabase
    .from("saved_properties")
    .insert({
      user_id: userId,
      property_id: propertyId,
      listing_id: listingId,
    })
    .select()
    .single();

  // 6. Handle database errors
  if (error) {
    if (error.code === "23505") {
      return Response.json(
        { message: "Property is already saved" },
        { status: 409 }
      );
    }

    console.error("Supabase save error:", error);

    return Response.json(
      { message: "Failed to save property" },
      { status: 500 }
    );
  }

  return Response.json({
    message: "Property saved successfully",
    savedProperty: data,
  });
}

// GET: Retrieve saved properties
export async function GET() {
  // 1. Verify the signed-in user
  const { userId } = await auth.protect();

  // 2. Connect to Supabase
  const supabase = await createServerSupabaseClient();

  // 3. Retrieve saved properties
  const { data, error } = await supabase
    .from("saved_properties")
    .select("*");

  // 4. Handle errors
  if (error) {
    console.error("Supabase fetch error:", error);

    return Response.json(
      { message: "Failed to fetch saved properties" },
      { status: 500 }
    );
  }

  return Response.json({
    userId,
    savedProperties: data,
  });
}

// DELETE: Remove a saved property
export async function DELETE(request: Request) {
  // 1. Verify the signed-in user
  const { userId } = await auth.protect();

  // 2. Read the frontend request
  const body: unknown = await request.json();

  // 3. Validate both IDs
  if (
    typeof body !== "object" ||
    body === null ||
    !("propertyId" in body) ||
    typeof body.propertyId !== "string" ||
    !body.propertyId.trim() ||
    !("listingId" in body) ||
    typeof body.listingId !== "string" ||
    !body.listingId.trim()
  ) {
    return Response.json(
      { message: "Valid propertyId and listingId are required" },
      { status: 400 }
    );
  }

  const propertyId = body.propertyId.trim();
  const listingId = body.listingId.trim();

  // 4. Connect to Supabase
  const supabase = await createServerSupabaseClient();

  // 5. Delete the matching saved property
  const { data, error } = await supabase
    .from("saved_properties")
    .delete()
    .eq("property_id", propertyId)
    .eq("listing_id", listingId)
    .select();

  // 6. Handle database errors
  if (error) {
    console.error("Supabase delete error:", error);

    return Response.json(
      { message: "Failed to remove saved property" },
      { status: 500 }
    );
  }

  // 7. Check whether a record was deleted
  if (!data || data.length === 0) {
    return Response.json(
      { message: "Saved property not found" },
      { status: 404 }
    );
  }

  return Response.json({
    message: "Property removed successfully",
    userId,
    deletedProperty: data[0],
  });
}
