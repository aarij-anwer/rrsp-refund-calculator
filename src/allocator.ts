export const ALLOCATOR_URL = "https://smart-portfolio-allocator.vercel.app/";

/** Opens the allocator with the amount filled in, or its own default when there is none. */
export const allocatorUrl = (amount: number) => {
  const whole = Math.round(amount);
  return whole > 0 ? `${ALLOCATOR_URL}?amount=${whole}` : ALLOCATOR_URL;
};
