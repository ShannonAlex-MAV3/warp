interface GridPreviewProps {
  width: number;
  height: number;
  numCols: number;
  gap: number;
}

export default function GridPreview({ width, height, numCols, gap }: GridPreviewProps) {
  console.log("========================================================");
  console.log("GridPreview render with width:", width, "height:", height);
  console.log("col width:", Math.floor((width - gap * (numCols - 1)) / numCols));
  console.log("row height:", Math.floor((width - gap * (numCols - 1)) / numCols));
  console.log("========================================================");

  const correctWidth = Math.floor((width - gap * (numCols - 1)) / numCols) * numCols + gap * (numCols - 1);
  if (correctWidth !== width) {
    console.log("Adjusting width from", width, "to", correctWidth);
    width = correctWidth;
  }

  const numRows = Math.floor((height + gap) / (Math.floor((width - gap * (numCols - 1)) / numCols) + gap));
  console.log("numRows calculated as:", numRows);

  return (
    <>
      {/* grid cols */}
      <div className="absolute flex" style={{ width, height, gap }}>
        {[...Array(numCols)].map((_, idx) => (
          <div
            key={idx}
            className="relative dark:bg-gray-600/20 border-l border-r border-dashed dark:border-zinc-600 shrink-0"
            style={{
              width: Math.floor((width - gap * (numCols - 1)) / numCols),
              height: height,
            }}
          ></div>
        ))}
      </div>
      {/* grid rows */}
      <div className="absolute flex flex-col" style={{ width, height, gap }}>
        {[...Array(numRows)].map((_, idx) => (
          <div
            key={idx}
            className="relative w-full dark:bg-gray-600/20 border-t border-b border-dashed dark:border-zinc-600 shrink-0"
            style={{
              height: Math.floor((width - gap * (numCols - 1)) / numCols),
            }}
          ></div>
        ))}
      </div>
    </>
  );
}
