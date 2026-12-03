import html2canvas from "html2canvas";

// The crew's own picture of the cab: the window as it stands at that moment,
// drawn to a file and put in the crew's downloads.
export default async function downloadScreenshot(el, name = "addison-branch") {
  if (!el) return false;
  const canvas = await html2canvas(el, { backgroundColor: "#0a0a0a", useCORS: true, logging: false });
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `${name}-${stamp}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  return true;
}