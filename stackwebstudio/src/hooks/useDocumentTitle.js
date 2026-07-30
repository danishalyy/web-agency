import { useEffect } from "react";

export default function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} — Stack Web Studio` : "Stack Web Studio";
    return () => {
      document.title = previous;
    };
  }, [title]);
}
