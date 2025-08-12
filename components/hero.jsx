"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const HeroSection = () => {
  const imageRef = useRef(null);

  useEffect(() => {
    const imageElement = imageRef.current;

    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const scrollThreshold = 100;

      if (scrollPosition > scrollThreshold) {
        imageElement.classList.add("scrolled");
      } else {
        imageElement.classList.remove("scrolled");
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="w-full pt-36 md:pt-48 pb-10 bg-white ">
      <div className="space-y-6 text-center ">
        {/* <div className="space-y-6 mx-auto">
          <h1 className="text-5xl font-bold md:text-6xl lg:text-7xl xl:text-8xl bg-gradient-to-r from-black via-[#00bfa5] to-black bg-clip-text text-transparent animate-text-slide">
          Crafting Your Career, 
            <br />
            One Step at a Time
          </h1>
          <p className="mx-auto text-black max-w-[600px] text-muted-foreground md:text-xl">
          Your path to success—powered by AI, built for you
          </p>
        </div>
        <div className="flex justify-center space-x-4">
          <Link href="/dashboard">
            <Button size="lg" className="flex justify-center items-center w-28 h-11 font-semibold 
  text-gray-800   bg-[#00bfa5]
  rounded-xl shadow-md 
  hover:bg-gradient-to-r hover:from-gray-500 hover:to-black 
  hover:text-white hover:shadow-lg 
  border border-gray-300 hover:border-indigo-400
  transform hover:scale-105
  transition-all duration-300 ease-in-out"
        >
              Get Started
            </Button>
          </Link>   
        </div> */}

        <div className="space-y-6 mx-auto">
  <h1 className="text-5xl font-bold md:text-6xl lg:text-7xl xl:text-8xl bg-gradient-to-r from-black via-[#00bfa5] to-black bg-clip-text text-transparent animate-slide-right">
    Crafting Your Career, 
    <br />
    One Step at a Time
  </h1>
  <p className="mx-auto text-black max-w-[600px]  md:text-xl animate-slide-right ">
    Your path to success—powered by AI, built for you
  </p>
</div>
<div className="flex justify-center space-x-4">
  <Link href="/dashboard">
    <Button size="lg" className="flex justify-center items-center w-28 h-11 font-semibold text-gray-800 bg-[#00bfa5] rounded-xl shadow-md hover:bg-gradient-to-r hover:from-gray-500 hover:to-black hover:text-white hover:shadow-lg border border-gray-300 hover:border-indigo-400 transform hover:scale-105 transition-all duration-300 ease-in-out animate-slide-right delay-2000">
      Get Started
    </Button>
  </Link>   
</div>

        
        <div className="hero-image-wrapper mt-5 md:mt-0">
          <div ref={imageRef} className="hero-image">
            <Image
              src="/banner4.jpg"
              width={1280}
              height={720}
              alt="Dashboard Preview"
              className="rounded-lg shadow-2xl border mx-auto"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
