import { constants } from "../lib/constants";
import { DimensionItem } from "../types";
import { getMedian, getRandomInt } from "./num";

export const dimensionElements = (maxWidth: number) => {
    const gap = 16; // 16px gap
    const baseSize = Math.floor((maxWidth - gap * 11) / 12); // 12 columns with gaps

    const vals: DimensionItem[] = [];
    const colRow = new Map<number, number>();

    for (let i = 1; i <= 12; i++) colRow.set(i, 0);

    for (let i = 0; i < 1000; i++) {
        // console.log("---------------------------------------------------------");
        // console.log("Iteration:", i + 1);
        // console.log("---------------------------------------------------------");
        // console.log("colRow before placement:", Array.from(colRow.entries()));

        const colsWithMinRow: number[] = [];
        let minRow = Infinity;
        colRow.forEach((row, col) => {
            if (row < minRow) {
                colsWithMinRow.length = 0;
                colsWithMinRow.push(col);
                minRow = row;
            } else if (row === minRow && colsWithMinRow[colsWithMinRow.length - 1] == col - 1) {
                colsWithMinRow.push(col);
            }
        });

        // console.log("Columns with minimum row:", colsWithMinRow);

        const startCol = colsWithMinRow[0];
        const maxPossibleCol = colsWithMinRow[colsWithMinRow.length - 1] + 1;
        const maxPossibleColSpan = maxPossibleCol - startCol;
        const randSpanForEndCol = Math.min(getRandomInt(2, Math.min(maxPossibleColSpan, 4)), maxPossibleColSpan);
        let endCol = 0;
        if (startCol + 2 == maxPossibleCol) {
            endCol = maxPossibleCol;
        } else {
            if (maxPossibleCol - (startCol + randSpanForEndCol) <= 1 && maxPossibleCol - startCol != 1) {
                endCol = startCol + randSpanForEndCol + 1 > maxPossibleCol ? maxPossibleCol : startCol + randSpanForEndCol + 1;
            } else {
                endCol = startCol + randSpanForEndCol;
            }
        }
        const startRow = minRow == 0 ? minRow + 1 : minRow;
        const endRow = startRow + getRandomInt(2, 4);

        // console.log("Start Col:", startCol);
        // console.log("End Col:", endCol);
        // console.log("Start Row:", startRow);
        // console.log("End Row:", endRow);
        // console.log("maxPossibleCol:", maxPossibleCol);
        // console.log("maxPossibleColSpan:", maxPossibleColSpan);
        // console.log("randForEndCol:", randSpanForEndCol);

        const item = {
            elementNum: i + 1,
            width: baseSize * (endCol - startCol) + gap * (endCol - startCol - 1),
            height: baseSize * (endRow - startRow) + gap * (endRow - startRow - 1),
            x: (baseSize + gap) * (startCol - 1),
            y: (baseSize + gap) * (startRow - 1),
            fromCol: startCol,
            toCol: endCol,
            fromRow: startRow,
            toRow: endRow,
        };

        // Update colRow map
        for (let c = startCol; c < endCol; c++) {
            colRow.set(c, endRow);
        }

        vals.push(item);
    }
    console.log("vals:", vals);
    return {
        vals,
        colRow,
    };
};


export const dimensionElementsEndOptimizer = (elements: DimensionItem[], colRow: Map<number, number>, maxWidth: number) => {
    // console.log("-----------------------------------------------------------");
    // console.log("Starting end optimizer...");
    // console.log("-----------------------------------------------------------");

    const gap = constants.GAP_SIZE
    const baseSize = Math.floor((maxWidth - gap * (constants.MAX_COLUMNS - 1)) / constants.MAX_COLUMNS); // 12 columns with gaps
    const deepCopy = JSON.parse(JSON.stringify(elements)) as DimensionItem[];
    elements = deepCopy;
    const rows = Array.from(colRow.values());
    const allSame = rows.every((val) => val === rows[0]);
    if (allSame) {
        return elements;
    }

    // console.log("Rows:", rows);
    // console.log("All same rows:", allSame);


    let smootherToRow = getMedian(rows);

    let endElements: {
        index: number;
        element: DimensionItem;
    }[] = [];

    for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (rows.some((r) => r == el.toRow)) {
            endElements.push({ index: i, element: el });
        }
    }

    // console.log("End elements before filtering:", endElements);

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
        el.height = baseSize * (el.toRow - el.fromRow) + gap * (el.toRow - el.fromRow - 1);
        elements[elObj.index] = el;
    }
    return elements;
};

export const shiftRowsDown = (upperhalf: DimensionItem[], lowerhalf: DimensionItem[], shiftBy: number, maxWidth: number) => {
    const gap = constants.GAP_SIZE; // 16px gap
    const baseSize = (maxWidth - gap * (constants.MAX_COLUMNS - 1)) / constants.MAX_COLUMNS; // 12 columns with gaps
    const deepCopy = JSON.parse(JSON.stringify(lowerhalf)) as DimensionItem[];
    lowerhalf = deepCopy;

    for (let i = 0; i < lowerhalf.length; i++) {
        const el = lowerhalf[i];
        el.fromRow += shiftBy;
        el.toRow += shiftBy;
        el.y = (baseSize + gap) * (el.fromRow - 1);
        lowerhalf[i] = el;
    }

    return lowerhalf;
}

export const dimensionElementsEndOptimizerWithoutRowMap = (elements: DimensionItem[], maxWidth: number) => {
    // console.log("-----------------------------------------------------------");
    // console.log("Starting end optimizer...");
    // console.log("-----------------------------------------------------------");

    if (elements.length === 0) return elements;

    const gap = constants.GAP_SIZE
    const baseSize = Math.floor((maxWidth - gap * (constants.MAX_COLUMNS - 1)) / constants.MAX_COLUMNS); // 12 columns with gaps
    const deepCopy = JSON.parse(JSON.stringify(elements)) as DimensionItem[];
    elements = deepCopy;

    const endElements = extractEndElements(elements);
    const rows = endElements.map((el) => el.element.toRow);

    // const rows = Array.from(colRow.values());
    // const allSame = rows.every((val) => val === rows[0]);
    // if (allSame) {
    //     return elements;
    // }

    // console.log("Rows:", rows);
    // console.log("All same rows:", allSame);


    let smootherToRow = getMedian(rows);

    // for (let i = elements.length - 1; i >= 0; i--) {
    //     const el = elements[i];
    //     if (rows.some((r) => r == el.toRow)) {
    //         endElements.push({ index: i, element: el });
    //     }
    // }

    // console.log("End elements before filtering:", endElements);

    // const fromRows = endElements.map((el) => el.element.fromRow);
    // const filteredFromRows: typeof endElements = [];
    // for (let i = 0; i < endElements.length; i++) {
    //     const elObj = endElements[i];
    //     if (fromRows.includes(elObj.element.toRow)) continue;

    //     if (endElements.filter((e) => e.index !== elObj.index).some((e) => e.element.fromCol == elObj.element.fromCol))
    //         continue;

    //     if (endElements.filter((e) => e.index !== elObj.index).some((e) => e.element.toCol == elObj.element.toCol))
    //         continue;

    //     filteredFromRows.push(elObj);
    // }
    // endElements = filteredFromRows;
    for (const ele of endElements) {
        if (smootherToRow - ele.element.toRow <= 1) smootherToRow++;
    }

    for (let i = 0; i < endElements.length; i++) {
        const elObj = endElements[i];
        const el = elObj.element;
        el.toRow = smootherToRow;
        el.height = baseSize * (el.toRow - el.fromRow) + gap * (el.toRow - el.fromRow - 1);
        elements[elObj.index] = el;
    }
    return elements;
};

const extractEndElements = (elements: DimensionItem[]) => {
    const endElements: {
        index: number;
        element: DimensionItem;
    }[] = [];

    // find the end elements by iterating the elements from the end
    for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        // check if the element is an end element by checking if its toRow is not the toRow of any other element's fromRow
        if (elements.some((e) => e.fromRow == el.toRow)) {
            continue;
        } else {
            endElements.push({ index: i, element: el });
        }
    }
    return endElements;
}