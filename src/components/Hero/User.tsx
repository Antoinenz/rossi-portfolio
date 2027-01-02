import clsx from "clsx";
import { useState } from "react";
import portrait from "../../../assets/pictures/portrait.webp";
import { useLanguage } from "../../router";
import Image from "../Image";
import Icons from "./Icons";
import "./User.css";

export default function User() {
  const { t } = useLanguage();
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <div className="items-center justify-center flex flex-col relative w-full overflow-visible">
      <div className="absolute icons-mask left-1/2 -translate-x-1/2 pointer-events-none">
        <Icons className="hero-icons max-w-none" />
      </div>

      <div
        className={clsx("w-54 h-76 rounded-full relative overflow-hidden mb-6", isLoaded && "portrait-in")}
        style={isLoaded ? undefined : { opacity: 0 }}
      >
        <div
          className="portrait-rises absolute top-[20px] transition-[top] hover:top-[0px] h-[120%] min-w-[155%] left-[-30%] z-1"
        >
          <Image
            src={portrait}
            alt={t("Antoine smiling, in a dark grey suit with a paisley tie", "Antoine qui sourit, en costume gris foncé avec une cravate à motif cachemire")}
            width={354}
            height={360}
            priority
            onReady={() => setIsLoaded(true)}
          />
        </div>
        <div className="pdp-gradient w-54 h-54 rounded-full absolute bottom-0 left-0 z-0"></div>
      </div>
    </div>
  );
}
