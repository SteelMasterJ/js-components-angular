export interface DropdownPlacementOptions {
  margin?: number;
  preferRight?: boolean;
}

export interface DropdownPlacement {
  openAbove: boolean;
  alignRight: boolean;
  offsetX: number;
}

/**
 * Uses `getBoundingClientRect()` to determine whether a dropdown should flip
 * above its trigger, align right, or shift horizontally (`offsetX`) to stay
 * within the current viewport (including narrow 320px viewports).
 */
export function computeDropdownPlacement(
  triggerEl: HTMLElement | null | undefined,
  dropEl: HTMLElement | null | undefined,
  { margin = 8, preferRight = false }: DropdownPlacementOptions = {}
): DropdownPlacement {
  const fallback: DropdownPlacement = {
    openAbove: false,
    alignRight: Boolean(preferRight),
    offsetX: 0,
  };
  if (typeof window === "undefined" || !triggerEl || !dropEl) {
    return fallback;
  }

  const triggerRect = triggerEl.getBoundingClientRect();
  const dropRect = dropEl.getBoundingClientRect();
  const viewportHeight =
    window.innerHeight || document.documentElement.clientHeight || 0;
  const viewportWidth =
    window.innerWidth || document.documentElement.clientWidth || 0;

  const spaceBelow = viewportHeight - triggerRect.bottom;
  const spaceAbove = triggerRect.top;
  const neededHeight = dropRect.height + margin;

  const openAbove = spaceBelow < neededHeight && spaceAbove > spaceBelow;

  let alignRight = Boolean(preferRight);
  const neededWidth = dropRect.width + margin;
  if (!alignRight && viewportWidth > 0) {
    const spaceRight = viewportWidth - triggerRect.left;
    const spaceLeft = triggerRect.right;
    if (spaceRight < neededWidth && spaceLeft > spaceRight) {
      alignRight = true;
    }
  } else if (alignRight && viewportWidth > 0) {
    const spaceLeft = triggerRect.right;
    const spaceRight = viewportWidth - triggerRect.left;
    if (spaceLeft < neededWidth && spaceRight > spaceLeft) {
      alignRight = false;
    }
  }

  let offsetX = 0;
  if (viewportWidth > 0 && dropRect.width > 0) {
    const projectedLeft = alignRight
      ? triggerRect.right - dropRect.width
      : triggerRect.left;
    const projectedRight = projectedLeft + dropRect.width;

    if (projectedRight > viewportWidth - margin) {
      offsetX -= projectedRight - (viewportWidth - margin);
    }
    if (projectedLeft + offsetX < margin) {
      offsetX += margin - (projectedLeft + offsetX);
    }
  }

  return { openAbove, alignRight, offsetX: Math.round(offsetX) };
}
