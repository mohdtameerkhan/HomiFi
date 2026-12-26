
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";

type SaveButtonProps = {
  propertyId: string;
  listingId: string;
};

type SavedProperty = {
  property_id: string;
  listing_id: string | null;
};

type GuestSavedProperty = {
  propertyId: string;
  listingId: string;
};

const GUEST_WISHLIST_KEY = "homifi_guest_wishlist";

export default function SaveButton({
  propertyId,
  listingId,
}: SaveButtonProps) {
  const { isLoaded, isSignedIn } = useAuth();

  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Load saved status based on authentication
  useEffect(() => {
    if (!isLoaded) return;

    let isMounted = true;

    async function checkSavedProperty() {
      try {
        if (!isSignedIn) {
          // Read guest wishlist from localStorage
          const stored = localStorage.getItem(GUEST_WISHLIST_KEY);

          const guestProperties: GuestSavedProperty[] = stored
            ? JSON.parse(stored)
            : [];

          const saved = guestProperties.some(
            (item) =>
              item.propertyId === propertyId &&
              item.listingId === listingId
          );

          if (isMounted) {
            setIsSaved(saved);
            setError("");
          }

          return;
        }

        // Authenticated users: check Supabase through our API
        const response = await fetch("/api/saved");

        if (!response.ok) {
          throw new Error("Failed to check saved properties");
        }

        const data = await response.json();

        const saved = data.savedProperties.some(
          (item: SavedProperty) =>
            item.property_id === propertyId &&
            item.listing_id === listingId
        );

        if (isMounted) {
          setIsSaved(saved);
          setError("");
        }
      } catch (error) {
        console.error(error);

        if (isMounted) {
          setError("Unable to check saved status.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    checkSavedProperty();

    return () => {
      isMounted = false;
    };
  }, [isLoaded, isSignedIn, propertyId, listingId]);

  // Save or remove a property
  async function handleSave() {
    if (isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      if (!isSignedIn) {
        // Guest user: use localStorage
        const stored = localStorage.getItem(GUEST_WISHLIST_KEY);

        const guestProperties: GuestSavedProperty[] = stored
          ? JSON.parse(stored)
          : [];

        const updatedProperties = isSaved
          ? guestProperties.filter(
              (item) =>
                !(
                  item.propertyId === propertyId &&
                  item.listingId === listingId
                )
            )
          : [
              ...guestProperties,
              { propertyId, listingId },
            ];

        localStorage.setItem(
          GUEST_WISHLIST_KEY,
          JSON.stringify(updatedProperties)
        );

        setIsSaved(!isSaved);
        return;
      }

      // Authenticated user: use existing Supabase API
      const response = await fetch("/api/saved", {
        method: isSaved ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          propertyId,
          listingId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      setIsSaved(!isSaved);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
  }

  if (!isLoaded || isLoading) {
    return (
      <button
        type="button"
        disabled
        className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold opacity-50"
      >
        Please wait...
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSave}
        disabled={isLoading}
        aria-pressed={isSaved}
        className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSaved ? "♥ Saved" : "♡ Save"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
