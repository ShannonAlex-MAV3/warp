"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { GridItem } from "../types";
import { elements, endOptimizer, rowSpanOptimizer } from "../utils/grid-utils";

export default function Grid() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [rowHeight, setRowHeight] = useState("auto");
  const [loading, setLoading] = useState(true);
  const [previewSections, setPreviewSections] = useState<{
    open: boolean;
    gridItem: GridItem | null;
  }>({
    open: false,
    gridItem: null,
  });

  useEffect(() => {
    const updateRowHeight = () => {
      try {
        if (gridRef.current) {
          setLoading(true);
          const gridWidth = gridRef.current.offsetWidth;
          const gap = 20; // gap-5 = 1.25rem = 20px
          const cellWidth = (gridWidth - gap * 11) / 12; // 12 columns, 11 gaps
          setRowHeight(`${cellWidth}px`);
        }
      } finally {
        setLoading(false);
      }
    };

    updateRowHeight();
    window.addEventListener("resize", updateRowHeight);
    return () => window.removeEventListener("resize", updateRowHeight);
  }, []);

  const { vals, rowEdge } = useMemo(() => elements(), []);
  const optimizedVals = useMemo(() => endOptimizer(vals, rowEdge), [vals, rowEdge]);
  const rowSpanOptimizedVals = useMemo(() => rowSpanOptimizer(optimizedVals), [optimizedVals]);

  const onClick = (gridItem: GridItem) => {
    const previewItem: GridItem = {
      fromCol: 1,
      toCol: 13,
      fromRow: gridItem.fromRow,
      toRow: gridItem.fromRow + 6,
      elementNum: 10000000,
    };

    setPreviewSections({ open: true, gridItem: previewItem });
  };

  // console.log("vals:", vals);
  // console.log("optimizedVals:", optimizedVals);

  return (
    <>
      {/* spinner loader */}
      <div
        className={`w-full h-full inset-0 flex items-center justify-center bg-white/70 dark:bg-black/70 z-10 transition-all duration-500 ease-in-out ${
          loading ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="w-16 h-16 border-4 border-t-4 border-zinc-200 dark:border-zinc-700 border-t-zinc-400 dark:border-t-zinc-500 rounded-full animate-spin"></div>
      </div>

      {/* <div className="grid grid-cols-2 w-full gap-5">
          <div className={w-full grid grid-cols-12 gap-5 transition-all duration-500 ease-in-out delay-150 ${loading ? 'invisible opacity-0' : 'visible opacity-100'}} ref={gridRef} style={{ gridAutoRows: rowHeight }}>
            {vals.map((el, idx) => (
              <Skeleton key={idx} fromCol={el.fromCol} toCol={el.toCol} fromRow={el.fromRow} toRow={el.toRow} elementNum={el.elementNum} />
            ))}
          </div>
          <div className={w-full grid grid-cols-12 gap-5 transition-all duration-500 ease-in-out delay-150 ${loading ? 'invisible opacity-0' : 'visible opacity-100'}} ref={gridRef} style={{ gridAutoRows: rowHeight }}>
            {optimizedVals.map((el, idx) => (
              <Skeleton key={idx} fromCol={el.fromCol} toCol={el.toCol} fromRow={el.fromRow} toRow={el.toRow} elementNum={el.elementNum} />
            ))}
          </div>
        </div> */}

      <div
        className={`w-full grid grid-cols-12 gap-5 transition-all duration-500 ease-in-out delay-150 ${
          loading ? "invisible opacity-0" : "visible opacity-100"
        }`}
        ref={gridRef}
        style={{ gridAutoRows: rowHeight }}
      >
        {optimizedVals.map((el, idx) => (
          <Skeleton
            key={idx}
            fromCol={el.fromCol}
            toCol={el.toCol}
            fromRow={el.fromRow}
            toRow={el.toRow}
            elementNum={el.elementNum}
            onClick={onClick}
          />
        ))}
      </div>
    </>
  );
}

interface SkeletonProps {
  fromCol: number;
  toCol: number;
  fromRow: number;
  toRow: number;
  elementNum: number;
  onClick: (gridItem: GridItem) => void;
}

function Skeleton({ fromCol, toCol, fromRow, toRow, elementNum, onClick }: SkeletonProps) {
  return (
    <div
      className="bg-zinc-200 dark:bg-zinc-700 rounded shrink-0 flex items-center justify-center text-2xl font-bold text-zinc-400 transition-all duration-300 ease-in-out"
      style={{
        gridArea: `${fromRow} / ${fromCol} / ${toRow} / ${toCol}`,
        // aspectRatio: ${toCol - fromCol} / ${toRow - fromRow}
      }}
      onClick={() => onClick({ fromCol, toCol, fromRow, toRow, elementNum })}
    >
      {elementNum}
    </div>
  );
}
