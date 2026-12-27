import { studioCopy } from "../pages/studioCopy";
import AskDemo from "./AskDemo";
import Configurator from "./Configurator";
import FeedDemo from "./FeedDemo";
import FilmDemo from "./FilmDemo";
import PosDemo from "./PosDemo";
import Workflow from "./Workflow";

/** Every working demo, by the name used in the data files. */
export const demos = {
  ask: <AskDemo />,
  configurator: <Configurator t={studioCopy.en} head={false} />,
  feed: <FeedDemo />,
  film: <FilmDemo />,
  pos: <PosDemo />,
  quotes: <Workflow copy={studioCopy.en.workflow} />,
};
