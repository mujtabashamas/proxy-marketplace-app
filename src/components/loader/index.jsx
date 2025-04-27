import React from "react";

const Loader = () => (
  <div className="flex items-center justify-center w-full min-h-[80px]">
    <span className="relative flex h-10 w-10">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
      <span className="relative inline-flex rounded-full h-10 w-10 bg-primary"></span>
    </span>
  </div>
);

export default Loader;