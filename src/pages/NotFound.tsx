import Message from "../components/Message";

export const NotFound = () => (
  <Message
    title="There’s nothing here"
    link={
      <a href="/" className="link w-full text-md text-center py-2.5 -my-2.5">
        ← Back home
      </a>
    }
  >
    This page doesn’t exist, or it moved when I rebuilt the site.
  </Message>
);
