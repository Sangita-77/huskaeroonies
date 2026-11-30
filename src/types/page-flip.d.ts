declare module "page-flip" {
  export class PageFlip {
    constructor(element: HTMLElement, options: Record<string, unknown>);

    on(
      event: string,
      callback: (event: { data: number }) => void
    ): void;

    loadFromHTML(elements: NodeListOf<Element>): void;

    destroy(): void;

    flipPrev(): void;

    flipNext(): void;

    getCurrentPageIndex(): number;
  }
}