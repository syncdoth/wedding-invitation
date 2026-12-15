const designs = {
  garden: {
    edition: "AN APRIL WEDDING",
    title: "봄빛이 머무는 날",
    english: "A DAY IN BLOOM",
    kicker: "OUR WEDDING DAY",
    photo: "../assets/mobile/garden-hero.webp",
    alt: "봄꽃이 핀 정원에서 함께한 세현과 유민의 웨딩 사진",
    stamp: "SPRING / 2027",
    note: "A MOMENT TO KEEP",
    theme: "#f5f1e8",
  },
  film: {
    edition: "LITTLE MOMENTS, ON FILM",
    title: "한 장씩, 함께",
    english: "A LIFE IN FRAMES",
    kicker: "OUR STORY, SO FAR",
    photo: "../assets/mobile/film-blossom.webp",
    alt: "필름 카메라에 담긴 봄꽃 아래의 한 장면",
    stamp: "SEOUL · 2023",
    note: "ROLL 01 · FRAME 10 / 12",
    theme: "#eae6d9",
  },
  editorial: {
    edition: "THE NEXT CHAPTER",
    title: "우리의 다음 장",
    english: "THE STORY CONTINUES",
    kicker: "SEHYUN & YUMIN",
    photo: "../assets/mobile/night-hero.webp",
    alt: "파리의 밤, 에펠탑 아래 함께한 두 사람",
    stamp: "PARIS · 2026",
    note: "",
    theme: "#19211f",
  },
  postcard: {
    edition: "A POSTCARD FOR YOU",
    title: "봄날의 편지",
    english: "with love,",
    kicker: "DEAR FAMILY & FRIENDS",
    photo: "../assets/mobile/postcard-hero.webp",
    alt: "붉은 벽돌 건물 앞에서 나란히 앉은 두 사람",
    stamp: "APR / 03",
    note: "A DAY WE WILL REMEMBER",
    theme: "#fbf0e9",
  },
};

const galleryPhotos = [
  { src: "../assets/mobile/garden-hero.webp", alt: "봄꽃이 핀 정원에서 서로를 바라보는 세현과 유민", caption: "In the garden" },
  { src: "../assets/mobile/garden-pair.webp", alt: "꽃으로 가득한 정원에서 함께 앉아 웃는 두 사람", caption: "The way we look at each other" },
  { src: "../assets/mobile/film-blossom.webp", alt: "필름 카메라에 담긴 봄꽃 아래의 한 장면", caption: "A spring on film" },
  { src: "../assets/mobile/night-hero.webp", alt: "파리의 밤, 에펠탑 아래 함께한 두 사람", caption: "Paris, after dark" },
  { src: "../assets/mobile/postcard-hero.webp", alt: "붉은 벽돌 건물 앞에서 나란히 앉은 두 사람", caption: "An ordinary, lovely day" },
  { src: "../assets/mobile/ring-detail.webp", alt: "서로의 손에 반지를 끼워주는 순간", caption: "A promise, held close" },
  { src: "../assets/mobile/selfie.webp", alt: "카메라를 들고 나란히 웃는 두 사람", caption: "Just the two of us" },
  { src: "../assets/mobile/paris-picnic.webp", alt: "에펠탑이 보이는 잔디밭에서 함께한 오후", caption: "One more memory" },
];

const body = document.body;
const coverPhoto = document.getElementById("cover-photo");
const coverEdition = document.getElementById("cover-edition");
const coverTitle = document.getElementById("cover-title");
const coverEnglish = document.getElementById("cover-english");
const coverKicker = document.getElementById("cover-kicker");
const coverStamp = document.getElementById("cover-stamp");
const coverImageNote = document.getElementById("cover-image-note");
const designTabs = [...document.querySelectorAll("[data-design-choice]")];
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxCount = document.getElementById("lightbox-count");
let activePhoto = 0;
let toastTimer;

function updateDesign(name, updateUrl = true) {
  const selected = designs[name] ? name : "garden";
  const design = designs[selected];
  body.dataset.design = selected;
  coverEdition.textContent = design.edition;
  coverTitle.textContent = design.title;
  coverEnglish.textContent = design.english;
  coverKicker.textContent = design.kicker;
  coverPhoto.src = design.photo;
  coverPhoto.alt = design.alt;
  coverStamp.textContent = design.stamp;
  coverImageNote.textContent = design.note;
  document.querySelector('meta[name="theme-color"]').content = design.theme;
  document.querySelector('meta[property="og:image"]').content = new URL(design.photo, window.location.href).toString();
  designTabs.forEach((tab) => {
    tab.setAttribute("aria-pressed", String(tab.dataset.designChoice === selected));
  });

  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set("design", selected);
    url.searchParams.delete("share");
    window.history.replaceState({}, "", url);
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2300);
}

async function copyText(value, successMessage) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
    } else {
      const field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.append(field);
      field.select();
      const copied = document.execCommand("copy");
      field.remove();
      if (!copied) throw new Error("Copy command was not available");
    }
    showToast(successMessage);
  } catch {
    showToast("복사하지 못했어요. 잠시 후 다시 시도해 주세요.");
  }
}

designTabs.forEach((tab) => {
  tab.addEventListener("click", () => updateDesign(tab.dataset.designChoice));
});

const params = new URLSearchParams(window.location.search);
const initialDesign = params.get("design") || "garden";
const isSharedView = params.get("share") === "1";
body.dataset.share = String(isSharedView);
updateDesign(initialDesign, false);

document.getElementById("share-button").addEventListener("click", async () => {
  const shareUrl = new URL(window.location.href);
  shareUrl.searchParams.set("design", body.dataset.design);
  shareUrl.searchParams.set("share", "1");
  const shareData = {
    title: "세현 & 유민 — 2027년 4월 3일",
    text: "세현과 유민의 결혼식에 초대합니다.",
    url: shareUrl.toString(),
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch (error) {
      if (error.name !== "AbortError") showToast("공유 메뉴를 열지 못했어요.");
    }
  } else {
    await copyText(shareData.url, "초대장 링크를 복사했어요.");
  }
});

document.getElementById("copy-address").addEventListener("click", () => {
  copyText("서울 서초구 샘마루길 11", "주소를 복사했어요.");
});

document.getElementById("calendar-button").addEventListener("click", () => {
  const start = new Date("2027-04-03T12:00:00+09:00");
  const formatDate = (date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const now = formatDate(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sehyun and Yumin//Wedding Invitation//KO",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:sehyun-yumin-20270403@syncdoth.github.io",
    "DTSTAMP:" + now,
    "DTSTART:" + formatDate(start),
    "SUMMARY:세현 & 유민 결혼식",
    "LOCATION:보넬리가든\, 서울 서초구 샘마루길 11",
    "DESCRIPTION:주차는 주변 예비군 훈련장을 이용해 주세요.",
    "URL:https://map.naver.com/p/entry/place/1816325730",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const file = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "sehyun-yumin-2027-04-03.ics";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1200);
  showToast("캘린더 파일을 준비했어요.");
});

function renderPhoto(index) {
  activePhoto = (index + galleryPhotos.length) % galleryPhotos.length;
  const photo = galleryPhotos[activePhoto];
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt;
  lightboxCaption.textContent = photo.caption;
  lightboxCount.textContent = String(activePhoto + 1).padStart(2, "0") + " / " + String(galleryPhotos.length).padStart(2, "0");
}

document.querySelectorAll("[data-gallery-index]").forEach((button) => {
  button.addEventListener("click", () => {
    renderPhoto(Number(button.dataset.galleryIndex));
    lightbox.showModal();
  });
});

document.getElementById("lightbox-close").addEventListener("click", () => lightbox.close());
document.getElementById("lightbox-prev").addEventListener("click", () => renderPhoto(activePhoto - 1));
document.getElementById("lightbox-next").addEventListener("click", () => renderPhoto(activePhoto + 1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") renderPhoto(activePhoto - 1);
  if (event.key === "ArrowRight") renderPhoto(activePhoto + 1);
});

function updateCountdown() {
  const weddingDay = new Date("2027-04-03T12:00:00+09:00");
  const days = Math.ceil((weddingDay.getTime() - Date.now()) / 86400000);
  const label = document.getElementById("countdown-label");
  const value = document.getElementById("countdown-value");
  if (days > 0) {
    label.textContent = "함께하는 날까지";
    value.textContent = "D-" + days;
  } else if (days === 0) {
    label.textContent = "오늘, 함께해요";
    value.textContent = "D-DAY";
  } else {
    label.textContent = "함께해 주셔서 고마워요";
    value.textContent = "D+" + Math.abs(days);
  }
}

updateCountdown();
