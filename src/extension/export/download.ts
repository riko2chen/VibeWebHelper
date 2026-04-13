export const downloadTextFile = (filename: string, content: string, contentType: string) => {
  const blob = new Blob([content], { type: `${contentType};charset=utf-8` });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(objectUrl);
};
