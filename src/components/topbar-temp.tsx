import React from "react";
import { AiOutlineSetting, AiOutlineUser } from "react-icons/ai";

const Topbar: React.FC = () => {
  return (
    <div className="flex justify-between items-center bg-white p-4 shadow">
      <input
        type="text"
        placeholder="Search..."
        className="border rounded px-3 py-2 w-1/2"
      />
      <div className="flex items-center gap-4">
        <AiOutlineSetting size={24} className="cursor-pointer" />
        <AiOutlineUser size={24} className="cursor-pointer" />
      </div>
    </div>
  );
};

export default Topbar;
