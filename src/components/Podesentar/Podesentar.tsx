import logo from "../../../assets/brand/podesentar.webp";
import frame from "../../../assets/pictures/podesentar.webp";
import { links } from "../../content";
import { Button } from "../Button/Button";
import { Play } from "../Icons/papicons";
import Picture from "../Picture/Picture";

const Podesentar = () => {
  return (
    <div className="w-full flex flex-col lg:flex-row mt-24 gap-12 px-6 lg:px-0 items-center">
      <div className="max-w-full lg:ml-[-120px]">
        <Picture
          src={frame}
          alt="A pixelated grinning emoji waving both hands"
          description="This is what plays if nobody picks a video. Now picture a whole room of phones doing it at once."
          invert
          width={30}
          rotate={-3}
        />
      </div>

      <div className="w-full lg:w-[50%] flex flex-col gap-4">
        <p className="flex items-center gap-2 h-7 text-2xl font-semibold tracking-tight text-(--podesentar-text)">
          <img src={logo} alt="" width={28} height={28} className="rounded-[22%] ring-1 ring-foreground/10" />
          Podesentar
        </p>
        <h2 className="text-4xl lg:text-5xl font-light tracking-tight">“It was a joke”...</h2>
        <p className="text-lg text-(--podesentar-text) font-semibold">...then I overengineered it</p>
        <p>
          Podesentar plays the same video on everyone’s phone, in sync. Put a few phones side by side and it’s a very
          small, very silly cinema.
        </p>
        <Button color="var(--podesentar)" leading={<Play />} href={links.podesentar} target="_blank">
          Open podesentar.com
        </Button>
      </div>
    </div>
  );
};

export default Podesentar;
