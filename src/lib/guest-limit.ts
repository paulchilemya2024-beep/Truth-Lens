// Guest analysis tracking — limits anonymous users before forcing sign-up
const KEY = "tl_guest_count";
export const GUEST_LIMIT = 2;

export function getGuestCount(): number {
  if (typeof window === "undefined") return 0;
  return Number(localStorage.getItem(KEY) || "0");
}

export function incrementGuestCount(): number {
  const next = getGuestCount() + 1;
  localStorage.setItem(KEY, String(next));
  return next;
}

export function guestRemaining(): number {
  return Math.max(0, GUEST_LIMIT - getGuestCount());
}

export function resetGuestCount() {
  localStorage.removeItem(KEY);
}
