// "Back to the archive" goes back instead of opening the list again, so it's still where you left it.
addEventListener("click", (event) => {
  const back = event.target.closest?.(".rossi-back");
  if (!back || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (history.length < 2 || document.referrer.replace(/[?#].*/, "") !== `${location.origin}/archive`) return;
  event.preventDefault();
  history.back();
});
