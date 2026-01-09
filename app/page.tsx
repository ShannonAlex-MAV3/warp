import { get } from "http";
import Image from "next/image";
import { useMemo } from "react";

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export default function Home() {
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

    let colEdge = {};

    // let toCol = getRandomInt(3, 6);
    // let toRow = getRandomInt(2, 5);

    // let covered = {
    //   fromCol: 1,
    //   toCol: toCol,
    //   fromRow: 1,
    //   toRow: toRow,
    // };

    // Object.keys(rowEdge).filter(col => {
    //   const colNum = parseInt(col);
    //   return colNum >= covered.fromCol && colNum < covered.toCol;
    // }).forEach((col) => {
    //   const colNum = parseInt(col);
    //   rowEdge[colNum as keyof typeof rowEdge] = covered.toRow;
    // });

    // // add first element
    // vals.push(covered);

    let covered: {
      fromCol: number;
      toCol: number;
      fromRow: number;
      toRow: number;
    };

    for (let i = 0; i < 10; i++) {
      let fromCol;
      let toCol;
      let fromRow;
      let toRow;

      const minInRowEdge = Math.min(...Object.values(rowEdge));
      // const colsWithMinRowEdge = Object.entries(rowEdge).filter(([col, row]) => row === minInRowEdge);
      const colObjWithMinRowEdge: { [key: number]: number } = {};
      Object.entries(rowEdge).forEach(([col, row]) => {
        if (row === minInRowEdge) {
          colObjWithMinRowEdge[parseInt(col)] = row;
        }
      });
      const colsWithMinRowEdge = colObjWithMinRowEdge;
      const cols = Object.keys(colsWithMinRowEdge).map((col) => parseInt(col));

      const startCol = cols[0];
      const endCol =
        startCol + 2 == cols[cols.length - 1]
          ? cols[cols.length - 1]
          : startCol + getRandomInt(2, 13 - cols[cols.length - 1]);

      const startRow = minInRowEdge == 0 ? minInRowEdge + 1 : minInRowEdge;
      const endRow = startRow + getRandomInt(2, 5);

      covered = {
        fromCol: startCol,
        toCol: endCol,
        fromRow: startRow,
        toRow: endRow,
      };

      Object.keys(rowEdge)
        .filter((col) => {
          const colNum = parseInt(col);
          return colNum >= covered.fromCol && colNum < covered.toCol;
        })
        .forEach((col) => {
          const colNum = parseInt(col);
          rowEdge[colNum as keyof typeof rowEdge] = covered.toRow;
        });
      vals.push(covered);

      // if(13 - covered.toCol <= 0) {

      //   continue;
      // }

      // // fromCol adjustment
      // if (13 - covered.toCol > 0) {
      //   fromCol = covered.toCol;
      // } else {
      //   fromCol = 1;
      // }

      // // toCol adjustment
      // if (13 - covered.toCol > 2) {
      //   toCol = covered.toCol + getRandomInt(2, 6);
      // } else if (13 == covered.toCol) {
      //   toCol = getRandomInt(2, 5);
      // } else {
      //   toCol = covered.toCol + (13 - covered.toCol);
      // }

      // // fromRow adjustment
      // if (13 - covered.toCol > 0) {
      //   fromRow = covered.fromRow;
      // } else {
      //   fromRow = covered.toRow;
      // }

      // // toRow adjustment
      // if (13 - covered.toCol > 0) {
      //   toRow = getRandomInt(covered.toRow, 5);
      // } else {
      //   toRow = getRandomInt(covered.toRow, 5);
      // }

      // covered = {
      //   fromCol,
      //   toCol,
      //   fromRow,
      //   toRow,
      // };

      // Object.keys(rowEdge).filter(col => {
      //   const colNum = parseInt(col);
      //   return colNum >= covered.fromCol && colNum < covered.toCol;
      // }).forEach((col) => {
      //   const colNum = parseInt(col);
      //   rowEdge[colNum as keyof typeof rowEdge] = covered.toRow;
      // });

      // vals.push(covered);
    }

    console.log("Vals :", vals);

    return vals;
  };

  function generateElements(count = 12) {
    const cols = 12;
    const skyline = new Array(cols).fill(0);

    const items: {
      fromCol: number;
      toCol: number;
      fromRow: number;
      toRow: number;
    }[] = [];

    for (let i = 0; i < count; i++) {
      const width = getRandomInt(2, 5); // columns
      const height = getRandomInt(2, 6); // rows

      let bestCol = 0;
      let bestY = Infinity;

      // scan skyline
      for (let c = 0; c <= cols - width; c++) {
        const y = Math.max(...skyline.slice(c, c + width));
        if (y < bestY) {
          bestY = y;
          bestCol = c;
        }
      }

      // place item
      const fromCol = bestCol + 1;
      const toCol = fromCol + width;
      const fromRow = bestY + 1;
      const toRow = fromRow + height;

      // update skyline
      for (let c = bestCol; c < bestCol + width; c++) {
        skyline[c] = bestY + height;
      }

      items.push({ fromCol, toCol, fromRow, toRow });
    }

    return items;
  }

  // const vals = [
  //   { fromCol: 1, toCol: 5, fromRow: 1, toRow: 4 },
  //   { fromCol: 5, toCol: 8, fromRow: 1, toRow: 2 },
  //   { fromCol: 8, toCol: 13, fromRow: 1, toRow: 6 },
  //   { fromCol: 1, toCol: 3, fromRow: 4, toRow: 7 },
  // ]

  const vals = elements();

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full items-center py-16 px-16 bg-white dark:bg-black flex-wrap gap-8 justify-center">
        <div className="min-h-screen w-full grid grid-cols-12 gap-5">
          {vals.map((el, idx) => (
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
