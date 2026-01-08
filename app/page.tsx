import { get } from "http";
import Image from "next/image";
import { useMemo } from "react";

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export default function Home() {
  // const elements = useMemo(() => {
  //   const vals = [];
  //   let lastCol = 1;
  //   let lastRow = 1;
  //   for (let i = 0; i < 5; i++) {
  //     const toCol =  (12 - lastCol) <= 2 ? 2 : Math.floor(Math.random() * (12 - (lastCol + 1)));
  //     const toRow = lastRow + Math.floor(Math.random() * 6);
  //     vals.push({
  //       fromCol: lastCol,
  //       toCol: toCol,
  //       fromRow: lastRow,
  //       toRow: toRow,
  //     });
  //     lastCol = toCol;
  //     lastRow = toRow;
  //   }
  //   return vals;
  // }, []);

  const elements = () => {
    const vals: { fromCol: number; toCol: number; fromRow: number; toRow: number }[] = [];

    let rowEdge = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
      7: 0,
      8: 0,
      9: 0,
      10: 0,
      11: 0,
      12: 0,
    };

    let toCol = getRandomInt(3, 6);
    let toRow = getRandomInt(2, 5);

    let covered = {
      fromCol: 1,
      toCol: toCol,
      fromRow: 1,
      toRow: toRow,
    };

    Object.keys(rowEdge).forEach((key) => {
      const k = parseInt(key);
      if (k >= covered.fromCol && k < covered.toCol) {
        rowEdge[k] = covered.toRow;
      }
    });

    // add first element
    vals.push(covered);
    debugger;

    for (let i = 0; i < 5; i++) {
      let fromCol;
      let toCol;
      let fromRow;
      let toRow;

      // fromCol adjustment
      if (12 - covered.toCol > 0) {
        fromCol = covered.toCol;
      } else {
        fromCol = 1;
      }

      // toCol adjustment
      if (12 - covered.toCol > 2) {
        toCol = getRandomInt(covered.toCol + 1, 12);
      } else if (12 == covered.toCol) {
        toCol = getRandomInt(2, 5);
      } else {
        toCol = covered.toCol + (12 - covered.toCol);
      }

      // fromRow adjustment
      if (12 - covered.toCol > 0) {
        fromRow = covered.fromRow;
      } else {
        fromRow = covered.toRow;
      }

      // toRow adjustment
      if (12 - covered.toCol > 0) {
        toRow = getRandomInt(covered.toRow, 12);
      } else {
        toRow = getRandomInt(covered.toRow, 5);
      }

      covered = {
        fromCol,
        toCol,
        fromRow,
        toRow,
      };
      vals.push(covered);
    }

    console.log("Vals :", vals);

    return vals;
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full items-center py-16 px-16 bg-white dark:bg-black flex-wrap gap-8 justify-center">
        <div className="min-h-screen w-full grid grid-cols-12 gap-5">
          {elements().map((el, idx) => (
            <Skeleton key={idx} fromCol={el.fromCol} toCol={el.toCol} fromRow={el.fromRow} toRow={el.toRow} />
          ))}

          {/* <div className="animate-pulse bg-zinc-200 dark:bg-zinc-700 w-full h-full rounded shrink-0" style={{ gridArea: 1/1/4/3 }} /> */}
          {/* <div className="animate-pulse bg-zinc-200 dark:bg-zinc-700 w-full h-full rounded shrink-0" style={{ gridArea: 1/3/2/5 }} /> */}
        </div>
      </main>
    </div>
  );
}

interface SkeletonProps {
  fromCol: number;
  toCol: number;
  fromRow: number;
  toRow: number;
}

function Skeleton({ fromCol, toCol, fromRow, toRow }: SkeletonProps) {
  return (
    <div
      className="bg-zinc-200 dark:bg-zinc-700 w-full h-full rounded shrink-0"
      style={{ gridArea: `${fromRow} / ${fromCol} / ${toRow} / ${toCol}` }}
    />
  );
}
