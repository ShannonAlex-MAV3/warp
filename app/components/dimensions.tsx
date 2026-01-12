"use client";
import { useEffect, useRef, useState } from "react";
import { DimensionItem } from "../types";
// import { dimensionElements, shiftRowsDown } from "./utils/dimension-no-grid-utils-gen";
import { dimensionElements, dimensionElementsEndOptimizer, shiftRowsDown } from "../utils/dimension-utils";
import GridPreview from "./grid-preview";

export default function Dimensions() {
  const parentRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [previewSection, setPreviewSection] = useState<{
    open: boolean;
    dimensionItem: DimensionItem | null;
  }>({
    open: false,
    dimensionItem: null,
  });
  const [vals, setVals] = useState<DimensionItem[]>([]);
  const [optimizedVals, setOptimizedVals] = useState<DimensionItem[]>([]);
  const [elementsForPreview, setElementsForPreview] = useState<DimensionItem[]>([]);
  const [parentHeight, setParentHeight] = useState<number>(0);
  const [parentWidth, setParentWidth] = useState<number>(0);

  useEffect(() => {
    if (!parentRef.current) {
      return;
    }
    try {
      setLoading(true);
      const parentWidth = parentRef.current.clientWidth;
      console.log("parentWidth:", parentWidth);
      const { vals: generatedElements, yPosForCol } = dimensionElements(parentWidth);
      const optimizedElements = dimensionElementsEndOptimizer(generatedElements, yPosForCol, parentWidth);
      setVals(generatedElements);
      setOptimizedVals(optimizedElements);
      setElementsForPreview(optimizedElements);
      setParentHeight(
        optimizedElements[optimizedElements.length - 1].y + optimizedElements[optimizedElements.length - 1].height
      );
      setParentWidth(parentWidth);
    } finally {
      setLoading(false);
    }
  }, [parentRef]);

  const onClick = (dimensionItem: DimensionItem) => {
    if (!parentRef.current) {
      return;
    }
    const parentWidth = parentRef.current.getBoundingClientRect().width;
    const colWidth = (parentWidth - 16 * 11) / 12; // 12 columns with 16px gaps
    const rowHeight = colWidth; // assuming square cells
    const previewItem: DimensionItem = {
      width: parentWidth,
      fromCol: 1,
      toCol: 13,
      fromRow: dimensionItem.fromRow,
      toRow: dimensionItem.fromRow + 6,
      x: 0,
      y: dimensionItem.y,
      height: rowHeight * 6 + 16,
      elementNum: 10000000,
    };

    const upperHalf = optimizedVals.slice(0, dimensionItem.elementNum - 1);
    const lowerHalf = optimizedVals.slice(dimensionItem.elementNum - 1);

    const shiftedLowerHalf = shiftRowsDown(lowerHalf, 7, parentWidth);
    const newOptimizedVals = [...upperHalf, ...shiftedLowerHalf];
    setElementsForPreview(newOptimizedVals);
    setPreviewSection({ open: true, dimensionItem: previewItem });
  };

  const gap = 16;

  return (
    <>
      {/* spinner loader */}
      {/* <div
        className={`w-full h-full inset-0 flex items-center justify-center bg-white/70 dark:bg-black/70 z-10 transition-all duration-500 ease-in-out ${
          loading ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="w-16 h-16 border-4 border-t-4 border-zinc-200 dark:border-zinc-700 border-t-zinc-400 dark:border-t-zinc-500 rounded-full animate-spin"></div>
      </div> */}

      <div
        className={`w-full flex opacity-0 relative h-auto transition-all duration-500 ease-in-out delay-150 overflow-hidden ${
          loading ? "invisible opacity-0" : "visible opacity-100"
        }`}
        ref={parentRef}
        style={{ height: parentHeight }}
      >
        <GridPreview width={parentWidth} height={parentHeight} numCols={12} gap={gap} />

        {optimizedVals.map((el, idx) => (
          <Skeleton key={idx} data={el} onClick={onClick} />
        ))}

        {/* preview section */}
        <div
          className={`absolute inset-0 bg-blue-500/10 border-2 border-blue-500 rounded transition-all duration-500 ease-in-out ${
            previewSection.open ? "visible opacity-100" : "invisible opacity-0"
          }`}
          style={{
            top: previewSection.dimensionItem?.y,
            left: previewSection.dimensionItem?.x,
            width: previewSection.dimensionItem?.width,
            height: previewSection.dimensionItem?.height,
          }}
        >
          <div className="relative w-full h-full">
            <div
              className="absolute top-2 right-2 flex items-center justify-center text-white font-bold text-sm underline cursor-pointer"
              onClick={() => {
                setPreviewSection({ open: false, dimensionItem: null });
              }}
            >
              close preview
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

interface SkeletonProps {
  data: DimensionItem;
  onClick: (gridItem: DimensionItem) => void;
}

function Skeleton({ data, onClick }: SkeletonProps) {
  return (
    <div
      className="bg-zinc-200 dark:bg-zinc-700 rounded shrink-0 flex items-center justify-center text-2xl font-bold text-zinc-400 transition-all duration-300 ease-in-out"
      style={{
        position: "absolute",
        width: `${data.width}px`,
        height: `${data.height}px`,
        top: `${data.y}px`,
        left: `${data.x}px`,
        // transform: `translate(${x}px, ${y}px)`,
      }}
      onClick={() => onClick(data)}
    >
      {data.elementNum}
    </div>
  );
}
