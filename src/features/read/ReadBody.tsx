import { useEffect } from "preact/hooks";
import { routeParam } from "../../lib/router";
import { Placeholder } from "../../lib/ui/Screen";
import { PickerView } from "./PickerView";
import { data, loadError, loadReadData } from "./readState";
import { ReaderView } from "./ReaderView";

/** Loaded only when Read opens. The passage picker, or one passage (#/read/<id>). */
export function ReadBody() {
  useEffect(() => {
    void loadReadData();
  }, []);

  if (loadError.value)
    return (
      <Placeholder>
        <p role="alert">The passages could not be loaded.</p>
        <button
          type="button"
          onClick={() => void loadReadData()}
          class="mt-4 min-h-11 rounded-xl bg-accent px-5 font-medium text-on-accent"
        >
          Try again
        </button>
      </Placeholder>
    );
  if (!data.value) return <Placeholder>Loading the passages…</Placeholder>;
  const id = routeParam.value;
  return id ? <ReaderView key={id} id={id} /> : <PickerView />;
}
