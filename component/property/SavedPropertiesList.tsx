
"use client";

import { useState } from "react";
import PropertyCard from "./PropertyCard";
import type { Property } from "@/types/property";

type SavedPropertiesListProps = {
  initialProperties: Property[];
};

export default function SavedPropertiesList({
  initialProperties,
}: SavedPropertiesListProps) {
  const [properties, setProperties] = useState(initialProperties);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleRemove(property: Property) {
    const key = `${property.id}-${property.listingId}`;

    setRemovingId(key);
    setError("");

    try {
      const response = await fetch("/api/saved", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          propertyId: property.id,
          listingId: property.listingId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to remove property");
      }

      setProperties((current) =>
        current.filter(
          (item) =>
            !(
              item.id === property.id &&
              item.listingId === property.listingId
            )
        )
      );
    } catch (error) {
      console.error("Remove property error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setRemovingId(null);
    }
  }

  if (properties.length === 0) {
    return (
      <p className="mt-6 text-slate-500">
        You haven not saved any properties yet.
      </p>
    );
  }

  return (
    <div>
      {error && (
        <p className="mb-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((property) => {
          const key = `${property.id}-${property.listingId}`;
          const isRemoving = removingId === key;

          return (
            <div key={key} className="relative">
              <PropertyCard {...property} />

              <button
                type="button"
                onClick={() => handleRemove(property)}
                disabled={removingId !== null}
                aria-label={`Remove ${property.address} from saved properties`}
                className="absolute right-3 top-3 z-10 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-red-600 shadow-md transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRemoving ? "Removing..." : "♥ Remove"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
