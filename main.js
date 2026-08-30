/* =========================================================
   NEXUM AI
   main.js
   ---------------------------------------------------------
   역할
   1. 기존 운영본 script.js 정상 로드
   2. 기존 사이트 기능 유지
   3. CONTACT 폼을 실제 Supabase 문의 접수 방식으로 전환
   4. contact_inquiries 테이블에 문의 저장
   5. AI TOOLS 5개를 실제 Custom GPT와 연결
   ========================================================= */

(() => {
  "use strict";

  /* =======================================================
     SUPABASE CONFIG
     Publishable key는 브라우저 공개용 키입니다.
     Secret / service_role 키는 절대 이 파일에 넣지 않습니다.
     ======================================================= */

  const SUPABASE_URL =
    "https://vzxgkmuqmzxhecevfhqb.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_lmFvgPp2G6OE1opGLVZWIQ_2Winz4kx";

  const CONTACT_TABLE =
    "contact_inquiries";

  const CONTACT_ENDPOINT =
    `${SUPABASE_URL}/rest/v1/${CONTACT_TABLE}`;

  const LEGACY_SCRIPT_PATH =
    "./script.js";

  const SUBMIT_COOLDOWN_MS =
    10000;


  /* =======================================================
     AI TOOLS
     ======================================================= */

  const TOOL_URLS = {
    "개인 문체 분석 글쓰기":
      "https://chatgpt.com/g/g-6a9334cd25e0819189f694cca62aa6fc-gaein-munce-bunseog-geulsseugi-bos",

    "실시간 AI 쇼츠 기획":
      "https://chatgpt.com/g/g-6a931f016be0819181c6828137ec94dd-silsigan-ai-syoceu-gihoeg-bos",

    "AI 글→영상 기획":
      "https://chatgpt.com/g/g-6a93a6da75e88191a5a0bf2e778c9b1f-ai-geul-yeongsang-gihoeg-bos",

    "YouTube 영상 분석":
      "https://chatgpt.com/g/g-6a92f89e67248191863565dd1e5b98e9-yutyubeu-yeongsang-bunseog-bos",

    "Instagram 캡션 자동생성":
      "https://chatgpt.com/g/g-6a91c8b2feb48191a525889d051afe35-inseuta-kaebsyeon-jadongsaengseong-bos"
  };


  /* =======================================================
     STATE
     ======================================================= */

  let contactInitialized = false;
  let isSubmitting = false;
  let lastSubmitAt = 0;
  let toolLinksInitialized = false;


  /* =======================================================
     START
     ======================================================= */

  function start() {
    loadExistingSiteScript()
      .then(() => {
        initializeSupabaseContact();
        initializeToolLinks();
      })
      .catch((error) => {
        console.error(
          "[NEXUM AI] 기존 script.js 로드 실패:",
          error
        );

        /*
         * 기존 JS에 문제가 있어도
         * CONTACT와 AI TOOLS는 독립적으로 동작하도록 합니다.
         */
        initializeSupabaseContact();
        initializeToolLinks();
      });
  }


  /* =======================================================
     LOAD EXISTING script.js
     ======================================================= */

  function loadExistingSiteScript() {
    return new Promise((resolve, reject) => {
      const alreadyLoaded =
        document.querySelector(
          'script[data-nexum-existing-script="true"]'
        );

      if (alreadyLoaded) {
        resolve();
        return;
      }

      const script =
        document.createElement("script");

      script.src =
        LEGACY_SCRIPT_PATH;

      script.async =
        false;

      script.dataset.nexumExistingScript =
        "true";

      script.addEventListener(
        "load",
        () => {
          resolve();
        },
        { once: true }
      );

      script.addEventListener(
        "error",
        () => {
          reject(
            new Error(
              `${LEGACY_SCRIPT_PATH} 파일을 불러오지 못했습니다.`
            )
          );
        },
        { once: true }
      );

      document.body.appendChild(
        script
      );
    });
  }


  /* =======================================================
     AI TOOLS
     ======================================================= */

  function initializeToolLinks() {
    if (toolLinksInitialized) {
      return;
    }

    toolLinksInitialized =
      true;

    /*
     * 기존 script.js에 있는
     * .js-tool-detail 클릭 이벤트보다 먼저 처리합니다.
     *
     * capture 단계에서 실제 GPT 링크를 가로채므로
     * 기존 상세 모달이나 브리프 동작과 충돌하지 않습니다.
     */
    document.addEventListener(
      "click",
      handleToolClick,
      true
    );
  }


  function handleToolClick(event) {
    const button =
      event.target.closest(
        ".js-tool-detail"
      );

    if (!button) {
      return;
    }

    const toolName =
      String(
        button.dataset.tool || ""
      ).trim();

    const targetUrl =
      TOOL_URLS[toolName];

    /*
     * 등록되지 않은 버튼은
     * 기존 사이트 동작을 그대로 유지합니다.
     */
    if (!targetUrl) {
      return;
    }

    /*
     * 기존 script.js의 클릭 이벤트 실행을 막습니다.
     */
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    /*
     * 실제 Custom GPT를 새 탭으로 엽니다.
     */
    window.open(
      targetUrl,
      "_blank",
      "noopener,noreferrer"
    );
  }


  /* =======================================================
     CONTACT INITIALIZATION
     ======================================================= */

  function initializeSupabaseContact() {
    if (contactInitialized) {
      return;
    }

    const contactDialog =
      document.getElementById(
        "contactDialog"
      );

    const oldContactForm =
      document.getElementById(
        "contactForm"
      );

    if (
      !contactDialog ||
      !oldContactForm
    ) {
      console.warn(
        "[NEXUM AI] CONTACT 영역을 찾지 못했습니다."
      );

      return;
    }

    contactInitialized =
      true;

    updateContactDialogCopy(
      contactDialog
    );

    const newContactForm =
      createContactForm();

    /*
     * 기존 script.js가 기존 폼에 등록한
     * "문의 브리프 만들기" submit 이벤트까지
     * 완전히 제거하기 위해 폼 요소 자체를 교체합니다.
     */
    oldContactForm.replaceWith(
      newContactForm
    );

    hideLegacyContactResult(
      contactDialog
    );

    bindContactForm(
      newContactForm
    );
  }


  /* =======================================================
     CONTACT TEXT
     ======================================================= */

  function updateContactDialogCopy(
    contactDialog
  ) {
    const heading =
      contactDialog.querySelector(
        "h2"
      );

    const description =
      contactDialog.querySelector(
        ".modal-description"
      );

    if (heading) {
      heading.innerHTML = `
        프로젝트와 협업에 대해
        <span>문의해주세요.</span>
      `;
    }

    if (description) {
      description.textContent =
        "문의 내용을 남겨주시면 확인할 수 있도록 안전하게 접수됩니다.";
    }
  }


  /* =======================================================
     CREATE CONTACT FORM
     ======================================================= */

  function createContactForm() {
    const form =
      document.createElement(
        "form"
      );

    form.className =
      "contact-form";

    form.id =
      "contactForm";

    form.noValidate =
      false;

    form.innerHTML = `
      <label>
        <span>이름</span>

        <input
          type="text"
          name="name"
          autocomplete="name"
          maxlength="80"
          required
          placeholder="이름을 입력해주세요."
        >
      </label>


      <label>
        <span>회사 · 브랜드</span>

        <input
          type="text"
          name="company"
          autocomplete="organization"
          maxlength="120"
          placeholder="회사 또는 브랜드명을 입력해주세요."
        >
      </label>


      <label>
        <span>이메일</span>

        <input
          type="email"
          name="email"
          autocomplete="email"
          inputmode="email"
          maxlength="200"
          required
          placeholder="example@email.com"
        >
      </label>


      <label>
        <span>연락처</span>

        <input
          type="tel"
          name="phone"
          autocomplete="tel"
          inputmode="tel"
          maxlength="40"
          placeholder="연락 가능한 번호를 입력해주세요."
        >
      </label>


      <label>
        <span>문의 내용</span>

        <textarea
          name="message"
          rows="6"
          maxlength="3000"
          required
          placeholder="프로젝트, 제작, 협업 등 문의 내용을 입력해주세요."
        ></textarea>
      </label>


      <div
        aria-hidden="true"
        style="
          position:absolute;
          width:1px;
          height:1px;
          overflow:hidden;
          clip:rect(0 0 0 0);
          clip-path:inset(50%);
          white-space:nowrap;
        "
      >
        <label>
          Website

          <input
            type="text"
            name="website"
            tabindex="-1"
            autocomplete="off"
          >
        </label>
      </div>


      <button
        type="submit"
        class="button button-primary"
        id="contactSubmitButton"
      >
        문의 보내기
        <span aria-hidden="true">↗</span>
      </button>


      <p
        id="contactStatus"
        role="status"
        aria-live="polite"
        style="
          min-height:1.5em;
          margin:14px 0 0;
          font-size:14px;
          line-height:1.6;
        "
      ></p>
    `;

    return form;
  }


  /* =======================================================
     REMOVE LEGACY RESULT UI
     ======================================================= */

  function hideLegacyContactResult(
    contactDialog
  ) {
    const result =
      contactDialog.querySelector(
        "#contactResult"
      );

    if (result) {
      result.hidden =
        true;

      result.style.display =
        "none";
    }
  }


  /* =======================================================
     CONTACT EVENTS
     ======================================================= */

  function bindContactForm(
    form
  ) {
    form.addEventListener(
      "submit",
      async (event) => {
        event.preventDefault();

        if (isSubmitting) {
          return;
        }

        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        const formData =
          new FormData(
            form
          );

        /*
         * 기본적인 봇 방지용 honeypot.
         * 일반 사용자는 보이지 않는 필드입니다.
         */
        const honeypot =
          cleanText(
            formData.get(
              "website"
            )
          );

        if (honeypot) {
          showContactSuccess(
            form,
            "문의가 접수되었습니다."
          );

          form.reset();

          return;
        }

        const now =
          Date.now();

        if (
          now - lastSubmitAt <
          SUBMIT_COOLDOWN_MS
        ) {
          showContactStatus(
            form,
            "잠시 후 다시 시도해주세요.",
            "error"
          );

          return;
        }

        const payload =
          buildContactPayload(
            formData
          );

        if (
          !payload.name ||
          !payload.email ||
          !payload.message
        ) {
          showContactStatus(
            form,
            "이름, 이메일, 문의 내용을 확인해주세요.",
            "error"
          );

          return;
        }

        if (
          !isValidEmail(
            payload.email
          )
        ) {
          showContactStatus(
            form,
            "이메일 주소를 확인해주세요.",
            "error"
          );

          return;
        }

        try {
          setSubmittingState(
            form,
            true
          );

          showContactStatus(
            form,
            "문의 내용을 전송하고 있습니다.",
            "loading"
          );

          await insertContactInquiry(
            payload
          );

          lastSubmitAt =
            Date.now();

          form.reset();

          showContactSuccess(
            form,
            "문의가 정상적으로 접수되었습니다. 감사합니다."
          );
        } catch (error) {
          console.error(
            "[NEXUM AI] 문의 저장 실패:",
            error
          );

          showContactStatus(
            form,
            "문의 전송 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.",
            "error"
          );
        } finally {
          setSubmittingState(
            form,
            false
          );
        }
      }
    );
  }


  /* =======================================================
     PAYLOAD
     ======================================================= */

  function buildContactPayload(
    formData
  ) {
    return {
      name:
        cleanText(
          formData.get(
            "name"
          )
        ),

      company:
        cleanText(
          formData.get(
            "company"
          )
        ),

      email:
        cleanText(
          formData.get(
            "email"
          )
        ).toLowerCase(),

      phone:
        cleanText(
          formData.get(
            "phone"
          )
        ),

      message:
        cleanText(
          formData.get(
            "message"
          )
        )
    };
  }


  /* =======================================================
     SUPABASE INSERT
     ======================================================= */

  async function insertContactInquiry(
    payload
  ) {
    const response =
      await fetch(
        CONTACT_ENDPOINT,
        {
          method:
            "POST",

          headers: {
            "apikey":
              SUPABASE_KEY,

            "Content-Type":
              "application/json",

            /*
             * INSERT 후 데이터를 다시 SELECT하지 않습니다.
             * 현재 RLS가 익명 INSERT만 허용하는 구조에서도
             * 정상 동작하도록 최소 응답만 요청합니다.
             */
            "Prefer":
              "return=minimal"
          },

          body:
            JSON.stringify(
              payload
            )
        }
      );

    if (!response.ok) {
      let errorMessage =
        `Supabase request failed: ${response.status}`;

      try {
        const responseText =
          await response.text();

        if (responseText) {
          errorMessage +=
            ` ${responseText}`;
        }
      } catch (_) {
        /*
         * 오류 응답 본문을 읽지 못해도
         * HTTP 상태 코드로 실패 처리합니다.
         */
      }

      throw new Error(
        errorMessage
      );
    }

    return true;
  }


  /* =======================================================
     SUBMIT STATE
     ======================================================= */

  function setSubmittingState(
    form,
    submitting
  ) {
    isSubmitting =
      submitting;

    const submitButton =
      form.querySelector(
        "#contactSubmitButton"
      );

    const controls =
      form.querySelectorAll(
        "input, textarea, button"
      );

    controls.forEach(
      (control) => {
        control.disabled =
          submitting;
      }
    );

    if (!submitButton) {
      return;
    }

    if (submitting) {
      submitButton.dataset.originalText =
        submitButton.innerHTML;

      submitButton.textContent =
        "전송 중...";
    } else {
      submitButton.innerHTML =
        submitButton.dataset.originalText ||
        `
          문의 보내기
          <span aria-hidden="true">↗</span>
        `;
    }
  }


  /* =======================================================
     STATUS UI
     ======================================================= */

  function showContactStatus(
    form,
    message,
    type = "normal"
  ) {
    const status =
      form.querySelector(
        "#contactStatus"
      );

    if (!status) {
      return;
    }

    status.textContent =
      message;

    switch (type) {
      case "error":
        status.style.color =
          "#ff8d9b";
        break;

      case "success":
        status.style.color =
          "#b8f5d0";
        break;

      case "loading":
        status.style.color =
          "#c8c8d4";
        break;

      default:
        status.style.color =
          "";
        break;
    }
  }


  function showContactSuccess(
    form,
    message
  ) {
    showContactStatus(
      form,
      message,
      "success"
    );
  }


  /* =======================================================
     HELPERS
     ======================================================= */

  function cleanText(
    value
  ) {
    if (
      value === null ||
      value === undefined
    ) {
      return "";
    }

    return String(
      value
    )
      .replace(
        /\u0000/g,
        ""
      )
      .trim();
  }


  function isValidEmail(
    email
  ) {
    /*
     * 과도하게 제한적인 이메일 정규식을 사용하지 않습니다.
     * 기본적인 구조만 검사하고 브라우저의 type=email 검증과
     * 함께 사용합니다.
     */
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
      email
    );
  }


  /* =======================================================
     EXECUTE
     ======================================================= */

  if (
    document.readyState ===
    "loading"
  ) {
    document.addEventListener(
      "DOMContentLoaded",
      start,
      { once: true }
    );
  } else {
    start();
  }

})();
