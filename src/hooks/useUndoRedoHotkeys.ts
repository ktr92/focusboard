import { useEffect } from "react";
import { useBoardStore } from "../store/useBoardStore";

export function useUndoRedoHotkeys() {
  const undo = useBoardStore((state) => state.undo);
  const redo = useBoardStore((state) => state.redo);

  useEffect(() => {
   function handleKeydown(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
       return;
      }
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") {
       e.preventDefault();
       
       if (e.shiftKey) {
        redo()
       } else {
        undo()
       }
      }
   }
    window.addEventListener("keydown", handleKeydown);

    return () => window.removeEventListener("keydown", handleKeydown);
  }, []);
}
