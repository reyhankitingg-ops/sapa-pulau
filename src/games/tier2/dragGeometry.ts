export interface Point2D {
  x: number;
  y: number;
}

export interface ViewportRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * Converts Framer Motion `PanInfo.point` (document/page coordinates)
 * into viewport (`clientX`/`clientY`) coordinates compatible with
 * `Element.getBoundingClientRect()`.
 */
export function pagePointToViewport(
  point: Point2D,
  scrollX: number = typeof window !== 'undefined' ? window.scrollX : 0,
  scrollY: number = typeof window !== 'undefined' ? window.scrollY : 0,
): Point2D {
  return {
    x: point.x - scrollX,
    y: point.y - scrollY,
  };
}

/**
 * Checks whether a page-space pointer coordinate falls inside a viewport rect
 * expanded by an optional magnetic snap margin.
 */
export function isPagePointInViewportRect(
  pagePoint: Point2D,
  rect: ViewportRect,
  marginPx = 0,
  scrollX: number = typeof window !== 'undefined' ? window.scrollX : 0,
  scrollY: number = typeof window !== 'undefined' ? window.scrollY : 0,
): boolean {
  const viewportPoint = pagePointToViewport(pagePoint, scrollX, scrollY);
  return (
    viewportPoint.x >= rect.left - marginPx &&
    viewportPoint.x <= rect.right + marginPx &&
    viewportPoint.y >= rect.top - marginPx &&
    viewportPoint.y <= rect.bottom + marginPx
  );
}
