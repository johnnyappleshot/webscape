import { createHashRouter } from "react-router-dom";

import { Shell } from "./Shell";
import { ArtifactView } from "../routes/ArtifactView";
import { FallbackIndex } from "../routes/FallbackIndex";
import { TunnelRoute } from "../routes/TunnelRoute";

export const router = createHashRouter([
  {
    path: "/",
    element: <Shell />,
    children: [
      {
        index: true,
        element: <TunnelRoute />
      },
      {
        path: "tunnel/:tunnelId",
        element: <TunnelRoute />
      },
      {
        path: "artifact/:artifactId",
        element: <ArtifactView />
      },
      {
        path: "index",
        element: <FallbackIndex />
      }
    ]
  }
]);
