import cat from "../../assets/pictures/katsu-sniffing.webp";
import { Button } from "../components/Button/Button";
import HomeIcon from "../components/Icons/Home";
import Message from "../components/Message/Message";

/** What the server sends when it trips over itself. It comes without scripts, so the links are plain ones. */
export const Broken = () => (
  <Message
    title={
      <>
        Something <span className="vl-highlight">broke</span>
      </>
    }
    cat={{ src: cat, alt: "Katsu the cat, head down, sniffing at the edge of the page", width: 925, height: 480 }}
    low
    buttons={
      <>
        <Button href="">Try again</Button>
        <Button variant="outlined" leading={<HomeIcon />} href="/">
          Back home
        </Button>
      </>
    }
  >
    It wasn’t you, and for once it wasn’t the cat. The server had a problem with this page.
  </Message>
);
