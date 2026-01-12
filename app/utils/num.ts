export function getRandomInt(min: number, max: number) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getMedian(values: number[]) {
    if (values.length === 0) return 0;

    values.sort((a, b) => a - b);
    const half = Math.floor(values.length / 2);

    if (values.length % 2) {
        return values[half];
    } else {
        return Math.floor((values[half - 1] + values[half]) / 2.0);
    }
}