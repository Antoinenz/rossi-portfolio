import cabins from "../../../assets/pictures/cabins.webp";
import Highlight from "../Highlight/Highlight";
import Picture from "../Picture/Picture";
import Places from "./Places";

const Map = () => {
  return (
    <div className="flex flex-col w-full -mt-12 relative overflow-hidden md:overflow-visible">
      <Places />

      <div className="absolute top-72 -left-45 hidden lg:block">
        <Picture
          src={cabins}
          alt="A row of white wooden beach cabins in soft pink evening light"
          description="Beach cabins on Noirmoutier, near where I lived."
          invert
        />
      </div>

      <div className="w-[80%] lg:w-[57%] ml-8 lg:ml-0 -mt-6 md:-mt-20 lg:-mt-40 flex flex-col items-start justify-start gap-6">
        <h2 className="text-4xl lg:text-5xl font-semibold">
          <Highlight>Kia ora!</Highlight>
        </h2>
        <p className="opacity-80 text-md lg:text-lg">
          I spent two years at school in France, then moved home to Auckland. That’s 18,905 km, and you can’t move a lot
          further than that without starting to come back.
          <br />
          <br />
          Then I got a job at a French bakery, so I’m not sure it worked.
        </p>
      </div>
    </div>
  );
};

export default Map;
