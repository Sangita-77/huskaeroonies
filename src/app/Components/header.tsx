"use client";

import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Image from "next/image";
import { usePathname } from "next/navigation";
import Link from "next/link";

import Logo from "../Images/New/MainLogo.webp";
import LogoMob from "../Images/New/MainLogoM.webp";
import MeetBlue from "../Images/New/meetbluelogo.webp";

import styles from "../page.module.css";

interface HeaderProps {
  logo?: boolean;
}

export default function Header({ logo = true }: HeaderProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [showLogo, setShowLogo] = useState(logo);

  useEffect(() => {
    // Home page
    if (isHomePage) {
      setShowLogo(true);
      return;
    }

    // Other pages
    if (logo) {
      setShowLogo(true);
      return;
    }

    const handleScroll = () => {
      setShowLogo(window.scrollY > 100);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [logo, isHomePage]);

  return (
    <header className={styles.header}>
      <div  className={`${styles.headercontainer} ${ isHomePage ? styles.homeHeadercontainer : "" }`}>
        {showLogo && (
          <>
            {isHomePage ? (
                <Link href="/">
                  <Image src={MeetBlue} alt="MeetBlue Logo" className={`${styles.logo} ${styles.MeetBluelogo}`} />
                </Link>
            ) : (
              <Link href="/">
                <Image src={Logo} alt="Logo" className={`${styles.logo} ${styles.logoDesk}`} />
                <Image src={LogoMob} alt="Logo" className={`${styles.logo} ${styles.logoMob}`} />
              </Link>
            )}
          </>
        )}

        <Navbar />
      </div>
    </header>
  );
}
