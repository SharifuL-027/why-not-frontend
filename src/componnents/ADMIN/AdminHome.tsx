import { Navigate, Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import { ASSESSMENT_EDITOR, ASSESSMENTS_HOME, useAuthRole } from "../api/adminRole";

const AdminHome = () => {
  const role = useAuthRole();
  const { pathname } = useLocation();

  // The assessment-only login may open only the custom-assessment pages.
  if (role === ASSESSMENT_EDITOR && !pathname.startsWith(ASSESSMENTS_HOME)) {
    return <Navigate to={ASSESSMENTS_HOME} replace />;
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#FBF9F5]">

      <Sidebar />


      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-8 w-full">
        <Outlet /> 
      </main>
    </div>
  );
};

export default AdminHome;
