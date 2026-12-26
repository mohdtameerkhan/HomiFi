
"use client";

import { useEffect, useState } from "react";

type SaveButtonProps = {
  propertyId: string;
  listingId: string;
};

type SavedProperty = {
  property_id: string;
  listing_id: string | null;
};

export default function SaveButton({
  propertyId,
  listingId,
}: SaveButtonProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Check whether this property is already saved
  useEffect(() => {
    let isMounted = true;

    async function checkSavedProperty() {
      try {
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
  }, [propertyId, listingId]);

  // Save or remove the property
  async function handleSave() {
    setIsLoading(true);
    setError("");

    try {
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
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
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
        {isLoading
          ? "Please wait..."
          : isSaved
            ? "♥ Saved"
            : "♡ Save"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
