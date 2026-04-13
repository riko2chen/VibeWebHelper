export const getPageDraftKey = (url: string) => {
  const parsed = new URL(url);
  parsed.hash = "";
  return parsed.toString();
};
