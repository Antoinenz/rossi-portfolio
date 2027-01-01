import { motion } from "motion/react";
import { type ComponentType, type ReactNode, type SVGProps, useState } from "react";
import * as papicons from "../Icons/papicons";

const PapiconsHomeG = ({ children }: { children: ReactNode }) => {
  const [delay] = useState(() => Math.random());
  const [randomX] = useState(() => (Math.random() - 0.5) * 30);
  const [randomY] = useState(() => (Math.random() - 0.5) * 30);
  const [randomRotate] = useState(() => (Math.random() - 0.5) * 20);
  const [randomDuration] = useState(() => 4 + Math.random() * 6);

  return (
    <motion.g
      initial={{ scale: 0, x: 0, y: 0, rotate: 0 }}
      whileInView={{
        scale: 1,
        x: [0, randomX, 0],
        y: [0, randomY, 0],
        rotate: [0, randomRotate, 0],
      }}
      transition={{
        scale: { duration: 1.2, type: "spring", bounce: 0.5, delay },
        x: {
          duration: randomDuration,
          repeat: Infinity,
          ease: "easeInOut",
          delay: delay + 1.2,
        },
        y: {
          duration: randomDuration * 1.2,
          repeat: Infinity,
          ease: "easeInOut",
          delay: delay + 1.2,
        },
        rotate: {
          duration: randomDuration * 1.5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: delay + 1.2,
        },
      }}
    >
      {children}
    </motion.g>
  );
};

/** Middle, size and angle of each icon on vincelinise.com, with things from my own desk in them. */
const things: { Icon: ComponentType<SVGProps<SVGSVGElement>>; x: number; y: number; size: number; turn: number }[] = [
  { Icon: papicons.Camera, x: 151, y: 46, size: 65, turn: -12 },
  { Icon: papicons.Wifi, x: 118, y: 138, size: 54, turn: 14 },
  { Icon: papicons.Code, x: 217, y: 106, size: 58, turn: -14 },
  { Icon: papicons.Moon, x: 306, y: 49, size: 56, turn: 12 },
  { Icon: papicons.Volume, x: 566, y: 131, size: 78, turn: -12 },
  { Icon: papicons.Video, x: 621, y: 55, size: 53, turn: 10 },
  { Icon: papicons.Tag, x: 743, y: 148, size: 53, turn: -22 },
  { Icon: papicons.Cutlery, x: 571, y: 306, size: 54, turn: -12 },
  { Icon: papicons.Cloud, x: 81, y: 296, size: 66, turn: 8 },
  { Icon: papicons.MapPin, x: 40, y: 193, size: 58, turn: -14 },
  { Icon: papicons.Gallery, x: 143, y: 225, size: 60, turn: 22 },
  { Icon: papicons.Search, x: 238, y: 203, size: 52, turn: 10 },
  { Icon: papicons.Globe, x: 208, y: 297, size: 64, turn: -24 },
  { Icon: papicons.Gears, x: 507, y: 53, size: 69, turn: 26 },
  { Icon: papicons.Palette, x: 674, y: 190, size: 56, turn: 12 },
  { Icon: papicons.Sidebar, x: 590, y: 214, size: 53, turn: -21 },
  { Icon: papicons.Phone, x: 671, y: 104, size: 63, turn: 18 },
  { Icon: papicons.Heart, x: 656, y: 290, size: 56, turn: -14 },
];

const Icons = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={778} height={344} fill="none" aria-hidden="true" {...props}>
    {things.map(({ Icon, x, y, size, turn }, i) => (
      <PapiconsHomeG key={i}>
        <g transform={`rotate(${turn} ${x} ${y})`}>
          <Icon x={x - size / 2} y={y - size / 2} width={size} height={size} fill="var(--land)" />
          <Icon x={x - size / 2} y={y - size / 2} width={size} height={size} fill="var(--foreground)" fillOpacity={0.1} />
        </g>
      </PapiconsHomeG>
    ))}
  </svg>
);

export default Icons;
