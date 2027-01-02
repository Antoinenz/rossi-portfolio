import { motion } from "motion/react";
import { type Photo, photos } from "../../content";
import { useLanguage } from "../../router";
import Image from "../Image";
import LightGalleryWrapper from "./LightGalleryWrapper";

const Gallery = () => {
  const [tall, moon, pier, dinghies, boats] = photos;
  return (
    <LightGalleryWrapper className="w-full lg:w-[136%] max-w-[calc(100vw-20px)] my-8 grid grid-cols-2 lg:grid-cols-3 gap-3">
      <GalleryImage index={0} className="h-full" photo={tall} />
      <div className="w-full flex flex-col gap-3">
        <GalleryImage index={1} className="aspect-[4/3]" photo={moon} />
        <GalleryImage index={4} className="aspect-[4/3]" photo={dinghies} />
      </div>
      <div className="w-full flex flex-row gap-3 lg:flex-col lg:col-span-1 col-span-full">
        <GalleryImage index={3} className="aspect-[4/3]" photo={boats} />
        <GalleryImage index={2} className="aspect-[4/3]" photo={pier} />
      </div>
    </LightGalleryWrapper>
  );
};

const GalleryImage = ({ photo, className, index }: { photo: Photo; className?: string; index: number }) => {
  const { language } = useLanguage();
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.1 + index * 0.06, duration: 0.7, type: "spring" }}
      className="block w-full"
    >
      <a
        href={photo.large}
        data-lg-item
        className={`block w-full rounded-2xl relative border border-line shadow-lg overflow-hidden ${className || ""} hover:shadow-xl hover:-translate-y-1 hover:border-line-strong transition-all duration-130`}
      >
        <Image className="object-cover hover:scale-102 transition-all duration-130" fill src={photo.small} alt={photo.alt[language]} />
      </a>
    </motion.div>
  );
};

export default Gallery;
