import React from "react";
import Sidebar from "./sidebar";

function layout(props: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1">{props.children}</main>
    </div>
  );
}

export default layout;
