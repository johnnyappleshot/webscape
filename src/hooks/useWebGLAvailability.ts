import { useCallback, useEffect, useState } from "react";

const checkWebGL = () => {
  if (typeof document === "undefined") {
    return false;
  }
  const canvas = document.createElement("canvas");
  return Boolean(
    canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
  );
};

export const useWebGLAvailability = () => {
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    setAvailable(checkWebGL());
  }, []);

  const reportFailure = useCallback(() => {
    setAvailable(false);
  }, []);

  return {
    webglAvailable: available,
    reportWebGLFailure: reportFailure
  };
};
