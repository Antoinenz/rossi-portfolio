import cat from "../../assets/pictures/katsu-looking.webp";
import { Button } from "../components/Button/Button";
import GridIcon from "../components/Icons/Grid";
import HomeIcon from "../components/Icons/Home";
import Message from "../components/Message/Message";

export const NotFound = () => (
  <Message
    title={
      <>
        There’s <span className="vl-highlight">nothing</span> here
      </>
    }
    cat={{ src: cat, alt: "Katsu, a black and white cat, sitting on the edge of the page and looking into the distance", width: 676, height: 760 }}
    buttons={
      <>
        <Button leading={<HomeIcon />} href="/">
          Back home
        </Button>
        <Button variant="outlined" leading={<GridIcon />} href="/projects">
          Projects
        </Button>
      </>
    }
  >
    Katsu had a look around too. This page doesn’t exist, or it moved when I rebuilt the site.
  </Message>
);
