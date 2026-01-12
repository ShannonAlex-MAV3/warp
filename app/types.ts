export type GridItem = {
    fromCol: number;
    toCol: number;
    fromRow: number;
    toRow: number;
    elementNum: number;
};

export type DimensionItem = GridItem & {
    width: number;
    height: number;
    x: number;
    y: number;
}

interface PositionedItem {
    x: number;
    y: number;
    width: number;
    height: number;
}

export type GrpedColOnRow = {
    grp: number;
    row: number;
    cols: number[];
};

export enum Postion {
    ABSOLUTE = "absolute",
    RELATIVE = "relative",
}