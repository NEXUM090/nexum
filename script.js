"use strict";


/* ==================================================
   DOM
================================================== */

const body =
  document.body;

const siteHeader =
  document.getElementById("siteHeader");

const menuToggle =
  document.getElementById("menuToggle");

const mobileMenu =
  document.getElementById("mobileMenu");

const toast =
  document.getElementById("toast");


/* TOOL */

const toolDialog =
  document.getElementById("toolDialog");

const toolDialogClose =
  document.getElementById("toolDialogClose");

const toolDialogDone =
  document.getElementById("toolDialogDone");

const toolDialogTitle =
  document.getElementById("toolDialogTitle");

const toolDialogDescription =
  document.getElementById("toolDialogDescription");


/* PORTFOLIO */

const portfolioDialog =
  document.getElementById("portfolioDialog");

const portfolioDialogClose =
  document.getElementById("portfolioDialogClose");

const portfolioDialogTitle =
  document.getElementById("portfolioDialogTitle");

const portfolioPurpose =
  document.getElementById("portfolioPurpose");

const portfolioAI =
  document.getElementById("portfolioAI");

const portfolioMethod =
  document.getElementById("portfolioMethod");


/* CONTACT */

const contactDialog =
  document.getElementById("contactDialog");

const contactDialogClose =
  document.getElementById("contactDialogClose");

const contactForm =
  document.getElementById("contactForm");

const contactResult =
  document.getElementById("contactResult");

const contactResultText =
  document.getElementById("contactResultText");

const copyContact =
  document.getElementById("copyContact");

const resetContact =
  document.getElementById("resetContact");

const contactStatus =
  document.getElementById("contactStatus");


/* OWNER */

const ownerDialog =
  document.getElementById("ownerDialog");

const ownerDialogClose =
  document.getElementById("ownerDialogClose");

const ownerSearch =
  document.getElementById("ownerSearch");

const ownerTools =
  document.getElementById("ownerTools");

const ownerEmpty =
  document.getElementById("ownerEmpty");

const ownerToolCount =
  document.getElementById("ownerToolCount");


/* COMMUNITY */

const requestForm =
  document.getElementById("requestForm");

const requestList =
  document.getElementById("requestList");

const requestEmpty =
  document.getElementById("requestEmpty");

const requestCount =
  document.getElementById("requestCount");


const REQUEST_STORAGE_KEY =
  "nexum_ai_community_requests_v1";


let communityRequests =
  loadRequests();



/* ==================================================
   TOAST
================================================== */

let toastTimer = null;


function showToast(message) {

  if (!toast) {
    return;
  }


  toast.textContent =
    message;


  toast.classList.add(
    "show"
  );


  window.clearTimeout(
    toastTimer
  );


  toastTimer =
    window.setTimeout(
      function () {

        toast.classList.remove(
          "show"
        );

      },
      2700
    );

}



/* ==================================================
   HEADER
================================================== */

function updateHeader() {

  if (!siteHeader) {
    return;
  }


  siteHeader.classList.toggle(
    "scrolled",
    window.scrollY > 20
  );

}


updateHeader();


window.addEventListener(
  "scroll",
  updateHeader,
  {
    passive: true
  }
);



/* ==================================================
   MOBILE MENU
================================================== */

function openMenu() {

  if (
    !menuToggle ||
    !mobileMenu
  ) {
    return;
  }


  menuToggle.classList.add(
    "active"
  );


  mobileMenu.classList.add(
    "open"
  );


  menuToggle.setAttribute(
    "aria-expanded",
    "true"
  );


  menuToggle.setAttribute(
    "aria-label",
    "메뉴 닫기"
  );


  body.classList.add(
    "menu-open"
  );

}



function closeMenu() {

  if (
    !menuToggle ||
    !mobileMenu
  ) {
    return;
  }


  menuToggle.classList.remove(
    "active"
  );


  mobileMenu.classList.remove(
    "open"
  );


  menuToggle.setAttribute(
    "aria-expanded",
    "false"
  );


  menuToggle.setAttribute(
    "aria-label",
    "메뉴 열기"
  );


  body.classList.remove(
    "menu-open"
  );

}



if (menuToggle) {

  menuToggle.addEventListener(
    "click",
    function () {

      if (
        mobileMenu &&
        mobileMenu.classList.contains("open")
      ) {

        closeMenu();

      } else {

        openMenu();

      }

    }
  );

}



if (mobileMenu) {

  mobileMenu
    .querySelectorAll("a")
    .forEach(
      function (link) {

        link.addEventListener(
          "click",
          closeMenu
        );

      }
    );

}



window.addEventListener(
  "resize",
  function () {

    if (
      window.innerWidth > 760 &&
      mobileMenu &&
      mobileMenu.classList.contains("open")
    ) {

      closeMenu();

    }

  }
);



/* ==================================================
   REVEAL
================================================== */

const revealItems =
  document.querySelectorAll(".reveal");


function showAllRevealItems() {

  revealItems.forEach(
    function (item) {

      item.classList.remove(
        "reveal-pending"
      );


      item.classList.add(
        "is-visible"
      );

    }
  );

}


if (
  "IntersectionObserver" in window &&
  !window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches
) {

  revealItems.forEach(
    function (item) {

      item.classList.add(
        "reveal-pending"
      );

    }
  );


  const observer =
    new IntersectionObserver(
      function (
        entries,
        instance
      ) {

        entries.forEach(
          function (entry) {

            if (!entry.isIntersecting) {
              return;
            }


            entry.target.classList.add(
              "is-visible"
            );


            instance.unobserve(
              entry.target
            );

          }
        );

      },
      {
        threshold: 0.1,
        rootMargin:
          "0px 0px -30px 0px"
      }
    );


  revealItems.forEach(
    function (item) {

      observer.observe(
        item
      );

    }
  );

} else {

  showAllRevealItems();

}



/* ==================================================
   DIALOG HELPERS
================================================== */

function openDialog(dialog) {

  if (!dialog) {
    return;
  }


  closeMenu();


  try {

    if (
      typeof dialog.showModal ===
      "function"
    ) {

      if (!dialog.open) {
        dialog.showModal();
      }

    } else {

      dialog.setAttribute(
        "open",
        ""
      );

    }

  } catch (error) {

    dialog.setAttribute(
      "open",
      ""
    );

  }


  body.classList.add(
    "dialog-open"
  );

}



function closeDialog(dialog) {

  if (!dialog) {
    return;
  }


  try {

    if (
      typeof dialog.close ===
      "function" &&
      dialog.open
    ) {

      dialog.close();

    } else {

      dialog.removeAttribute(
        "open"
      );

    }

  } catch (error) {

    dialog.removeAttribute(
      "open"
    );

  }


  const anyOpen =
    [
      toolDialog,
      portfolioDialog,
      contactDialog,
      ownerDialog
    ].some(
      function (item) {

        return (
          item &&
          item.open
        );

      }
    );


  if (!anyOpen) {

    body.classList.remove(
      "dialog-open"
    );

  }

}



function setupOutsideClose(dialog) {

  if (!dialog) {
    return;
  }


  dialog.addEventListener(
    "click",
    function (event) {

      const rect =
        dialog.getBoundingClientRect();


      const outside =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;


      if (outside) {

        closeDialog(
          dialog
        );

      }

    }
  );

}



/* ==================================================
   TOOL DETAIL
================================================== */

document
  .querySelectorAll(
    ".js-tool-detail"
  )
  .forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          const title =
            button.dataset.tool ||
            "AI TOOL";


          const description =
            button.dataset.description ||
            "";


          if (toolDialogTitle) {

            toolDialogTitle.textContent =
              title;

          }


          if (toolDialogDescription) {

            toolDialogDescription.textContent =
              description;

          }


          openDialog(
            toolDialog
          );

        }
      );

    }
  );



if (toolDialogClose) {

  toolDialogClose.addEventListener(
    "click",
    function () {

      closeDialog(
        toolDialog
      );

    }
  );

}



if (toolDialogDone) {

  toolDialogDone.addEventListener(
    "click",
    function () {

      closeDialog(
        toolDialog
      );

    }
  );

}



/* ==================================================
   PORTFOLIO DETAIL
================================================== */

document
  .querySelectorAll(
    ".js-portfolio-card"
  )
  .forEach(
    function (card) {

      card.addEventListener(
        "click",
        function () {

          if (portfolioDialogTitle) {

            portfolioDialogTitle.textContent =
              card.dataset.category ||
              "PORTFOLIO";

          }


          if (portfolioPurpose) {

            portfolioPurpose.textContent =
              card.dataset.purpose ||
              "";

          }


          if (portfolioAI) {

            portfolioAI.textContent =
              card.dataset.ai ||
              "";

          }


          if (portfolioMethod) {

            portfolioMethod.textContent =
              card.dataset.method ||
              "";

          }


          openDialog(
            portfolioDialog
          );

        }
      );

    }
  );



if (portfolioDialogClose) {

  portfolioDialogClose.addEventListener(
    "click",
    function () {

      closeDialog(
        portfolioDialog
      );

    }
  );

}



document
  .querySelectorAll(
    ".js-show-portfolio-info"
  )
  .forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          showToast(
            "현재 실제 포트폴리오 작품 URL은 연결되어 있지 않습니다."
          );

        }
      );

    }
  );



/* ==================================================
   CONTACT
================================================== */

document
  .querySelectorAll(
    ".js-open-contact"
  )
  .forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          openDialog(
            contactDialog
          );

        }
      );

    }
  );



if (contactDialogClose) {

  contactDialogClose.addEventListener(
    "click",
    function () {

      closeDialog(
        contactDialog
      );

    }
  );

}



if (contactForm) {

  contactForm.addEventListener(
    "submit",
    function (event) {

      event.preventDefault();


      const formData =
        new FormData(
          contactForm
        );


      const title =
        cleanText(
          formData.get("title")
        );


      const project =
        cleanText(
          formData.get("project")
        );


      const note =
        cleanText(
          formData.get("note")
        );


      const text = [
        "[NEXUM AI PROJECT INQUIRY]",
        "",
        "문의 제목",
        title,
        "",
        "만들고 싶은 것",
        project,
        "",
        "참고 내용",
        note
      ].join("\n");


      if (contactResultText) {

        contactResultText.textContent =
          text;

      }


      contactForm.hidden =
        true;


      if (contactResult) {

        contactResult.hidden =
          false;

      }

    }
  );

}



if (copyContact) {

  copyContact.addEventListener(
    "click",
    async function () {

      if (!contactResultText) {
        return;
      }


      try {

        await copyText(
          contactResultText.textContent
        );


        if (contactStatus) {

          contactStatus.textContent =
            "문의 브리프를 복사했습니다.";

        }

      } catch (error) {

        if (contactStatus) {

          contactStatus.textContent =
            "복사하지 못했습니다. 내용을 직접 선택해주세요.";

        }

      }

    }
  );

}



if (resetContact) {

  resetContact.addEventListener(
    "click",
    function () {

      if (contactForm) {

        contactForm.reset();

        contactForm.hidden =
          false;

      }


      if (contactResult) {

        contactResult.hidden =
          true;

      }


      if (contactResultText) {

        contactResultText.textContent =
          "";

      }


      if (contactStatus) {

        contactStatus.textContent =
          "";

      }

    }
  );

}



/* ==================================================
   INSTAGRAM
================================================== */

document
  .querySelectorAll(
    ".js-instagram"
  )
  .forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          showToast(
            "Instagram 주소가 아직 사이트에 연결되어 있지 않습니다."
          );

        }
      );

    }
  );



/* ==================================================
   OWNER
================================================== */

document
  .querySelectorAll(
    ".js-open-owner"
  )
  .forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          openDialog(
            ownerDialog
          );


          window.setTimeout(
            function () {

              if (ownerSearch) {

                ownerSearch.focus();

              }

            },
            120
          );

        }
      );

    }
  );



if (ownerDialogClose) {

  ownerDialogClose.addEventListener(
    "click",
    function () {

      closeDialog(
        ownerDialog
      );

    }
  );

}



function normalizeText(value) {

  return String(
    value || ""
  )
    .toLocaleLowerCase()
    .trim();

}



function filterOwnerTools() {

  if (
    !ownerSearch ||
    !ownerTools
  ) {
    return;
  }


  const query =
    normalizeText(
      ownerSearch.value
    );


  const cards =
    ownerTools.querySelectorAll(
      ".owner-tool"
    );


  let visibleCount =
    0;


  cards.forEach(
    function (card) {

      const source =
        normalizeText(
          (
            card.dataset.search ||
            ""
          ) +
          " " +
          card.textContent
        );


      const visible =
        !query ||
        source.includes(query);


      card.hidden =
        !visible;


      if (visible) {

        visibleCount += 1;

      }

    }
  );


  if (ownerEmpty) {

    ownerEmpty.hidden =
      visibleCount !== 0;

  }


  if (ownerToolCount) {

    ownerToolCount.textContent =
      String(visibleCount);

  }

}



if (ownerSearch) {

  ownerSearch.addEventListener(
    "input",
    filterOwnerTools
  );

}



/* ==================================================
   COMMUNITY STORAGE
================================================== */

function loadRequests() {

  try {

    const saved =
      localStorage.getItem(
        REQUEST_STORAGE_KEY
      );


    if (!saved) {
      return [];
    }


    const parsed =
      JSON.parse(saved);


    return Array.isArray(parsed)
      ? parsed
      : [];

  } catch (error) {

    return [];

  }

}



function saveRequests() {

  try {

    localStorage.setItem(
      REQUEST_STORAGE_KEY,
      JSON.stringify(
        communityRequests
      )
    );

  } catch (error) {

    showToast(
      "브라우저 저장소에 요청을 저장하지 못했습니다."
    );

  }

}



function createRequestId() {

  return (
    Date.now().toString(36) +
    "-" +
    Math.random()
      .toString(36)
      .slice(2, 8)
  );

}



function escapeHTML(value) {

  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

}



function renderRequests() {

  if (
    !requestList ||
    !requestEmpty
  ) {
    return;
  }


  requestList.innerHTML =
    "";


  if (requestCount) {

    requestCount.textContent =
      String(
        communityRequests.length
      );

  }


  if (
    communityRequests.length ===
    0
  ) {

    requestEmpty.hidden =
      false;

    return;

  }


  requestEmpty.hidden =
    true;


  communityRequests
    .slice()
    .reverse()
    .forEach(
      function (request) {

        const article =
          document.createElement(
            "article"
          );


        article.className =
          "request-card";


        article.dataset.id =
          request.id;


        article.innerHTML = `
          <div class="request-card-top">
            <span class="request-status">
              ${escapeHTML(request.status)}
            </span>

            <span class="request-status">
              ${escapeHTML(request.date)}
            </span>
          </div>

          <h4>
            ${escapeHTML(request.title)}
          </h4>

          <p>
            ${escapeHTML(request.feature)}
          </p>

          <div class="request-details">
            <span>
              사용 목적 · ${escapeHTML(request.purpose)}
            </span>

            ${
              request.extra
                ? `<span>추가 요청 · ${escapeHTML(request.extra)}</span>`
                : ""
            }
          </div>

          <div class="request-card-bottom">
            <button
              type="button"
              class="vote-button ${request.voted ? "voted" : ""}"
              data-action="vote"
            >
              👍 추천
              <strong>${Number(request.votes) || 0}</strong>
            </button>

            <button
              type="button"
              class="delete-request"
              data-action="delete"
            >
              삭제
            </button>
          </div>
        `;


        requestList.appendChild(
          article
        );

      }
    );

}



if (requestForm) {

  requestForm.addEventListener(
    "submit",
    function (event) {

      event.preventDefault();


      const formData =
        new FormData(
          requestForm
        );


      const request = {
        id:
          createRequestId(),

        title:
          cleanText(
            formData.get(
              "title"
            )
          ),

        feature:
          cleanText(
            formData.get(
              "feature"
            )
          ),

        purpose:
          cleanText(
            formData.get(
              "purpose"
            )
          ),

        extra:
          String(
            formData.get(
              "extra"
            ) || ""
          ).trim(),

        status:
          "검토중",

        votes:
          0,

        voted:
          false,

        date:
          new Intl.DateTimeFormat(
            "ko-KR",
            {
              month: "2-digit",
              day: "2-digit"
            }
          ).format(
            new Date()
          )
      };


      communityRequests.push(
        request
      );


      saveRequests();

      renderRequests();

      requestForm.reset();


      showToast(
        "AI 봇 요청을 등록했습니다."
      );

    }
  );

}



if (requestList) {

  requestList.addEventListener(
    "click",
    function (event) {

      const button =
        event.target.closest(
          "button[data-action]"
        );


      if (!button) {
        return;
      }


      const card =
        button.closest(
          ".request-card"
        );


      if (!card) {
        return;
      }


      const request =
        communityRequests.find(
          function (item) {

            return (
              item.id ===
              card.dataset.id
            );

          }
        );


      if (!request) {
        return;
      }


      const action =
        button.dataset.action;


      if (action === "vote") {

        if (request.voted) {

          request.votes =
            Math.max(
              0,
              Number(request.votes) - 1
            );

          request.voted =
            false;

        } else {

          request.votes =
            Number(request.votes) + 1;

          request.voted =
            true;

        }


        saveRequests();

        renderRequests();

      }


      if (action === "delete") {

        communityRequests =
          communityRequests.filter(
            function (item) {

              return (
                item.id !==
                request.id
              );

            }
          );


        saveRequests();

        renderRequests();


        showToast(
          "요청을 삭제했습니다."
        );

      }

    }
  );

}



/* ==================================================
   HELPERS
================================================== */

function cleanText(value) {

  const text =
    String(value || "")
      .trim();


  return (
    text ||
    "미입력"
  );

}



async function copyText(text) {

  if (
    navigator.clipboard &&
    window.isSecureContext
  ) {

    await navigator.clipboard.writeText(
      text
    );

    return;

  }


  const textarea =
    document.createElement(
      "textarea"
    );


  textarea.value =
    text;


  textarea.setAttribute(
    "readonly",
    ""
  );


  textarea.style.position =
    "fixed";


  textarea.style.left =
    "-9999px";


  document.body.appendChild(
    textarea
  );


  textarea.select();


  document.execCommand(
    "copy"
  );


  textarea.remove();

}



/* ==================================================
   DIALOG OUTSIDE CLOSE
================================================== */

setupOutsideClose(
  toolDialog
);

setupOutsideClose(
  portfolioDialog
);

setupOutsideClose(
  contactDialog
);

setupOutsideClose(
  ownerDialog
);



/* ==================================================
   ESC
================================================== */

document.addEventListener(
  "keydown",
  function (event) {

    if (
      event.key !==
      "Escape"
    ) {
      return;
    }


    if (
      mobileMenu &&
      mobileMenu.classList.contains(
        "open"
      )
    ) {

      closeMenu();

    }

  }
);



/* ==================================================
   INITIAL
================================================== */

if (
  ownerTools &&
  ownerToolCount
) {

  ownerToolCount.textContent =
    String(
      ownerTools.querySelectorAll(
        ".owner-tool"
      ).length
    );

}


renderRequests();