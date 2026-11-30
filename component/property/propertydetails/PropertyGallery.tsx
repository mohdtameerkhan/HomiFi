
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { PropertyDetailsResponse } from "@/types/propertydetails";
import { getHighResolutionImageUrl } from "@/app/utils/image";


type PropertyGalleryProps = {
  photos: PropertyDetailsResponse["detail"]["photos"];
};

export default function PropertyGallery({
  photos,
}: PropertyGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const visiblePhotos = photos.slice(0, 5);
  const extraPhotos = Math.max(photos.length - 5, 0);

  const openViewer = (index: number) => {
    setActiveIndex(index);
    setIsViewerOpen(true);
  };

  const closeViewer = () => {
    setIsViewerOpen(false);
  };

  const showNext = () => {
    setActiveIndex((current) =>
      (current + 1) % photos.length
    );
  };

  const showPrevious = () => {
    setActiveIndex((current) =>
      (current - 1 + photos.length) % photos.length
    );
  };

  useEffect(() => {
    if (!isViewerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeViewer();
      if (event.key === "ArrowRight") showNext();
      if (event.key === "ArrowLeft") showPrevious();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isViewerOpen, photos.length]);

  if (photos.length === 0) return null;

  return (
    <>
      <div className="mt-6 overflow-hidden rounded-2xl bg-gray-200">

        {/* Mobile Gallery */}
        <button
          type="button"
          onClick={() => openViewer(0)}
          aria-label="View all property photos"
          className="relative block h-65 w-full sm:h-90 md:hidden"
        >
          <Image
            src={photos[0].href}
            alt="Property image"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />

          <span className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-3 py-1.5 text-sm font-medium text-white">
            {photos.length} photos
          </span>
        </button>

        {/* Desktop Gallery */}
        <div className="hidden h-65 gap-2 sm:h-90 md:grid md:h-115 md:grid-cols-4 md:grid-rows-2">

          {/* Main Image */}
          <button
            type="button"
            onClick={() => openViewer(0)}
            aria-label="View main property photo"
            className="relative col-span-2 row-span-2 cursor-pointer"
          >
            <Image
              src={photos[0].href}
              alt="Property main image"
              fill
              priority
              sizes="50vw"
              className="object-cover"
            />
          </button>

          {/* Remaining Images */}
          {visiblePhotos.slice(1).map((photo, index) => {
            const photoIndex = index + 1;
            const isLastImage = index === 3;

            return (
              <button
                key={`${photo.href}-${index}`}
                type="button"
                onClick={() => openViewer(photoIndex)}
                aria-label={`View property photo ${photoIndex + 1}`}
                className="relative overflow-hidden cursor-pointer"
              >
                <Image
                  src={photo.href}
                  alt={`Property image ${photoIndex + 1}`}
                  fill
                  sizes="25vw"
                  className="object-cover"
                />

                {isLastImage && extraPhotos > 0 && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-2xl font-semibold text-white">
                    +{extraPhotos} more
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Screen Photo Viewer */}
      {isViewerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black"
          onClick={closeViewer}
          role="dialog"
          aria-modal="true"
          aria-label="Property photo viewer"
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={closeViewer}
            aria-label="Close photo viewer"
            className="absolute right-5 top-5 z-20 rounded-full bg-white/15 px-4 py-2 text-2xl text-white hover:bg-white/30"
          >
            &times;
          </button>

          {/* Photo Counter */}
          <div className="absolute left-5 top-7 z-20 text-sm text-white">
            {activeIndex + 1} / {photos.length}
          </div>

          {/* Previous Button */}
          {photos.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              aria-label="Previous photo"
              className="absolute left-3 z-20 rounded-full bg-white/15 px-4 py-3 text-2xl text-white hover:bg-white/30 sm:left-6"
            >
              &#10094;
            </button>
          )}

          {/* Active Photo */}
          <div
            className="relative h-[75vh] w-[90vw] sm:h-[85vh] sm:w-[85vw]"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={
                getHighResolutionImageUrl(
                  photos[activeIndex].href
                ) ?? photos[activeIndex].href
              }
              alt={`Property photo ${activeIndex + 1}`}
              fill
              priority
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {/* Next Button */}
          {photos.length > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              aria-label="Next photo"
              className="absolute right-3 z-20 rounded-full bg-white/15 px-4 py-3 text-2xl text-white hover:bg-white/30 sm:right-6"
            >
              &#10095;
            </button>
          )}
        </div>
      )}
    </>
  );
}
