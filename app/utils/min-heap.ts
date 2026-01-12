class MinHeap<T> {
    private heap: T[] = [];

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    constructor(private comparator: (a: T, b: T) => number = (a, b) => (a as any) - (b as any)) { }

    // Get the index of the parent
    private parentIndex(index: number): number {
        return Math.floor((index - 1) / 2);
    }

    // Get the index of the left child
    private leftChildIndex(index: number): number {
        return 2 * index + 1;
    }

    // Get the index of the right child
    private rightChildIndex(index: number): number {
        return 2 * index + 2;
    }

    // Swap elements in the heap
    private swap(i: number, j: number) {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }

    // Add a new element
    insert(value: T) {
        this.heap.push(value);
        this.heapifyUp();
    }

    // Remove and return the smallest element
    extractMin(): T | undefined {
        if (this.heap.length === 0) return undefined;
        if (this.heap.length === 1) return this.heap.pop();

        const min = this.heap[0];
        this.heap[0] = this.heap.pop()!;
        this.heapifyDown();
        return min;
    }

    // Peek at the smallest element
    peek(): T | undefined {
        return this.heap[0];
    }

    // Heapify up after insertion
    private heapifyUp() {
        let index = this.heap.length - 1;
        while (index > 0) {
            const parent = this.parentIndex(index);
            if (this.comparator(this.heap[index], this.heap[parent]) < 0) {
                this.swap(index, parent);
                index = parent;
            } else {
                break;
            }
        }
    }

    // Heapify down after extraction
    private heapifyDown() {
        let index = 0;
        const length = this.heap.length;

        while (true) {
            const left = this.leftChildIndex(index);
            const right = this.rightChildIndex(index);
            let smallest = index;

            if (left < length && this.comparator(this.heap[left], this.heap[smallest]) < 0) {
                smallest = left;
            }

            if (right < length && this.comparator(this.heap[right], this.heap[smallest]) < 0) {
                smallest = right;
            }

            if (smallest !== index) {
                this.swap(index, smallest);
                index = smallest;
            } else {
                break;
            }
        }
    }

    // Get heap size
    size(): number {
        return this.heap.length;
    }

    // Check if heap is empty
    isEmpty(): boolean {
        return this.heap.length === 0;
    }
}