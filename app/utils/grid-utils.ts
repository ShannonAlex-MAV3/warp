import { GridItem } from "../types";
import { getMedian, getRandomInt } from "./num";

export const elements = () => {
    const vals: GridItem[] = [];

    const rowEdge = {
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

    let covered: GridItem;

    for (let i = 0; i < 20; i++) {
        const grpColsOnRowEdge: { grp: number; row: number; cols: number[] }[] = [];
        let grpNum = 0;
        let prevRow = -1;
        Object.entries(rowEdge).forEach(([col, row]) => {
            if (row === prevRow) {
                grpColsOnRowEdge[grpNum - 1].cols.push(parseInt(col));
            } else {
                grpColsOnRowEdge[grpNum] = { grp: grpNum, row, cols: [parseInt(col)] };
                grpNum++;
            }
            prevRow = row;
        });

        grpColsOnRowEdge.sort((a, b) => a.row - b.row);
        const colsWithMinEdge = grpColsOnRowEdge[0];
        const cols = colsWithMinEdge.cols;

        const startCol = cols[0];
        const maxPossibleCol = cols[cols.length - 1] + 1;
        const maxPossibleColSpan = maxPossibleCol - startCol;
        const randForEndCol = getRandomInt(2, Math.min(maxPossibleColSpan, 4));
        let endCol = 0;
        if (startCol + 2 == maxPossibleCol) {
            endCol = maxPossibleCol;
        } else {
            if (maxPossibleCol - (startCol + randForEndCol) <= 1 && maxPossibleCol - startCol != 1) {
                endCol = startCol + randForEndCol + 1 > maxPossibleCol ? maxPossibleCol : startCol + randForEndCol + 1;
            } else {
                endCol = startCol + randForEndCol;
            }
        }
        const startRow = colsWithMinEdge.row == 0 ? colsWithMinEdge.row + 1 : colsWithMinEdge.row;
        const endRow = startRow + getRandomInt(2, 4);

        covered = {
            fromCol: startCol,
            toCol: endCol,
            fromRow: startRow,
            toRow: endRow,
            elementNum: i + 1,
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
    }
    return {
        vals,
        rowEdge,
    };
};

export const endOptimizer = (elements: GridItem[], rowEdge: { [key: number]: number }) => {
    const deepCopy = JSON.parse(JSON.stringify(elements)) as GridItem[];
    elements = deepCopy;
    const rows = Object.values(rowEdge);
    const allSame = rows.every((val) => val === rows[0]);
    if (allSame) {
        return elements;
    }

    let smootherToRow = getMedian(rows);

    let endElements: {
        index: number;
        element: GridItem;
    }[] = [];

    for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (rows.some((val) => val == el.toRow)) {
            // el.toRow = smootherToRow;
            endElements.push({ index: i, element: el });
        }
    }
    const fromRows = endElements.map((el) => el.element.fromRow);
    const filteredFromRows: typeof endElements = [];
    for (let i = 0; i < endElements.length; i++) {
        const elObj = endElements[i];
        if (fromRows.includes(elObj.element.toRow)) continue;

        if (endElements.filter((e) => e.index !== elObj.index).some((e) => e.element.fromCol == elObj.element.fromCol))
            continue;

        if (endElements.filter((e) => e.index !== elObj.index).some((e) => e.element.toCol == elObj.element.toCol))
            continue;

        filteredFromRows.push(elObj);
    }
    endElements = filteredFromRows;
    for (const ele of endElements) {
        if (smootherToRow - ele.element.toRow <= 1) smootherToRow++;
    }

    for (let i = 0; i < endElements.length; i++) {
        const elObj = endElements[i];
        const el = elObj.element;
        el.toRow = smootherToRow;
        elements[elObj.index] = el;
    }

    return elements;
};




export const rowSpanOptimizer = (elements: GridItem[]) => {
    const deepCopy = JSON.parse(JSON.stringify(elements)) as GridItem[];
    elements = deepCopy;
};