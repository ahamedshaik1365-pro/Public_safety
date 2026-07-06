import { Route, Routes } from "react-router-dom";
import Shell from "../components/Shell.jsx";
import Analyze from "./dashboard/Analyze.jsx";
import Analytics from "./dashboard/Analytics.jsx";
import Chatbot from "./dashboard/Chatbot.jsx";
import FraudGraph from "./dashboard/FraudGraph.jsx";
import CrimeMap from "./dashboard/CrimeMap.jsx";
import Overview from "./dashboard/Overview.jsx";
import SearchPage from "./dashboard/SearchPage.jsx";
import Modules from "./Modules.jsx";

export default function Dashboard() {
  return (
    <Shell>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="analyze" element={<Analyze />} />
        <Route path="map" element={<CrimeMap />} />
        <Route path="graph" element={<FraudGraph />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="chat" element={<Chatbot />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="modules" element={<Modules />} />
        <Route path="*" element={<Overview />} />
      </Routes>
    </Shell>
  );
}
