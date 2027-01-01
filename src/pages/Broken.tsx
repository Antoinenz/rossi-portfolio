import Message from "../components/Message";

/** What the server sends when it trips over itself. It comes without scripts, so the link is a plain one. */
export const Broken = () => (
  <Message
    title="Something broke"
    link={
      <a href="" className="link w-full text-md text-center py-2.5 -my-2.5">
        Try again
      </a>
    }
  >
    That’s the server’s fault, not yours.
  </Message>
);
