import { DimensionItem, GridItem, Postion } from "../types";
import { getMedian, getRandomInt } from "./num";

export const dimensionElements = (maxWidth: number, position?: Postion) => {
    const gap = 16; // 16px gap
    const colWidth = Math.floor((maxWidth - gap * 11) / 12); // 12 columns with gaps
    const rowHeight = colWidth; // assuming square cells

    const vals: DimensionItem[] = [];

    const yPosForCol = {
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

    let covered: DimensionItem = {
        fromCol: 0,
        toCol: 0,
        fromRow: 0,
        toRow: 0,
        width: 0,
        height: 0,
        x: 0,
        y: 0,
        elementNum: 0,
    };

    for (let i = 0; i < 20; i++) {
        const grpColsOnYPos: { grp: number; yPos: number; cols: number[] }[] = [];
        let grpNum = 0;
        let prevYPos = -1;
        Object.entries(yPosForCol).forEach(([col, yPos]) => {
            if (yPos === prevYPos) {
                grpColsOnYPos[grpNum - 1].cols.push(parseInt(col));
            } else {
                grpColsOnYPos[grpNum] = { grp: grpNum, yPos, cols: [parseInt(col)] };
                grpNum++;
            }
            prevYPos = yPos;
        });

        grpColsOnYPos.sort((a, b) => a.yPos - b.yPos);
        const colsWithMinYPos = grpColsOnYPos[0];
        const cols = colsWithMinYPos.cols;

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
        const startRow = colsWithMinYPos.yPos == 0 ? colsWithMinYPos.yPos + 1 : colsWithMinYPos.yPos;
        const endRow = startRow + getRandomInt(2, 4);



        if (!position || position == Postion.ABSOLUTE) {
            covered = {
                width: colWidth * (endCol - startCol),
                height: rowHeight * (endRow - startRow),
                x: (colWidth + gap) * (startCol - 1),
                // x: (startCol - 1) > 0 ? (startCol * colWidth) + gap : 0,
                y: (rowHeight + gap) * (startRow - 1),
                elementNum: i + 1,
                fromCol: startCol,
                toCol: endCol,
                fromRow: startRow,
                toRow: endRow,
            };
        }

        Object.keys(yPosForCol)
            .filter((col) => {
                const colNum = parseInt(col);
                return colNum >= startCol && colNum < endCol;
            })
            .forEach((col) => {
                const colNum = parseInt(col);
                yPosForCol[colNum as keyof typeof yPosForCol] = endRow;
            });

        vals.push(covered);
    }
    return {
        vals,
        yPosForCol,
    };
};

export const dimensionElementsEndOptimizer = (elements: DimensionItem[], yPosForCol: { [key: number]: number }, maxWidth: number) => {
    const gap = 16; // 16px gap
    const colWidth = Math.floor((maxWidth - gap * 11) / 12); // 12 columns with gaps
    const rowHeight = colWidth; // assuming square cells for simplicity
    const deepCopy = JSON.parse(JSON.stringify(elements)) as DimensionItem[];
    elements = deepCopy;
    const yPos = Object.values(yPosForCol);
    const allSame = yPos.every((val) => val === yPos[0]);
    if (allSame) {
        return elements;
    }

    let smootherToRow = getMedian(yPos);

    let endElements: {
        index: number;
        element: DimensionItem;
    }[] = [];

    // console.log("elements before optimization:", elements);
    // console.log("yPosForCol:", yPosForCol);
    for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (yPos.some((val) => val == el.toRow)) {
            // el.toRow = smootherToRow;
            endElements.push({ index: i, element: el });
        }
    }
    // console.log("endElements before filtering:", endElements);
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
        el.height = rowHeight * (el.toRow - el.fromRow) + gap * (el.toRow - el.fromRow - 1);
        elements[elObj.index] = el;
    }
    return elements;
};




export const rowSpanOptimizer = (elements: GridItem[]) => {
    const deepCopy = JSON.parse(JSON.stringify(elements)) as GridItem[];
    elements = deepCopy;
};


export const shiftRowsDown = (vals: DimensionItem[], shiftBy: number, maxWidth: number) => {
    const gap = 16; // 16px gap
    const colWidth = (maxWidth - gap * 11) / 12; // 12 columns with gaps
    const rowHeight = colWidth; // assuming square cells for simplicity
    const deepCopy = JSON.parse(JSON.stringify(vals)) as DimensionItem[];
    vals = deepCopy;

    for (let i = 0; i < vals.length; i++) {
        const el = vals[i];
        el.fromRow += shiftBy;
        el.toRow += shiftBy;
        el.y = (rowHeight + gap) * (el.fromRow - 1);
        vals[i] = el;
    }

    return vals;
}