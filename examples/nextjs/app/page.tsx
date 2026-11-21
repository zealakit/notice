import {
  AlertDescription,
  AlertRoot,
  AlertTitle,
} from "@zealakit/notice-react";
import { Demo } from "./demo";

/**
 * A Server Component. The Alert below is rendered on the server (view the page
 * source) and hydrates without warnings. Use the flat names here: a Server
 * Component cannot dot into a client module (`Alert.Root` would fail).
 */
export default function Page() {
  return (
    <Demo>
      <AlertRoot intent="info" data-server-rendered="">
        <AlertTitle>Rendered on the server</AlertTitle>
        <AlertDescription>
          This Alert is part of the server HTML.
        </AlertDescription>
      </AlertRoot>
    </Demo>
  );
}
