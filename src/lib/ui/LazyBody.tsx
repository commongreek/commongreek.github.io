import type { FunctionComponent } from "preact";
import { useEffect, useState } from "preact/hooks";
import { Placeholder } from "./Screen";

/**
 * Loads a screen's body in its own chunk the first time the screen opens, so the app
 * shell stays small. Shows "Loading…" until then.
 */
export function LazyBody(props: { load: () => Promise<FunctionComponent>; failed: string }) {
  const [Body, setBody] = useState<FunctionComponent | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    props.load().then(
      (component) => setBody(() => component),
      (error: unknown) => {
        console.error(error);
        setFailed(true);
      },
    );
  }, []);

  if (Body) return <Body />;
  return (
    <Placeholder>{failed ? <span role="alert">{props.failed}</span> : "Loading…"}</Placeholder>
  );
}
