export const LOCALHOST_HOSTS = new Set(["localhost", "127.0.0.1"]);

export const isDefaultAllowedPage = (rawUrl: string) => {
  try {
    const url = new URL(rawUrl);
    return (url.protocol === "http:" || url.protocol === "https:") && LOCALHOST_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
};

export const getOptionalHostPattern = (rawUrl: string) => {
  const url = new URL(rawUrl);
  return `${url.protocol}//${url.hostname}/*`;
};
