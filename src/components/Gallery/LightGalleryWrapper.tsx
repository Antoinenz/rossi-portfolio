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
        opener.current = document.activeElement;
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
