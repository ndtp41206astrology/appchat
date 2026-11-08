import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./routes/AppRoutes";
import { useEffect } from "react";
import { websocketService } from "./services/websocket/websocket.ts";

export const App = () => {
  useEffect(() => {
    websocketService.connect();
  }, []);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
