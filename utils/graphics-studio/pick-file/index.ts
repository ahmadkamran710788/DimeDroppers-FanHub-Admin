// Opens the browser's file chooser for one file of the given types and hands it to `onFile`. The original keeps a
// single hidden <input type="file"> for this; a throwaway one does the same without a fixed element.
export function pickFile(accept: string, onFile: (file: File) => void) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.onchange = () => {
    if (input.files?.[0]) onFile(input.files[0]);
  };
  input.click();
}
