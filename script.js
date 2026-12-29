const soundButton = document.getElementById("soundButton");
const youtubePlayer = document.getElementById("youtubePlayer");
let musicIframe = null;
const pages = document.getElementById("pages");
const pageItems = Array.from(document.querySelectorAll(".page"));
const prevPage = document.getElementById("prevPage");
const nextPage = document.getElementById("nextPage");
const pageCounter = document.getElementById("pageCounter");
const memoryVideo = document.getElementById("memoryVideo");
const videoButtons = Array.from(document.querySelectorAll(".video-picker button"));
let currentPage = 0;

function animatePage(index) {
  const page = pageItems[index];
  page.classList.remove("slide-in");
  void page.offsetWidth;
  page.classList.add("slide-in");
}

function showPage(index) {
  currentPage = Math.max(0, Math.min(pageItems.length - 1, index));
  animatePage(currentPage);
  const pageTop = pageItems[currentPage].getBoundingClientRect().top
    - pages.getBoundingClientRect().top
    + pages.scrollTop;
  pages.scrollTo({ top: pageTop, behavior: "smooth" });
  updatePageControls();
}

function updatePageControls() {
  pageCounter.textContent = `${currentPage + 1} / ${pageItems.length}`;
  prevPage.disabled = currentPage === 0;
  nextPage.disabled = currentPage === pageItems.length - 1;
}

prevPage.addEventListener("click", () => showPage(currentPage - 1));
nextPage.addEventListener("click", () => showPage(currentPage + 1));

pages.addEventListener("scroll", () => {
  const containerTop = pages.getBoundingClientRect().top;
  const closest = pageItems.reduce((bestIndex, page, index) => {
    const distance = Math.abs(page.getBoundingClientRect().top - containerTop);
    const bestDistance = Math.abs(pageItems[bestIndex].getBoundingClientRect().top - containerTop);
    return distance < bestDistance ? index : bestIndex;
  }, 0);
  if (closest !== currentPage) {
    currentPage = closest;
    animatePage(currentPage);
    updatePageControls();
  }
}, { passive: true });

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight" || event.key === "ArrowDown") showPage(currentPage + 1);
  if (event.key === "ArrowLeft" || event.key === "ArrowUp") showPage(currentPage - 1);
});

showPage(0);

videoButtons.forEach((button) => {
  button.addEventListener("click", () => {
    memoryVideo.pause();
    memoryVideo.src = button.dataset.video;
    memoryVideo.load();
    videoButtons.forEach((videoButton) => {
      videoButton.setAttribute("aria-pressed", String(videoButton === button));
    });
  });
});

soundButton.addEventListener("click", () => {
  const isPlaying = soundButton.classList.toggle("playing");

  if (isPlaying) {
    if (!musicIframe) {
      musicIframe = document.createElement("iframe");
      musicIframe.src = "https://www.youtube-nocookie.com/embed/HpphFd_mzXE?autoplay=1&loop=1&playlist=HpphFd_mzXE&enablejsapi=1";
      musicIframe.title = "Background music";
      musicIframe.allow = "autoplay";
      musicIframe.style.display = "none";
      youtubePlayer.appendChild(musicIframe);
    } else {
      musicIframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":[]}', "*");
    }
  } else if (musicIframe) {
    musicIframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":[]}', "*");
  }

  soundButton.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
});
