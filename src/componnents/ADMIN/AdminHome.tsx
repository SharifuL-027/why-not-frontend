import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar"; 

const AdminHome = () => {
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