/* ============================================================
   세무법인 다솔WM센터 제2본부 - 동작 스크립트
   ------------------------------------------------------------
   [비개발자 안내]
   이 파일은 "버튼을 누르면 무슨 일이 일어나는지"를 담당합니다.
   나중에 상담 폼을 실제 서비스에 연결할 때는
   맨 아래쪽 submitConsultForm() 함수 안만 바꾸면 됩니다.
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  /* ----------------------------------------------------------
     1) 스크롤하면 헤더를 흰색으로 바꾸고, '맨 위로' 버튼 표시
     ---------------------------------------------------------- */
  var header = document.getElementById('header');
  var toTop  = document.getElementById('toTop');
  var mobileBar = document.querySelector('.mobile-bar');
  var hero = document.querySelector('.hero');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('is-scrolled', y > 40);
    toTop.classList.toggle('is-visible', y > 600);

    // 모바일 하단 고정 바: 첫 화면을 지나야 올라옵니다.
    // (첫 화면에는 [간편 상담] [전화 연결] 두 개만 보이도록)
    var heroBottom = hero ? hero.offsetHeight - 120 : 400;
    mobileBar.classList.toggle('is-visible', y > heroBottom);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ----------------------------------------------------------
     2) 모바일 햄버거 메뉴 열기 / 닫기
     ---------------------------------------------------------- */
  var hamburger = document.getElementById('hamburger');
  var gnb = document.getElementById('gnb');

  function closeMenu() {
    gnb.classList.remove('is-open');
    hamburger.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    var willOpen = !gnb.classList.contains('is-open');
    gnb.classList.toggle('is-open', willOpen);
    hamburger.classList.toggle('is-open', willOpen);
    document.body.style.overflow = willOpen ? 'hidden' : '';
  });

  // 메뉴 안의 링크를 누르면 메뉴가 자동으로 닫히게
  gnb.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });

  // 창 크기를 PC로 키우면 메뉴 상태 초기화
  window.addEventListener('resize', function () {
    if (window.innerWidth > 768) closeMenu();
  });


  /* ----------------------------------------------------------
     3) 인사이트 탭 전환 (전문가 칼럼 / 해결 사례)
     ---------------------------------------------------------- */
  var tabs = document.querySelectorAll('.tab');
  var panels = document.querySelectorAll('.tab-panel');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-tab');

      tabs.forEach(function (t) { t.classList.remove('is-active'); });
      tab.classList.add('is-active');

      panels.forEach(function (p) {
        var isTarget = p.getAttribute('data-panel') === target;
        p.classList.toggle('is-active', isTarget);
        // 탭을 바꿨을 때도 카드가 보이도록 등장 상태로 만들어 줌
        if (isTarget) {
          p.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
        }
      });
    });
  });


  /* ----------------------------------------------------------
     4) 스크롤하면 요소가 아래에서 살짝 떠오르는 효과
     ---------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 80 + 'ms'; // 순차 등장
      io.observe(el);
    });

    // 메뉴 클릭으로 화면이 훌쩍 건너뛰었을 때 지나쳐 버린 요소가
    // 안 보인 채로 남지 않도록 보완 (이게 없으면 빈 화면처럼 보일 수 있음)
    var catchUp = function () {
      revealEls.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        if (el.getBoundingClientRect().bottom < window.innerHeight) {
          el.classList.add('is-in');
          io.unobserve(el);
        }
      });
    };
    window.addEventListener('scroll', catchUp, { passive: true });
    window.addEventListener('load', catchUp);
    catchUp();
  } else {
    // 아주 오래된 브라우저에서는 효과 없이 바로 표시
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }


  /* ----------------------------------------------------------
     5) 모달(팝업) 열기 / 닫기
     ---------------------------------------------------------- */
  var modal = document.getElementById('modal');
  var modalBody = document.getElementById('modalBody');

  function openModal(html) {
    modalBody.innerHTML = html;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  modal.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close')) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });


  /* ----------------------------------------------------------
     6) 개인정보처리방침 팝업
     ※ 문구를 바꾸려면 아래 PRIVACY_HTML 안의 글자만 수정하세요.
     ---------------------------------------------------------- */
  var PRIVACY_HTML =
    '<h4>개인정보 수집 및 이용 동의</h4>' +
    '<p>세무법인 다솔WM센터 제2본부는 상담 신청을 처리하기 위해 아래와 같이 개인정보를 수집·이용합니다.</p>' +
    '<ul>' +
      '<li><strong>수집 항목</strong> : 이름, 연락처, 문의 유형, 문의 내용</li>' +
      '<li><strong>수집 목적</strong> : 상담 신청 확인 및 상담 진행, 상담 결과 안내</li>' +
      '<li><strong>보유 기간</strong> : 상담 종료 후 1년 (관계 법령에 따른 보존 의무가 있는 경우 해당 기간)</li>' +
      '<li><strong>동의 거부 권리</strong> : 동의를 거부하실 수 있으며, 이 경우 온라인 상담 신청이 제한됩니다. (전화 상담은 가능)</li>' +
    '</ul>' +
    '<p style="font-size:13.5px;color:#8A93A0;">문의 : 02-2602-9602 / taxtax9602@naver.com</p>' +
    '<div class="modal__actions"><button type="button" class="btn btn--primary" data-close>확인</button></div>';

  ['privacyOpen', 'privacyOpen2'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', function () { openModal(PRIVACY_HTML); });
  });


  /* ----------------------------------------------------------
     7) 상담 신청 폼
     ---------------------------------------------------------- */
  var form = document.getElementById('consultForm');

  // 연락처 입력 시 자동으로 하이픈(-) 넣어주기
  var phoneInput = document.getElementById('cf-phone');
  phoneInput.addEventListener('input', function () {
    var v = phoneInput.value.replace(/[^0-9]/g, '').slice(0, 11);
    if (v.length < 4) {
      phoneInput.value = v;
    } else if (v.length < 8) {
      phoneInput.value = v.slice(0, 3) + '-' + v.slice(3);
    } else {
      phoneInput.value = v.slice(0, 3) + '-' + v.slice(3, 7) + '-' + v.slice(7);
    }
  });

  function markError(el, isError) {
    if (el.type === 'checkbox') {
      el.closest('.agree').classList.toggle('is-error', isError);
    } else {
      el.classList.toggle('is-error', isError);
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name    = document.getElementById('cf-name');
    var phone   = document.getElementById('cf-phone');
    var type    = document.getElementById('cf-type');
    var message = document.getElementById('cf-message');
    var agree   = document.getElementById('cf-agree');

    var firstInvalid = null;

    [[name, name.value.trim() === ''],
     [phone, phone.value.replace(/[^0-9]/g, '').length < 9],
     [type, type.value === ''],
     [agree, !agree.checked]
    ].forEach(function (pair) {
      var el = pair[0], invalid = pair[1];
      markError(el, invalid);
      if (invalid && !firstInvalid) firstInvalid = el;
    });

    if (firstInvalid) {
      var msg = '입력하지 않은 항목이 있습니다.';
      if (firstInvalid === agree) msg = '개인정보 수집 및 이용에 동의해 주셔야 신청할 수 있습니다.';
      else if (firstInvalid === phone && phone.value.trim() !== '') msg = '연락처를 정확히 입력해 주세요.';
      openModal(
        '<h4>확인이 필요합니다</h4>' +
        '<p>' + msg + '</p>' +
        '<div class="modal__actions"><button type="button" class="btn btn--primary" data-close>확인</button></div>'
      );
      firstInvalid.focus({ preventScroll: true });
      return;
    }

    submitConsultForm({
      name: name.value.trim(),
      phone: phone.value.trim(),
      type: type.value,
      message: message.value.trim()
    });
  });


  /* ============================================================
     ★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★
     여기가 "상담 신청 버튼을 눌렀을 때" 실제로 하는 일입니다.

     [지금 - 1단계]
       서버가 없기 때문에, 신청 내용을 정리해서 보여주고
       "전화 걸기" 또는 "이메일로 보내기"를 안내합니다.
       (내용이 어디로도 사라지지 않도록 확실히 전달되는 방식)

     [나중에 - 2단계, 실제 폼 서비스 연결]
       Formspree 같은 무료 서비스에 가입해 주소를 받으면
       아래 함수 내용을 이렇게만 바꾸면 끝납니다.

         function submitConsultForm(data) {
           fetch('https://formspree.io/f/받은주소', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify(data)
           })
           .then(function () { openModal('<h4>접수되었습니다</h4><p>확인 후 연락드리겠습니다.</p>'); form.reset(); })
           .catch(function () { openModal('<h4>전송 실패</h4><p>02-2602-9602 로 전화 부탁드립니다.</p>'); });
         }

     ★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★★
     ============================================================ */
  function submitConsultForm(data) {

    // 이메일로 보낼 내용 만들기
    var mailSubject = '[홈페이지 상담신청] ' + data.name + ' / ' + data.type;
    var mailBody =
      '성함 : ' + data.name + '\n' +
      '연락처 : ' + data.phone + '\n' +
      '문의 유형 : ' + data.type + '\n' +
      '문의 내용 : \n' + (data.message || '(작성하지 않음)') + '\n\n' +
      '─────────────────\n' +
      '세무법인 다솔WM센터 제2본부 홈페이지에서 발송';

    var mailto = 'mailto:taxtax9602@naver.com'
      + '?subject=' + encodeURIComponent(mailSubject)
      + '&body=' + encodeURIComponent(mailBody);

    openModal(
      '<h4>입력 내용을 확인해 주세요</h4>' +
      '<dl class="modal__summary">' +
        '<div><dt>성함</dt><dd>' + escapeHtml(data.name) + '</dd></div>' +
        '<div><dt>연락처</dt><dd>' + escapeHtml(data.phone) + '</dd></div>' +
        '<div><dt>문의유형</dt><dd>' + escapeHtml(data.type) + '</dd></div>' +
      '</dl>' +
      '<p>아래 방법 중 편하신 쪽으로 연결해 드립니다. 통화가 가장 빠릅니다.</p>' +
      '<div class="modal__actions">' +
        '<a href="tel:0226029602" class="btn btn--primary">☎ 바로 전화 연결</a>' +
        '<a href="' + mailto + '" class="btn btn--primary">이메일로 보내기</a>' +
      '</div>' +
      '<p style="font-size:13px;color:#8A93A0;margin-top:14px;margin-bottom:0;">' +
      '※ [이메일로 보내기]를 누르면 입력하신 내용이 자동으로 채워진 메일 창이 열립니다.</p>'
    );
  }

  // 입력값에 특수문자가 있어도 화면이 깨지지 않도록 처리
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

});
