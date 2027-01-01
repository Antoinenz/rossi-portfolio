import lgThumbnail from "lightgallery/plugins/thumbnail";
import lgZoom from "lightgallery/plugins/zoom";
import LightGallery from "lightgallery/react";
import { type ReactNode, useRef } from "react";

import "lightgallery/css/lightgallery.css";
import "lightgallery/css/lg-thumbnail.css";
import "lightgallery/css/lg-zoom.css";

/** Links with data-lg-item open in the viewer. Without JavaScript they open the picture. */
const LightGalleryWrapper = ({ children, className }: { children: ReactNode; className?: string }) => {
  const opener = useRef<Element | null>(null);
  return (
    <LightGallery
      elementClassNames={className}
      selector="a[data-lg-item]"
      speed={500}
      plugins={[lgThumbnail, lgZoom]}
      onBeforeOpen={() => {
        // Only for the keyboard: after a click, the browser would draw a focus ring on the photo.
        const from = document.activeElement;
        opener.current = from?.matches(":focus-visible") ? from : null;
      }}
      onAfterClose={() => {
        if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
      }}
    >
      {children}
    </LightGallery>
  );
};

export default LightGalleryWrapper;
