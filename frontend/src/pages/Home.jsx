import React from "react";
import Navbar from "../components/layout/Navbar";
import Hero from "../components/home/Hero";

const Home = () => {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
      </main>
    </>
  );
};

export default Home;
