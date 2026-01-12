"use client";
import { useEffect, useRef, useState } from "react";
import { DimensionItem } from "../types";
import GridPreview from "./grid-preview";
import {
  dimensionElements,
  dimensionElementsEndOptimizer,
  dimensionElementsEndOptimizerWithoutRowMap,
  shiftRowsDown,
} from "../utils/dimension-utils-mod";
import { constants } from "../lib/constants";
// import { dimensionElements, dimensionElementsEndOptimizer, shiftRowsDown } from "../utils/dimension-utils";

export default function DimensionsMod() {
  const parentRef = useRef<HTMLDivElement>(null);
  const previewSectionRef = useRef<HTMLDivElement>(null);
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
      const correctWidth =
        Math.floor((parentWidth - constants.GAP_SIZE * (constants.MAX_COLUMNS - 1)) / constants.MAX_COLUMNS) *
          constants.MAX_COLUMNS +
        constants.GAP_SIZE * (constants.MAX_COLUMNS - 1);
      if (correctWidth !== parentWidth) {
        console.log("Adjusting parentWidth from", parentWidth, "to", correctWidth);
      }
      const { vals: generatedElements } = dimensionElements(correctWidth);
      const optimizedElements = dimensionElementsEndOptimizerWithoutRowMap(generatedElements, correctWidth);
      // console.log("optimizedElements:", optimizedElements);
      // console.log(
      //   "height calculation:",
      //   optimizedElements[optimizedElements.length - 1].y + optimizedElements[optimizedElements.length - 1].height
      // );
      const parentHeight =
        optimizedElements[optimizedElements.length - 1].toRow *
          Math.floor((correctWidth - constants.GAP_SIZE * (constants.MAX_COLUMNS - 1)) / constants.MAX_COLUMNS) +
        constants.GAP_SIZE * (optimizedElements[optimizedElements.length - 1].toRow - 1);
      setVals(generatedElements);
      setOptimizedVals(optimizedElements);
      setElementsForPreview(optimizedElements);
      setParentHeight(parentHeight);
      setParentWidth(correctWidth);
    } finally {
      setLoading(false);
    }
  }, [parentRef]);

  useEffect(() => {
    if (previewSection.open && previewSectionRef.current) {
      previewSectionRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [previewSection.open, previewSection.dimensionItem]);

  const onClick = (dimensionItem: DimensionItem) => {
    if (!parentRef.current) {
      return;
    }

    dimensionItem = optimizedVals.find((el) => el.elementNum === dimensionItem.elementNum)!;

    // const parentWidth = parentRef.current.clientWidth;
    const baseSize = Math.floor(
      (parentWidth - constants.GAP_SIZE * (constants.MAX_COLUMNS - 1)) / constants.MAX_COLUMNS
    ); // 12 columns with 16px gaps

    console.log("base size: ", baseSize);

    // lower half should have the elemets which have same from row or greater than the clicked element
    const lowerHalf = optimizedVals.filter((el) => el.fromRow >= dimensionItem.fromRow);
    const upperHalf = dimensionElementsEndOptimizerWithoutRowMap(
      optimizedVals.filter((el) => el.fromRow < dimensionItem.fromRow),
      parentWidth
    );

    const previewItem: DimensionItem = {
      width: parentWidth,
      fromCol: 1,
      toCol: 13,
      fromRow: upperHalf.length > 0 ? upperHalf[upperHalf.length - 1].toRow : 1,
      toRow: upperHalf.length > 0 ? upperHalf[upperHalf.length - 1].toRow + 6 : 6,
      x: 0,
      y:
        upperHalf.length > 0
          ? upperHalf[upperHalf.length - 1].y + upperHalf[upperHalf.length - 1].height + constants.GAP_SIZE
          : 0,
      height: baseSize * 5 + constants.GAP_SIZE * 4,
      elementNum: 10000000,
    };
    const amtToShift =
      upperHalf.length > 0 ? previewItem.toRow - dimensionItem.fromRow - 1 : previewItem.toRow - dimensionItem.fromRow;
    const shiftedLowerHalf = shiftRowsDown(upperHalf, lowerHalf, amtToShift, parentWidth);
    const newOptimizedVals = [...upperHalf, ...shiftedLowerHalf];
    setElementsForPreview(newOptimizedVals);
    setPreviewSection({ open: true, dimensionItem: previewItem });
  };

  console.log("height of parent container:", parentHeight);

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
        className={`w-full relative shrink-0 h-auto transition-all duration-500 ease-in-out delay-150 ${
          loading ? "invisible opacity-0" : "visible opacity-100"
        }`}
        ref={parentRef}
        style={{ height: parentHeight }}
      >
        <GridPreview
          width={parentWidth}
          height={parentHeight}
          numCols={constants.MAX_COLUMNS}
          gap={constants.GAP_SIZE}
        />

        {(previewSection.open ? elementsForPreview : optimizedVals).map((el, idx) => (
          <Skeleton key={idx} data={el} onClick={onClick} />
        ))}

        {/* preview section */}
        <div
          ref={previewSectionRef}
          className={`absolute bg-blue-500/10 rounded transition-all duration-500 ease-in-out ${
            previewSection.open ? "visible opacity-100" : "invisible opacity-0"
          }`}
          style={{
            top: previewSection.dimensionItem?.y,
            left: previewSection.dimensionItem?.x,
            width: previewSection.dimensionItem?.width,
            height: previewSection.dimensionItem?.height,
          }}
        >
          <div className="relative w-full h-full border-2 border-blue-500 ">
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
