'use client';

import React, { useEffect, useMemo, useRef, useState, useId } from 'react';
import styles from "../page.module.css";
import Header from "./header";
import Footer from "./footer";
import Image from "next/image";
import SnowFall from './SnowFall';
import Clouds from "./Clouds";
import Girldog from "../Images/New/girldog.webp";
import Boydog from "../Images/New/boydog.webp";
import BookPromo from "../Components/bookCard";
import Logo from "../Images/New/MainLogo.webp";
import TheBigRace from "../Images/New/TheBigRace.webp";
import SnowDayBook from "../Images/New/SnowDayBook.webp";
import CampaingDayBookIcon from "../Images/New/CampaingDayBookIcon.webp";
import Sliderpageprev from "../Images/New/pageleftarrow.webp";
import Sliderpagenext from "../Images/New/pagerightarrow.webp";
import FingerSlide from "../Images/New/FingerSlide.svg";
// import Teddyimg from "../Images/New/teddypopupimg.webp";
// import Trainimg from "../Images/New/trainpopupimg.webp";
import Swipeimg from "../Images/New/swipehand.webp";
import Fullscreenimg from "../Images/New/fullsecreen.webp";
import swipeRight from "../Images/New/swipeRight.webp";

import AdventurePlanModal from './Modal';

import LeftDog from '../Images/New/LeftDog.webp';
import RightDog from '../Images/New/RightDog.webp';
import BookSeries from '../Images/New/book-series.webp';
import AnnualPass from '../Images/New/annual-pass.webp';

import BookIcon from '../Images/New/book-icon.webp';
import HeartIcon from '../Images/New/heart-icon.webp';
import ScreenIcon from '../Images/New/screen-icon.webp';
import CalendarIcon from '../Images/New/calendar-icon.webp';


type FlipBookProps = {
  pages?: string[];
  books?: string[][];
  bookNames?: string[];
  initialBook?: number;
};

type PageFlipInstance = {
  on: (event: string, callback: (event: { data: number }) => void) => void;
  loadFromHTML: (elements: NodeListOf<Element>) => void;
  destroy: () => void;
  flipPrev: () => void;
  flipNext: () => void;
  getCurrentPageIndex: () => number;
};

const EMPTY_PAGES: string[] = [];

const booksmap = [
  { id: 2, bookNumber: "TWO", title: "The Snow Day", bookArt: SnowDayBook, buyNowHref: "/flip-book?book=1", top: "20vw", left: "51vw", readNow: true, mobileLeft: "10vw", mobileTop: "20vw",},
  { id: 3, bookNumber: "THREE", title: "The Big Race", bookArt: TheBigRace, buyNowHref: "/flip-book?book=2 ", top: "28vw", left: "80vw", readNow: true, mobileLeft: "20vw", mobileTop: "110vw", },
  { id: 4, bookNumber: "FOUR", title: "The Camping Day", bookArt: CampaingDayBookIcon, buyNowHref: "/flip-book?book=4", top: "24vw", left: "12vw", readNow: true, mobileTop: "-56vw",},
];



export default function FlipBook({
  pages = EMPTY_PAGES,
  books = [],
  bookNames = [],
  initialBook = 0,
}: FlipBookProps) {
  const bookCollections = useMemo(() => {
    const validBooks = Array.isArray(books)
      ? books.filter(Array.isArray).map((book) => book.filter(Boolean)).filter((book) => book.length)
      : [];
    return validBooks.length ? validBooks : [pages.filter(Boolean)];
  }, [books, pages]);
  const [activeBook, setActiveBook] = useState(() => Math.max(0, Math.min(initialBook, bookCollections.length - 1)));
  const images = bookCollections[activeBook] ?? [];
  const bookElement = useRef<HTMLDivElement | null>(null);
  const pageFlip = useRef<PageFlipInstance | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [ready, setReady] = useState(false);
  const [showBuyPrompt, setShowBuyPrompt] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const activeBookNumber = booksmap[activeBook]?.bookNumber || "";
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [magnifierPosition, setMagnifierPosition] = useState({
    x: 50,
    y: 50,
  });

const handleMagnifierMove = (e: React.PointerEvent<HTMLDivElement>) => {
  if (!isZoomed) return;

  const bounds = e.currentTarget.getBoundingClientRect();

  const x = ((e.clientX - bounds.left) / bounds.width) * 100;
  const y = ((e.clientY - bounds.top) / bounds.height) * 100;

  setMagnifierPosition({
    x: Math.max(0, Math.min(100, x)),
    y: Math.max(0, Math.min(100, y)),
  });
};


const toggleFullscreen = async () => {
  const bookWrapper = document.querySelector<HTMLElement>(".flipbook-wrapper");

  if (!bookWrapper) return;

  try {
    if (!document.fullscreenElement) {
      await bookWrapper.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen error:", error);
  }
};

useEffect(() => {
  const handleFullscreenChange = () => {
    setIsFullscreen(!!document.fullscreenElement);
    setIsZoomed(false);
  };

  document.addEventListener("fullscreenchange", handleFullscreenChange);

  return () => {
    document.removeEventListener("fullscreenchange", handleFullscreenChange);
  };
}, []);

  useEffect(() => {
    setActiveBook(Math.max(0, Math.min(initialBook, bookCollections.length - 1)));
  }, [initialBook, bookCollections.length]);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowIntro(false), 1000);
    return () => window.clearTimeout(timer);
  }, []);

useEffect(() => {
  let cancelled = false;
  let instance: PageFlipInstance | null = null;

  async function createBook() {
    if (!bookElement.current || images.length === 0) {
      setReady(false);
      return;
    }

    setReady(false);
    try {
      const PageFlipModule = await import("page-flip");
      const PageFlip = PageFlipModule.PageFlip;

      if (cancelled || !bookElement.current) return;

      const element = bookElement.current;

      instance = new PageFlip(element, {
        width: 457.5,
        height: 522,
        size: 'stretch',
        minWidth: 130,
        maxWidth: 1427.5,
        minHeight: 140,
        maxHeight: 1522,
        drawShadow: true,
        flippingTime: 900,
        usePortrait: false,
        autoSize: true,
        maxShadowOpacity: 0.55,
        showCover: false,
        mobileScrollSupport: true,
        swipeDistance: 24,
      }) as unknown as PageFlipInstance;

      instance.on("flip", (event) => {
        setCurrentPage(Number(event.data));
        setShowBuyPrompt(false);
      });

      instance.loadFromHTML(
        element.querySelectorAll(".pageflip-page")
      );

      if (cancelled) {
        instance.destroy();
        return;
      }

      pageFlip.current = instance;
      setReady(true);
    } catch (error) {
      console.error("Failed to initialize FlipBook:", error);
      setReady(false);
    }
  }

  createBook();

  return () => {
    cancelled = true;

    instance?.destroy();

    if (pageFlip.current === instance) {
      pageFlip.current = null;
    }
  };
}, [activeBook, images.length]);


  const goPrevious = () => pageFlip.current?.flipPrev();
  const goNext = () => {
    const flipBook = pageFlip.current;
    if (!flipBook) return;
    if (flipBook.getCurrentPageIndex() >= images.length - 2) {
      setShowBuyPrompt(true);
      return;
    }
    flipBook.flipNext();
  };

  const switchBook = (direction: number) => {
    setReady(false);
    setCurrentPage(0);
    setShowBuyPrompt(false);
    setActiveBook((book) => (book + direction + bookCollections.length) % bookCollections.length);
  };

  const handleBookClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const flipBook = pageFlip.current;
    if (!flipBook || flipBook.getCurrentPageIndex() < Math.max(0, images.length - 2)) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX > bounds.left + bounds.width / 2) setShowBuyPrompt(true);
  };

  const firstVisiblePage = Math.min(currentPage + 1, images.length);
  const secondVisiblePage = Math.min(currentPage + 2, images.length);

  const curveId = useId();
  const swipeCurveId = useId();
  const turnCurveId = useId();
  const [showFinger, setShowFinger] = useState(true);



 const [isIOS, setIsIOS] = useState(false);

useEffect(() => {
  const isAppleDevice =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" &&
      navigator.maxTouchPoints > 1);

  setIsIOS(isAppleDevice);
}, []);

  return (
    <>
      <Header logo={true} />
      <section className={`${styles.sampleReadBanner} ${showIntro ? styles.sampleReadBannerIntro : styles.sampleReadBannerSettled}`}>
        <Clouds />
        <div className={styles.booksContainer}>
          {booksmap.map((book) => (
            <BookPromo
              key={book.id}
              {...book}
              onAddToCart={() => {
                console.log("Added:", book.title);
              }}
            />
          ))}
        </div> 
        <div>
           <SnowFall count={100}  className={styles.FlipSnowFall}/>
        </div>
      </section>
      <div className={`flipbook-wrapper ${showIntro ? styles.flipbookWaiting : styles.flipbookVisible} flipbookPage ${isFullscreen ? "fullScreenWrap" : ""}`}>
        {activeBook === 0 && <SnowFall count={100} />}
        {/* <div className="SampleBeforewave">
          <Image src={sampleReadWave} alt="Wave" />
        </div> */}
        {/* <h2 className="book-title">
          {bookNames[activeBook] || `Book ${activeBook + 1}`}
        </h2> */}
        <div className="totalPageNoWrap">
          <div className="totalPageNo">
            <span>{images.length}</span> Pages
          </div>
        </div>
        <div className={styles.bookBadge}>
          BOOK {activeBookNumber}
        </div>
        <div className="bookTitle">
          <svg className="curveTextWrap" viewBox="120 0 790 150" preserveAspectRatio="xMidYMid meet">
            <defs>
              <path
                id={curveId}
                d="M 274.75,100 A 897.92,897.92 0 0 1 749.25,100"
              />
            </defs>

            <text className="curveText">
              <textPath
                href={`#${curveId}`}
                startOffset="50%"
                textAnchor="middle"
              >
                {bookNames[activeBook] || `Book ${activeBook + 1}`}
              </textPath>
            </text>
          </svg>
        </div>

        <div className="book-carousel">
          {/* <button className="book-carousel-arrow bookLeftBtn" onClick={() => switchBook(-1)} aria-label="Previous book">‹</button> */}
          <button className="book-carousel-arrow bookLeftBtn" onClick={() => switchBook(-1)} aria-label="Previous book">
            <Image alt="Right Arrow" src={Sliderpageprev}/>
          </button>

          <div className="pageflip-stage" aria-busy={!ready} onClick={handleBookClick} onPointerMove={handleMagnifierMove}>
            <div className="pageflip-book" ref={bookElement} key={activeBook}>
              {images.map((image, index) => (
                <article className="pageflip-page" key={`${image}-${index}`}>
                  <div className="pageflip-content">
                    <div className="page-loader" />
                    <img src={image} alt={`Book page ${index + 1}`} decoding="async" />
                    <span className="page-number">{index + 1}</span>
                  </div>
                </article>
              ))}
            </div>

            {isFullscreen && isZoomed && (
              <div
                className="magnifier-glass"
                style={{
                  left: `${magnifierPosition.x}%`,
                  top: `${magnifierPosition.y}%`,
                }}
              >
                <img
                  src={images[currentPage] || images[0]}
                  alt="Magnified book page"
                  style={{
                    left: `${magnifierPosition.x}%`,
                    top: `${magnifierPosition.y}%`,
                  }}
                />
              </div>
            )}

          </div>
          {/* <button className="book-carousel-arrow bookRightBtn" onClick={() => switchBook(1)} aria-label="Next book">›</button> */}
          <button className="book-carousel-arrow bookRightBtn" onClick={() => switchBook(1)} aria-label="Next book">
            <Image alt="Right Arrow" src={Sliderpagenext}/>
          </button>
                {showFinger && (
                   <>
            <Image src={swipeRight} alt="swipeRight" className='swipeRight' onPointerDown={() => setShowFinger(false)}/>
           

                  <Image
                    src={FingerSlide}
                    alt="Finger Slide"
                    className="fingerSlide"
                    onPointerDown={() => setShowFinger(false)}
                  />

            


          <div className={styles.swipeRightTxt}>         
            <svg className="curved-text" viewBox="120 0 790 150" preserveAspectRatio="none" >
              <defs> <path id={swipeCurveId} d="M 274.75,100 A 897.92,897.92 0 0 1 749.25,100" /> </defs>
              <text> 
                <textPath href={`#${swipeCurveId}`} startOffset="50%">
                  Swipe Left To
                </textPath> 
              </text>
            </svg>
          </div>
          <div className={styles.TurnThePage}>         
            <svg className="curved-text" viewBox="120 0 790 150" preserveAspectRatio="none" >
              <defs> <path id={turnCurveId} d="M 274.75,100 A 897.92,897.92 0 0 1 749.25,100" /> </defs>
              <text> 
                <textPath href={`#${turnCurveId}`} startOffset="50%">
                  Turn The Page
                </textPath> 
              </text>
            </svg>
          </div>
          </>
                          )}
        </div>

        {/* <div className="book-meta">
          <button className="nav-btn" onClick={goPrevious} disabled={!ready || currentPage === 0}>Previous</button>          
          <span className="page-count">
            <span className="desktop-page-count">
              Pages {firstVisiblePage}–{secondVisiblePage} / {images.length}
            </span>
            <span className="mobile-page-count">
              Page {Math.min(currentPage + 1, images.length)} / {images.length}
            </span>
          </span>          
          <button className="nav-btn" onClick={goNext} disabled={!ready}>Next</button>
        </div> */}
        <div className="FullScreen">
          <div className="swipeText"><Image alt="Swipe Icon" src={Swipeimg}/><p>Swipe to turn the page</p></div>
          <button onClick={toggleFullscreen}>
            <Image alt="Swipe Icon" src={Fullscreenimg}/>
            {isFullscreen ? "Exit Full Screen" : "Full Screen"}
          </button>
        </div>

        {isFullscreen && (
          <button
            type="button"
            className="book-zoom-btn"
            onClick={() => setIsZoomed((prev) => !prev)}
            aria-label={isZoomed ? "Hide magnifier" : "Show magnifier"}
          >
            {isZoomed ? "×" : "⌕"}
          </button>
        )}

        <div className="book-meta">
          <button className="nav-btn" onClick={goPrevious} disabled={!ready || currentPage === 0}><Image alt="left Arrow" src={Sliderpageprev}/></button>
          <span className="page-count">Pages {firstVisiblePage}–{secondVisiblePage} / {images.length}</span>
          <button className="nav-btn" onClick={goNext} disabled={!ready}><Image alt="Right Arrow" src={Sliderpagenext}/></button>
        </div>
        <div className="page-dots Inner">
          {images.map((_, index) => {
            const pageNumber = index + 1;
            return (
              <span
                key={index}
                className={`page-dot ${
                  pageNumber === firstVisiblePage ||
                  pageNumber === secondVisiblePage
                    ? "active"
                    : ""
                }`}
              />
            );
          })}
        </div>  
        

        {/* <div className="book-carousel-dots" aria-label="Book selection">
        {bookCollections.map((_, index) => <button key={index} className={index === activeBook ? 'is-active' : ''} onClick={() => switchBook(index - activeBook)} aria-label={`Open book ${index + 1}`} />)}
      </div> */}
      </div>

      <div className={styles.heroVideoContainer}>
        {/* <Image src={Girldog} alt="Girldog" priority className={styles.GirlDog} /> */}
        <video key={`girl-${isIOS ? "ios" : "other"}`} className={styles.GirlDog} autoPlay muted loop playsInline preload="auto" >
          <source
            src={
              isIOS
                ? "https://dreamlogodesign.net/dev/animationsite/animationHtml/girlDog-transparent-Check.mp4"
                : "https://dreamlogodesign.net/dev/animationsite/animationHtml/girlDog.webm"
            }
            type={isIOS ? "video/quicktime" : "video/webm"}
          />
        </video> 

        {/* <Image src={Boydog} alt="Girldog" priority className={styles.BoyDog} /> */}
        <video key={`boy-${isIOS ? "ios" : "other"}`} className={styles.BoyDog} autoPlay muted loop playsInline preload="auto" >
          <source
            src={
              isIOS
                ? "https://dreamlogodesign.net/dev/animationsite/animationHtml/boyDog-transparent-Check.mp4"
                : "https://dreamlogodesign.net/dev/animationsite/animationHtml/boyDog.webm"
            }
            type={isIOS ? "video/quicktime" : "video/webm"}
          />
        </video> 
      </div>

      {/* {showBuyPrompt && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="buy-plan-title">
          <div className="modal-card">
            <h2 id="buy-plan-title">Want to read more then buy plan</h2>
            <p>You have finished the current book preview. Upgrade your plan to keep reading.</p>
            <div className="modal-actions"><button className="primary">Buy Plan</button><button className="secondary" onClick={() => setShowBuyPrompt(false)}>Close</button></div>
          </div>
        </div>
      )} */}
        <AdventurePlanModal
          isOpen={showBuyPrompt}
          onClose={() => setShowBuyPrompt(false)}
          onBuySeries={() => {
            // Navigate to 5-book series purchase
          }}
          onBuyAnnual={() => {
            // Navigate to annual pass purchase
          }}
          assets={{
            logo: Logo,
            leftDog: LeftDog,
            rightDog: RightDog,
            bookSeries: BookSeries,
            annualPass: AnnualPass,
            bookIcon: BookIcon,
            heartIcon: HeartIcon,
            screenIcon: ScreenIcon,
            calendarIcon: CalendarIcon,
          }}
        />
      <Footer />
    </>
  );
}
