/* Made-up accounts for the Krishna art tests: a@ gets Arjun's set, d@ and d2@ get Durham's. Real addresses stay out of the repo. */
export const useArt = page => page.evaluate(() => {
  for (const [email, set] of [["a@example.com", "a"], ["d@example.com", "d"], ["d2@example.com", "d"]]) KWHO[kwHash(email)] = set;
});
