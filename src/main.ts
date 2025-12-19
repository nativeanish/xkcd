type Comic = {
  month: string;
  num: number;
  link: string;
  year: string;
  news: string;
  safe_title: string;
  transcript: string;
  alt: string;
  img: string;
  title: string;
  day: string;
};

import { invoke } from "@tauri-apps/api/core";
import {
  enable as enableAutostart,
  isEnabled as isAutostartEnabled,
} from "@tauri-apps/plugin-autostart";

type Elements = {
  title: HTMLElement;
  img: HTMLImageElement;
  alt: HTMLElement;
  num: HTMLElement;
  prevBtn: HTMLButtonElement;
  nextBtn: HTMLButtonElement;
  randomBtn: HTMLButtonElement;
  latestBtn: HTMLButtonElement;
};

function getElementOrThrow<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required element: ${id}`);
  }
  return el as T;
}

const elements: Elements = {
  title: getElementOrThrow<HTMLElement>("comicTitle"),
  img: getElementOrThrow<HTMLImageElement>("comicImg"),
  alt: getElementOrThrow<HTMLElement>("comicAlt"),
  num: getElementOrThrow<HTMLElement>("comicNum"),
  prevBtn: getElementOrThrow<HTMLButtonElement>("prevBtn"),
  nextBtn: getElementOrThrow<HTMLButtonElement>("nextBtn"),
  randomBtn: getElementOrThrow<HTMLButtonElement>("randomBtn"),
  latestBtn: getElementOrThrow<HTMLButtonElement>("latestBtn"),
};

let currentComic: Comic | null = null;
let latestComicNum: number | null = null;

async function fetchComic(num?: number) {
  try {
    const comic = await invoke<Comic>("fetch_comic", { num });

    latestComicNum = latestComicNum ?? comic.num;

    currentComic = comic;
    displayComic(comic);
  } catch (error) {
    console.error("Error fetching comic:", error);
    // If you open this in a normal browser (`npm run dev`), the Tauri IPC bridge won't exist.
    elements.title.textContent = "Error loading comic (run via Tauri)";
  }
}

function displayComic(comic: Comic) {
  elements.title.textContent = comic.title;
  elements.img.src = comic.img;
  elements.img.alt = comic.alt;
  elements.alt.textContent = comic.alt;
  elements.num.textContent = `#${comic.num} - ${comic.day}/${comic.month}/${comic.year}`;

  elements.prevBtn.disabled = comic.num <= 1;
  elements.nextBtn.disabled = latestComicNum
    ? comic.num >= latestComicNum
    : false;
}

function showRandom() {
  if (!latestComicNum) return;
  const randomNum = Math.floor(Math.random() * latestComicNum) + 1;
  fetchComic(randomNum);
}

function showPrevious() {
  if (currentComic && currentComic.num > 1) {
    fetchComic(currentComic.num - 1);
  }
}

function showNext() {
  if (
    currentComic &&
    latestComicNum !== null &&
    currentComic.num < latestComicNum
  ) {
    fetchComic(currentComic.num + 1);
  }
}

function showLatest() {
  fetchComic();
}

elements.randomBtn.addEventListener("click", showRandom);
elements.prevBtn.addEventListener("click", showPrevious);
elements.nextBtn.addEventListener("click", showNext);
elements.latestBtn.addEventListener("click", showLatest);

async function setupAutostart() {
  try {
    const enabled = await isAutostartEnabled();
    if (!enabled) {
      await enableAutostart();
    }
  } catch {
    // No-op when running in a normal browser (`npm run dev`).
  }
}

// Load latest comic on startup
setupAutostart();
fetchComic();
