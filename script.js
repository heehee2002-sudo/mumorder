(function () {
  'use strict';

  /* 1. Sticky Header Scroll State */
  const header = document.getElementById('siteHeader');
  const onScrollHeader = () => {
    if (window.scrollY > 24) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  /* 2. Mobile Hamburger Drawer */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const iconMenu = document.getElementById('iconMenu');
  const iconClose = document.getElementById('iconClose');

  const setMenuOpen = (isOpen) => {
    mobileDrawer.classList.toggle('open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
    iconMenu.style.display = isOpen ? 'none' : 'block';
    iconClose.style.display = isOpen ? 'block' : 'none';
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = mobileDrawer.classList.contains('open');
    setMenuOpen(!isOpen);
  });

  document.querySelectorAll('.mobile-nav-link').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && mobileDrawer.classList.contains('open')) {
      setMenuOpen(false);
    }
  });

  /* 3. Active Section Highlight in Nav */
  const navLinks = document.querySelectorAll('.nav-links a');
  const trackedIds = ['products', 'cases', 'strengths', 'contact', 'location'];
  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 140;
    let current = '';
    trackedIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) {
        current = id;
      }
    });
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  };
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  /* 4. Subtle Scroll Reveal (Bulletproof for anchor jumps & fast scroll) */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const revealVisibleNow = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach((el) => {
      if (el.classList.contains('visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh + 80) {
        el.classList.add('visible');
      }
    });
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 60px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  window.addEventListener('scroll', revealVisibleNow, { passive: true });
  window.addEventListener('hashchange', revealVisibleNow);
  revealVisibleNow();

  /* 5. Product CTA Pre-fills Inquiry Field */
  const inquiryField = document.getElementById('inquiry');
  document.querySelectorAll('[data-select-product]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const modelName = btn.getAttribute('data-select-product');
      if (inquiryField && !inquiryField.value.includes(modelName)) {
        const prefix = '[' + modelName + ' 문의] ';
        inquiryField.value = prefix + inquiryField.value;
      }
    });
  });

  /* 6. Office Map Tab Switcher */
  const offices = {
    hq: {
      title: '주식회사 로운씨앤씨 본점 위치 지도',
      embed: 'https://maps.google.com/maps?q=%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C%20%EA%B0%95%EC%84%9C%EA%B5%AC%20%ED%99%94%EA%B3%A1%EB%A1%9C%20429&hl=ko&z=16&output=embed'
    },
    incheon: {
      title: '주식회사 로운씨앤씨 인천사무실 위치 지도',
      embed: 'https://maps.google.com/maps?q=%EC%9D%B8%EC%B2%9C%EA%B4%91%EC%97%AD%EC%8B%9C%20%EA%B3%84%EC%96%91%EA%B5%AC%20%EA%B2%BD%EB%AA%85%EB%8C%80%EB%A1%9C%201058&hl=ko&z=16&output=embed'
    }
  };

  const locTabs = document.querySelectorAll('.loc-tab');
  const mapFrame = document.getElementById('officeMapFrame');
  const addressCards = document.querySelectorAll('[data-office-card]');

  const selectOffice = (key) => {
    const info = offices[key];
    if (!info) return;
    locTabs.forEach((tab) => {
      const isMatch = tab.getAttribute('data-office') === key;
      tab.classList.toggle('active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
    addressCards.forEach((card) => {
      card.classList.toggle('active', card.getAttribute('data-office-card') === key);
    });
    mapFrame.title = info.title;
    if (mapFrame.src !== info.embed) {
      mapFrame.src = info.embed;
    }
  };

  locTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectOffice(tab.getAttribute('data-office')));
  });

  /* 7. Consultation Form Handling */
  const consultForm = document.getElementById('consultForm');
  const formFeedback = document.getElementById('formFeedback');

  consultForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const company = document.getElementById('companyName').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const time = document.getElementById('preferredTime').value.trim() || '미입력';
    const message = document.getElementById('inquiry').value.trim() || '미입력';

    if (!company || !phone) {
      formFeedback.innerHTML = '<strong>업체명</strong>과 <strong>연락처</strong>를 입력해 주세요.';
      formFeedback.classList.add('show');
      if (!company) document.getElementById('companyName').focus();
      else document.getElementById('phone').focus();
      return;
    }

    const subject = encodeURIComponent('[로운씨앤씨 간편 견적 상담] ' + company);
    const bodyText =
      '업체명: ' + company + '\n' +
      '연락처: ' + phone + '\n' +
      '상담가능시간: ' + time + '\n' +
      '문의사항:\n' + message;
    const mailtoHref = 'mailto:tinhu@naver.com?subject=' + subject + '&body=' + encodeURIComponent(bodyText);

    formFeedback.innerHTML =
      '<strong>상담 신청 내용이 준비되었습니다.</strong><br />' +
      '아래 버튼으로 담당자 이메일(tinhu@naver.com)에 바로 발송하시거나 대표번호(032-202-3500)로 즉시 연결하실 수 있습니다.' +
      '<div class="form-feedback-actions">' +
        '<a href="' + mailtoHref + '" class="btn-primary" style="background:#10419B;color:#fff;text-decoration:none;">이메일로 바로 보내기</a>' +
        '<a href="tel:032-202-3500" style="background:#0A1128;color:#fff;text-decoration:none;">032-202-3500 전화 연결</a>' +
        '<button type="button" id="copyInquiryBtn" style="background:#F4F7FB;color:#0A1128;border:1px solid #D5DFEE;">문의 내용 복사</button>' +
      '</div>';
    formFeedback.classList.add('show');

    const copyBtn = document.getElementById('copyInquiryBtn');
    if (copyBtn && navigator.clipboard) {
      copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(bodyText).then(() => {
          copyBtn.textContent = '복사 완료';
        });
      });
    }
  });

  /* 8. KakaoTalk Modal */
  const kakaoModal = document.getElementById('kakaoModal');
  const kakaoConsultBtn = document.getElementById('kakaoConsultBtn');
  const closeKakaoModal = document.getElementById('closeKakaoModal');

  const setModalOpen = (isOpen) => {
    kakaoModal.classList.toggle('open', isOpen);
    kakaoModal.setAttribute('aria-hidden', String(!isOpen));
  };

  kakaoConsultBtn.addEventListener('click', () => setModalOpen(true));
  closeKakaoModal.addEventListener('click', () => setModalOpen(false));
  kakaoModal.addEventListener('click', (e) => {
    if (e.target === kakaoModal) setModalOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && kakaoModal.classList.contains('open')) {
      setModalOpen(false);
    }
  });

  /* 9. Live 3D Hologram Sign Preview Simulator */
  const simCanvas = document.getElementById('simCanvas');
  const simBaseImg = document.getElementById('simBaseImg');
  const simBadgeText = document.getElementById('simBadgeText');
  const simMainInput = document.getElementById('simMainText');
  const simSubInput = document.getElementById('simSubText');
  const simScaleInput = document.getElementById('simScale');
  const simScaleVal = document.getElementById('simScaleVal');
  const simApplyConsult = document.getElementById('simApplyConsult');

  if (simCanvas && simCanvas.getContext) {
    const ctx = simCanvas.getContext('2d');
    const W = simCanvas.width;
    const H = simCanvas.height;

    const simModes = {
      projecting: {
        label: '돌출형 3D 홀로그램 간판',
        badge: '돌출형 · 실시간 미리보기',
        img: 'images/sim-projecting.jpg',
        cx: 0.5015, cy: 0.5024, rx: 0.2075, ry: 0.3735,
        tiltY: -0.10, scaleX: 0.89
      },
      stand: {
        label: '입간판형 3D 홀로그램 간판',
        badge: '입간판형 · 실시간 미리보기',
        img: 'images/sim-stand.jpg',
        cx: 0.5522, cy: 0.3219, rx: 0.1421, ry: 0.2359,
        tiltY: -0.02, scaleX: 0.96
      }
    };

    const simPalettes = {
      cyan:   { core: '#F4FDFF', bright: '#4CE8FF', mid: '#1B8CFF', deep: '#0E3EA8', rgb: '40, 216, 255' },
      royal:  { core: '#F2F7FF', bright: '#7AB4FF', mid: '#2563EB', deep: '#10419B', rgb: '77, 148, 255' },
      gold:   { core: '#FFFDF0', bright: '#FFD966', mid: '#F59E0B', deep: '#B45309', rgb: '255, 209, 102' },
      violet: { core: '#FCF5FF', bright: '#DF9BFF', mid: '#9333EA', deep: '#5B21B6', rgb: '192, 132, 252' }
    };

    let activeMode = 'projecting';
    let activeColor = 'cyan';
    let textScale = 1.0;

    // Food & custom image state
    const foodButtons = Array.from(document.querySelectorAll('.sim-food-item'));
    const foodNoneBtn = document.getElementById('simFoodNoneBtn');
    const uploadTrigger = document.getElementById('simUploadTrigger');
    const uploadInput = document.getElementById('simUploadInput');
    const foodImageCache = {};

    let activeFoodId = 'kalguksu';
    let activeFoodLabel = '칼국수';
    let activeImageObj = null;
    let activeImageIsCustom = false;
    let userEditedText = false;

    function loadFoodImage(id, src) {
      if (foodImageCache[id]) {
        activeImageObj = foodImageCache[id];
        return;
      }
      const img = new Image();
      img.onload = () => {
        foodImageCache[id] = img;
        if (activeFoodId === id && !activeImageIsCustom) {
          activeImageObj = img;
        }
      };
      img.src = src;
    }

    // Preload initial selected food immediately & warm-cache remaining 9
    foodButtons.forEach((btn) => {
      const id = btn.getAttribute('data-food-id');
      const src = btn.getAttribute('data-food-src');
      const img = new Image();
      img.onload = () => {
        foodImageCache[id] = img;
        if (activeFoodId === id && !activeImageIsCustom) {
          activeImageObj = img;
        }
      };
      img.src = src;
    });

    simMainInput.addEventListener('input', () => { userEditedText = true; });
    simSubInput.addEventListener('input', () => { userEditedText = true; });

    // Pre-seeded floating hologram particles inside unit circle
    const particles = Array.from({ length: 30 }, (_, i) => ({
      angle: (i * 2.39996) % (Math.PI * 2),
      dist: 0.18 + ((i * 37) % 72) / 100,
      yPhase: (i * 0.43) % 1,
      speed: 0.12 + ((i * 19) % 16) / 100,
      size: 1.4 + (i % 3) * 0.9
    }));

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let startTime = performance.now();

    function fitFontSize(text, maxW, baseSize, weight) {
      let size = baseSize;
      ctx.font = weight + ' ' + size + 'px "Pretendard Variable", "Pretendard", "Malgun Gothic", sans-serif';
      const measured = ctx.measureText(text).width;
      if (measured > maxW && measured > 0) {
        size = Math.max(14, Math.floor(size * (maxW / measured)));
      }
      return size;
    }

    function drawHologramFrame(now) {
      const t = prefersReduced ? 0.6 : (now - startTime) * 0.001;
      const m = simModes[activeMode];
      const pal = simPalettes[activeColor];
      const cx = m.cx * W;
      const cy = m.cy * H;
      const rx = m.rx * W;
      const ry = m.ry * H;

      ctx.clearRect(0, 0, W, H);
      ctx.save();

      // Clip strictly inside the circular dark optical glass dome
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.965, ry * 0.965, 0, 0, Math.PI * 2);
      ctx.clip();

      // 1. Ambient holographic interior glow
      const bgGlow = ctx.createRadialGradient(cx, cy, rx * 0.05, cx, cy, ry * 0.95);
      bgGlow.addColorStop(0, 'rgba(' + pal.rgb + ', 0.24)');
      bgGlow.addColorStop(0.58, 'rgba(' + pal.rgb + ', 0.08)');
      bgGlow.addColorStop(1, 'rgba(4, 9, 24, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

      // 2. Crisp holographic outer rim ring
      ctx.save();
      ctx.strokeStyle = 'rgba(' + pal.rgb + ', 0.62)';
      ctx.lineWidth = Math.max(2, rx * 0.012);
      ctx.shadowColor = pal.bright;
      ctx.shadowBlur = rx * 0.08;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.89, ry * 0.89, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(' + pal.rgb + ', 0.25)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -t * 24;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 3. Volumetric projection pedestal & upward light cone at bottom of dome
      const pedY = cy + ry * 0.56;
      const pedRx = rx * 0.52;
      const pedRy = ry * 0.095;

      const beamGrad = ctx.createLinearGradient(cx, pedY, cx, cy - ry * 0.42);
      beamGrad.addColorStop(0, 'rgba(' + pal.rgb + ', 0.44)');
      beamGrad.addColorStop(0.45, 'rgba(' + pal.rgb + ', 0.14)');
      beamGrad.addColorStop(1, 'rgba(' + pal.rgb + ', 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(cx - pedRx * 0.65, pedY);
      ctx.lineTo(cx - rx * 0.74, cy - ry * 0.34);
      ctx.lineTo(cx + rx * 0.74, cy - ry * 0.34);
      ctx.lineTo(cx + pedRx * 0.65, pedY);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.shadowColor = pal.bright;
      ctx.shadowBlur = 16;
      [1.0, 0.72, 0.44].forEach((ratio, idx) => {
        ctx.strokeStyle = idx === 0
          ? 'rgba(' + pal.rgb + ', 0.85)'
          : 'rgba(' + pal.rgb + ', ' + (0.6 - idx * 0.15) + ')';
        ctx.lineWidth = idx === 0 ? 2.6 : 1.7;
        ctx.beginPath();
        ctx.ellipse(cx, pedY, pedRx * ratio, pedRy * ratio, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      const coreGlow = ctx.createRadialGradient(cx, pedY, 1, cx, pedY, pedRx * 0.42);
      coreGlow.addColorStop(0, 'rgba(255,255,255,0.92)');
      coreGlow.addColorStop(0.35, 'rgba(' + pal.rgb + ', 0.55)');
      coreGlow.addColorStop(1, 'rgba(' + pal.rgb + ', 0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.ellipse(cx, pedY, pedRx * 0.45, pedRy * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Floating glowing hologram dust particles
      particles.forEach((p) => {
        const prog = (p.yPhase + t * p.speed) % 1;
        const px = cx + Math.cos(p.angle + t * 0.25) * rx * p.dist * 0.82;
        const py = (cy + ry * 0.56) - prog * (ry * 1.22);
        const alpha = Math.sin(prog * Math.PI) * 0.72;
        ctx.fillStyle = 'rgba(' + pal.rgb + ', ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(px, py, p.size * (rx / 240), 0, Math.PI * 2);
        ctx.fill();
      });

      // 5. Real-Time 3D Food Image + Extruded Perspective Typography
      const rawMain = (simMainInput.value || '').trim();
      const rawSub = (simSubInput.value || '').trim();
      const hasText = Boolean(rawMain || rawSub);
      const hasImage = Boolean(activeImageObj && activeImageObj.complete && activeImageObj.naturalWidth > 0);
      const floatOffset = Math.sin(t * 2.1) * (ry * 0.018);

      // 5A. Render Floating 3D Food / Uploaded Photo
      if (hasImage) {
        ctx.save();
        const imgCenterY = hasText ? (cy - ry * 0.19 + floatOffset) : (cy - ry * 0.03 + floatOffset);
        const baseImgDiam = hasText ? (rx * 1.12 * textScale) : (rx * 1.48 * textScale);
        const maxDiam = Math.min(rx * 1.56, ry * 1.38);
        const drawDiam = Math.min(baseImgDiam, maxDiam);

        ctx.translate(cx, imgCenterY);
        ctx.transform(m.scaleX, m.tiltY * 0.75, 0, 1, 0, 0);

        // Radiant holographic halo behind floating dish
        const dishHalo = ctx.createRadialGradient(0, 0, drawDiam * 0.08, 0, 0, drawDiam * 0.62);
        dishHalo.addColorStop(0, 'rgba(' + pal.rgb + ', 0.34)');
        dishHalo.addColorStop(0.65, 'rgba(' + pal.rgb + ', 0.08)');
        dishHalo.addColorStop(1, 'rgba(' + pal.rgb + ', 0)');
        ctx.fillStyle = dishHalo;
        ctx.beginPath();
        ctx.arc(0, 0, drawDiam * 0.62, 0, Math.PI * 2);
        ctx.fill();

        if (activeImageIsCustom) {
          // Clip custom uploaded smartphone/logo photo neatly inside a glowing circular medallion
          const r = drawDiam * 0.44;
          ctx.save();
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.clip();
          const iw = activeImageObj.naturalWidth;
          const ih = activeImageObj.naturalHeight;
          const coverScale = Math.max((r * 2) / iw, (r * 2) / ih);
          ctx.drawImage(activeImageObj, -iw * coverScale / 2, -ih * coverScale / 2, iw * coverScale, ih * coverScale);
          ctx.restore();

          ctx.save();
          ctx.shadowColor = pal.bright;
          ctx.shadowBlur = 18;
          ctx.strokeStyle = pal.bright;
          ctx.lineWidth = Math.max(2, rx * 0.012);
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else {
          // Transparent studio food cutout with crisp neon hologram rim glow
          ctx.shadowColor = pal.bright;
          ctx.shadowBlur = 22;
          ctx.drawImage(activeImageObj, -drawDiam / 2, -drawDiam / 2, drawDiam, drawDiam);
        }
        ctx.restore();
      }

      // 5B. Render Real-Time 3D Hologram Typography
      const displayMain = rawMain || (!hasImage ? '문구를 입력해 주세요' : '');
      if (displayMain || rawSub) {
        ctx.save();
        const textBaseY = hasImage
          ? (cy + ry * 0.28 + floatOffset * 0.55)
          : (cy - ry * 0.04 + floatOffset);
        ctx.translate(cx, textBaseY);
        ctx.transform(m.scaleX, m.tiltY, 0, 1, 0, 0);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const maxTextW = hasImage ? (rx * 1.44) : (rx * 1.54);
        const mainFactor = hasImage ? 0.255 : 0.36;
        const subFactor = hasImage ? 0.115 : 0.145;

        let mainSize = 0;
        let mainY = 0;

        if (displayMain) {
          const baseMainSize = Math.round(rx * mainFactor * textScale);
          mainSize = fitFontSize(displayMain, maxTextW, baseMainSize, '900');
          mainY = rawSub ? -mainSize * 0.24 : 0;

          ctx.font = '900 ' + mainSize + 'px "Pretendard Variable", "Pretendard", "Malgun Gothic", sans-serif';
          const depthSteps = 5;
          for (let d = depthSteps; d >= 1; d--) {
            ctx.fillStyle = d === depthSteps ? pal.deep : 'rgba(' + pal.rgb + ', ' + (0.24 + (depthSteps - d) * 0.08) + ')';
            ctx.shadowColor = pal.mid;
            ctx.shadowBlur = d === depthSteps ? 24 : 0;
            ctx.fillText(displayMain, d * 1.8, mainY + d * 1.4);
          }

          ctx.shadowColor = pal.bright;
          ctx.shadowBlur = 22;
          ctx.strokeStyle = pal.bright;
          ctx.lineWidth = Math.max(1.4, mainSize * 0.032);
          ctx.strokeText(displayMain, 0, mainY);

          const textGrad = ctx.createLinearGradient(0, mainY - mainSize * 0.55, 0, mainY + mainSize * 0.55);
          textGrad.addColorStop(0, '#FFFFFF');
          textGrad.addColorStop(0.55, pal.core);
          textGrad.addColorStop(1, pal.bright);
          ctx.fillStyle = textGrad;
          ctx.fillText(displayMain, 0, mainY);
        }

        if (rawSub) {
          const baseSubSize = Math.round(rx * subFactor * textScale);
          const subSize = fitFontSize(rawSub, maxTextW * 0.92, baseSubSize, '700');
          const subY = displayMain ? (mainY + mainSize * 0.7 + subSize * 0.24) : 0;

          ctx.font = '700 ' + subSize + 'px "Pretendard Variable", "Pretendard", "Malgun Gothic", sans-serif';
          ctx.shadowColor = pal.bright;
          ctx.shadowBlur = 14;
          ctx.fillStyle = pal.bright;
          ctx.fillText(rawSub, 1.4, subY + 1.1);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(rawSub, 0, subY);
        }
        ctx.restore();
      }

      // 6. Subtle holographic scanline texture & upper glass sheen overlay
      ctx.fillStyle = 'rgba(255, 255, 255, 0.022)';
      for (let y = cy - ry; y < cy + ry; y += 6) {
        ctx.fillRect(cx - rx, y, rx * 2, 1.5);
      }

      const glassSheen = ctx.createRadialGradient(
        cx - rx * 0.34, cy - ry * 0.36, rx * 0.05,
        cx - rx * 0.2, cy - ry * 0.2, rx * 0.85
      );
      glassSheen.addColorStop(0, 'rgba(255, 255, 255, 0.13)');
      glassSheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
      glassSheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glassSheen;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

      ctx.restore();
      requestAnimationFrame(drawHologramFrame);
    }

    // Mode switcher (돌출형 / 입간판형)
    document.querySelectorAll('[data-sim-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-sim-mode');
        if (!simModes[mode]) return;
        activeMode = mode;
        simBaseImg.src = simModes[mode].img;
        simBadgeText.textContent = simModes[mode].badge;
        document.querySelectorAll('[data-sim-mode]').forEach((b) => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-selected', String(on));
        });
      });
    });

    // 10 Food selector buttons
    function clearFoodSelectionUI() {
      foodButtons.forEach((b) => b.classList.remove('active'));
      foodNoneBtn.classList.remove('active');
      uploadTrigger.classList.remove('active');
    }

    foodButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-food-id');
        const label = btn.getAttribute('data-food-label');
        const src = btn.getAttribute('data-food-src');
        clearFoodSelectionUI();
        btn.classList.add('active');
        activeFoodId = id;
        activeFoodLabel = label;
        activeImageIsCustom = false;
        loadFoodImage(id, src);

        if (!userEditedText) {
          simMainInput.value = btn.getAttribute('data-def-main') || '';
          simSubInput.value = btn.getAttribute('data-def-sub') || '';
        }
      });
    });

    // Text-only mode
    foodNoneBtn.addEventListener('click', () => {
      clearFoodSelectionUI();
      foodNoneBtn.classList.add('active');
      activeFoodId = 'none';
      activeFoodLabel = '이미지 없음 (글자만)';
      activeImageObj = null;
      activeImageIsCustom = false;
      if (!simMainInput.value.trim()) {
        simMainInput.value = '로운 카페';
        simSubInput.value = 'OPEN EVENT';
      }
    });

    // Custom user photo upload
    uploadTrigger.addEventListener('click', () => uploadInput.click());
    uploadInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          clearFoodSelectionUI();
          uploadTrigger.classList.add('active');
          activeFoodId = 'custom';
          activeFoodLabel = '직접 업로드 사진';
          activeImageIsCustom = true;
          activeImageObj = img;
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    // Size slider
    simScaleInput.addEventListener('input', () => {
      textScale = Number(simScaleInput.value) / 100;
      simScaleVal.textContent = simScaleInput.value + '%';
    });

    // Apply preview directly to consultation form
    simApplyConsult.addEventListener('click', () => {
      const mLabel = simModes[activeMode].label;
      const mTxt = (simMainInput.value || '').trim();
      const sTxt = (simSubInput.value || '').trim();
      const parts = ['[' + mLabel + ' 미리보기 문의]', '이미지: ' + activeFoodLabel];
      if (mTxt) parts.push('메인 문구: ' + mTxt);
      if (sTxt) parts.push('서브 문구: ' + sTxt);
      if (inquiryField) {
        inquiryField.value = parts.join(' / ');
        inquiryField.focus();
      }
    });

    requestAnimationFrame(drawHologramFrame);
  }

  /* 10. Installation Cases Flowing + Interactive Infinite Carousel */
  const casesViewport = document.getElementById('casesViewport');
  const casesTrack = document.getElementById('casesTrack');
  const casesPrevBtn = document.getElementById('casesPrevBtn');
  const casesNextBtn = document.getElementById('casesNextBtn');
  const casesDotsWrap = document.getElementById('casesDots');
  const casesCounter = document.getElementById('casesCounter');
  const casesPlayToggle = document.getElementById('casesPlayToggle');
  const casesIconPause = document.getElementById('casesIconPause');
  const casesIconPlay = document.getElementById('casesIconPlay');
  const casesPlayLabel = document.getElementById('casesPlayLabel');

  // 설치사례 이미지 목록 (사진을 추가/교체하거나 images 폴더로 옮길 경우 여기 경로만 수정하세요)
  const installationCaseMeta = [
    { type: '돌출형',   store: '양꼬치 전문점',       form: '건물 외벽 돌출 시공' },
    { type: '돌출형',   store: '중식당 · 남경',       form: '건물 외벽 돌출 시공' },
    { type: '돌출형',   store: '중식당 · 대연각',     form: '건물 외벽 돌출 시공' },
    { type: '돌출형',   store: '한식당 · 명지식당',   form: '건물 외벽 돌출 시공' },
    { type: '돌출형',   store: '한식 · 불백정식',     form: '건물 외벽 돌출 시공' },
    { type: '돌출형',   store: '퓨전일식 · SOKOA',    form: '건물 외벽 돌출 시공' },
    { type: '입간판형', store: '라운지 바 · ANALOGUE', form: '매장입구 입간판 시공' },
    { type: '돌출형',   store: '횟집 · 물회 전문점',  form: '건물 외벽 돌출 시공' },
    { type: '돌출형',   store: '치킨 전문점 · 통닭',  form: '건물 외벽 돌출 시공' },
    { type: '돌출형',   store: '횟집 · 모듬물회',     form: '건물 외벽 돌출 시공' },
    { type: '입간판형', store: '치킨 · 페리카나',     form: '매장입구 입간판 시공' },
    { type: '돌출형',   store: '중식당 · 환시앙',     form: '건물 외벽 돌출 시공' }
  ];

  const installationCases = installationCaseMeta.map((meta, idx) => {
    const num = idx + 1;
    return {
      src: 'Installation/' + num + '.jpg',
      fallbacks: ['images/Installation/' + num + '.jpg', 'Installation/' + num + '.png'],
      type: meta.type,
      store: meta.store,
      form: meta.form,
      alt: meta.store + ' ' + meta.type + ' 3D 홀로그램 간판 (' + meta.form + ')'
    };
  });

  if (casesViewport && casesTrack && installationCases.length > 0) {
    const total = installationCases.length;
    const GAP = 24;
    const AUTO_INTERVAL_MS = 2500;
    const STEP_DURATION_MS = 850;
    const STEP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const prefersReducedCases = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let visibleCount = 3;
    let cardWidth = 340;
    let stepWidth = cardWidth + GAP;
    let currentSlot = total; // middle copy start (indices 0 .. total*3-1)

    let isHovered = false;
    let isUserPaused = prefersReducedCases;
    let isDragging = false;
    let isAnimating = false;
    let dragStartX = 0;
    let dragStartOffset = 0;
    let dragLastDx = 0;
    let dragMoved = false;

    let autoTimer = null;
    let transitionFallbackTimer = null;
    let activeDotIdx = 0;

    function attachImageFallback(img, fallbacks) {
      let fbIdx = 0;
      img.addEventListener('error', () => {
        if (fbIdx < fallbacks.length) {
          img.src = fallbacks[fbIdx++];
        }
      });
    }

    function createCaseCard(item, index) {
      const card = document.createElement('article');
      card.className = 'case-card';
      card.setAttribute('data-case-index', String(index));
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', item.alt + ' 크게 보기');

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt;
      img.loading = 'eager';
      img.decoding = 'async';
      img.draggable = false;
      attachImageFallback(img, item.fallbacks || []);

      const typeBadge = document.createElement('span');
      typeBadge.className = 'case-type-badge' + (item.type === '입간판형' ? ' is-stand' : '');
      typeBadge.textContent = item.type;

      const badge = document.createElement('div');
      badge.className = 'case-badge';
      const storeEl = document.createElement('span');
      storeEl.className = 'case-store-name';
      storeEl.textContent = item.store;
      const formEl = document.createElement('span');
      formEl.className = 'case-install-form';
      formEl.textContent = item.form;
      badge.appendChild(storeEl);
      badge.appendChild(formEl);

      const zoomPill = document.createElement('span');
      zoomPill.className = 'case-zoom-pill';
      zoomPill.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<circle cx="11" cy="11" r="7" />' +
          '<line x1="21" y1="21" x2="16.65" y2="16.65" />' +
          '<line x1="11" y1="8" x2="11" y2="14" />' +
          '<line x1="8" y1="11" x2="14" y2="11" />' +
        '</svg>' +
        '<span>크게 보기</span>';

      card.appendChild(img);
      card.appendChild(typeBadge);
      card.appendChild(badge);
      card.appendChild(zoomPill);

      card.addEventListener('click', () => {
        if (dragMoved) return;
        openCaseLightbox(index);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCaseLightbox(index);
        }
      });
      return card;
    }

    // Render 3 cloned sets for seamless infinite bidirectional looping
    const frag = document.createDocumentFragment();
    for (let copy = 0; copy < 3; copy++) {
      installationCases.forEach((item, idx) => {
        frag.appendChild(createCaseCard(item, idx));
      });
    }
    casesTrack.appendChild(frag);
    const allCards = Array.from(casesTrack.children);

    // Build pagination dots
    const dotBtns = installationCases.map((item, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'cases-dot' + (idx === 0 ? ' active' : '');
      dot.setAttribute('aria-label', (idx + 1) + '번 설치사례로 이동');
      dot.addEventListener('click', () => jumpToCase(idx));
      casesDotsWrap.appendChild(dot);
      return dot;
    });

    function clearAutoTimer() {
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
    }

    function scheduleAuto() {
      clearAutoTimer();
      if (
        isHovered ||
        isDragging ||
        isUserPaused ||
        isAnimating ||
        document.hidden ||
        (caseLightbox && caseLightbox.classList.contains('open'))
      ) {
        return;
      }
      autoTimer = setTimeout(() => {
        autoTimer = null;
        stepBy(1);
      }, AUTO_INTERVAL_MS);
    }

    function updateIndicators(slot) {
      const idx = ((slot % total) + total) % total;
      activeDotIdx = idx;
      dotBtns.forEach((d, i) => d.classList.toggle('active', i === idx));
      casesCounter.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
    }

    function applyTransform(px, durationMs) {
      if (durationMs > 0 && !prefersReducedCases) {
        casesTrack.style.transition = 'transform ' + durationMs + 'ms ' + STEP_EASING;
      } else {
        casesTrack.style.transition = 'none';
      }
      casesTrack.style.transform = 'translate3d(' + (-px).toFixed(2) + 'px, 0, 0)';
    }

    function rebaseSlotIfNeeded() {
      const normalized = total + (((currentSlot % total) + total) % total);
      if (normalized !== currentSlot) {
        currentSlot = normalized;
        applyTransform(currentSlot * stepWidth, 0);
        void casesTrack.offsetWidth;
      }
    }

    function finishTransition() {
      if (!isAnimating) return;
      isAnimating = false;
      if (transitionFallbackTimer) {
        clearTimeout(transitionFallbackTimer);
        transitionFallbackTimer = null;
      }
      rebaseSlotIfNeeded();
      scheduleAuto();
    }

    casesTrack.addEventListener('transitionend', (e) => {
      if (e.target === casesTrack && e.propertyName === 'transform') {
        finishTransition();
      }
    });

    function slideToSlot(targetSlot, durationMs) {
      clearAutoTimer();
      if (transitionFallbackTimer) {
        clearTimeout(transitionFallbackTimer);
        transitionFallbackTimer = null;
      }

      // Ensure enough clone headroom before animating
      if (targetSlot < 2 || targetSlot > total * 3 - 5) {
        const delta = targetSlot - currentSlot;
        rebaseSlotIfNeeded();
        targetSlot = currentSlot + delta;
      }

      const dur = prefersReducedCases ? 0 : (durationMs || STEP_DURATION_MS);
      currentSlot = targetSlot;
      updateIndicators(currentSlot);

      if (dur === 0) {
        isAnimating = false;
        applyTransform(currentSlot * stepWidth, 0);
        rebaseSlotIfNeeded();
        scheduleAuto();
        return;
      }

      isAnimating = true;
      applyTransform(currentSlot * stepWidth, dur);
      transitionFallbackTimer = setTimeout(finishTransition, dur + 80);
    }

    function stepBy(direction) {
      slideToSlot(currentSlot + direction, STEP_DURATION_MS);
    }

    function jumpToCase(idx) {
      rebaseSlotIfNeeded();
      const candidates = [idx, total + idx, total * 2 + idx];
      let best = total + idx;
      let bestDist = Infinity;
      candidates.forEach((c) => {
        const dist = Math.abs(c - currentSlot);
        if (dist < bestDist) {
          bestDist = dist;
          best = c;
        }
      });
      slideToSlot(best, STEP_DURATION_MS);
    }

    function measureLayout(keepIndex) {
      const vw = casesViewport.clientWidth;
      if (vw <= 0) return;
      const prevIdx = keepIndex ? activeDotIdx : 0;

      if (vw <= 560) {
        visibleCount = 1.18;
      } else if (vw <= 920) {
        visibleCount = 2;
      } else {
        visibleCount = 3;
      }

      const gapCount = Math.max(0, Math.ceil(visibleCount) - 1);
      if (visibleCount === 1.18) {
        cardWidth = Math.floor(vw * 0.84);
      } else {
        cardWidth = (vw - GAP * gapCount) / visibleCount;
      }

      allCards.forEach((c) => {
        c.style.width = cardWidth + 'px';
      });

      stepWidth = cardWidth + GAP;
      isAnimating = false;
      if (transitionFallbackTimer) {
        clearTimeout(transitionFallbackTimer);
        transitionFallbackTimer = null;
      }
      currentSlot = total + prevIdx;
      applyTransform(currentSlot * stepWidth, 0);
      updateIndicators(currentSlot);
      scheduleAuto();
    }

    function updatePlayUI() {
      casesPlayToggle.setAttribute('aria-pressed', String(isUserPaused));
      casesPlayToggle.setAttribute('aria-label', isUserPaused ? '자동 슬라이드 재생' : '자동 슬라이드 일시정지');
      casesIconPause.style.display = isUserPaused ? 'none' : 'block';
      casesIconPlay.style.display = isUserPaused ? 'block' : 'none';
      casesPlayLabel.textContent = isUserPaused ? '재생' : '일시정지';
    }

    casesPrevBtn.addEventListener('click', () => stepBy(-1));
    casesNextBtn.addEventListener('click', () => stepBy(1));
    casesPlayToggle.addEventListener('click', () => {
      isUserPaused = !isUserPaused;
      updatePlayUI();
      if (isUserPaused) clearAutoTimer();
      else scheduleAuto();
    });

    const sliderShell = document.getElementById('casesSliderShell');
    sliderShell.addEventListener('mouseenter', () => {
      isHovered = true;
      clearAutoTimer();
    });
    sliderShell.addEventListener('mouseleave', () => {
      isHovered = false;
      scheduleAuto();
    });
    sliderShell.addEventListener('focusin', () => {
      isHovered = true;
      clearAutoTimer();
    });
    sliderShell.addEventListener('focusout', () => {
      isHovered = false;
      scheduleAuto();
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearAutoTimer();
      else scheduleAuto();
    });

    // Pointer drag / swipe support
    casesViewport.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      dragMoved = false;
      dragLastDx = 0;
      dragStartX = e.clientX;
      rebaseSlotIfNeeded();
      dragStartOffset = currentSlot * stepWidth;
    });

    casesViewport.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      dragLastDx = dx;
      if (!dragMoved && Math.abs(dx) > 6) {
        dragMoved = true;
        isAnimating = false;
        clearAutoTimer();
        if (transitionFallbackTimer) {
          clearTimeout(transitionFallbackTimer);
          transitionFallbackTimer = null;
        }
        casesViewport.classList.add('is-dragging');
        if (casesViewport.setPointerCapture) {
          try { casesViewport.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
      if (dragMoved) {
        applyTransform(dragStartOffset - dx, 0);
      }
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      casesViewport.classList.remove('is-dragging');
      if (dragMoved && e && casesViewport.releasePointerCapture) {
        try { casesViewport.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      if (dragMoved) {
        const threshold = cardWidth * 0.16;
        let targetSlot = currentSlot;
        if (dragLastDx < -threshold) {
          targetSlot = currentSlot + 1;
        } else if (dragLastDx > threshold) {
          targetSlot = currentSlot - 1;
        }
        slideToSlot(targetSlot, 550);
        setTimeout(() => { dragMoved = false; }, 60);
      }
    };

    casesViewport.addEventListener('pointerup', endDrag);
    casesViewport.addEventListener('pointercancel', endDrag);

    // Lightbox modal for full-size photo inspection
    const caseLightbox = document.getElementById('caseLightbox');
    const caseLightboxImg = document.getElementById('caseLightboxImg');
    const caseLightboxTitle = document.getElementById('caseLightboxTitle');
    const caseLbPrev = document.getElementById('caseLbPrev');
    const caseLbNext = document.getElementById('caseLbNext');
    const caseLbClose = document.getElementById('caseLbClose');
    let lightboxIdx = 0;

    function renderLightboxImage(idx) {
      lightboxIdx = (idx + total) % total;
      const item = installationCases[lightboxIdx];
      caseLightboxTitle.textContent = item.store + ' · ' + item.type + ' (' + item.form + ')  [' + String(lightboxIdx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') + ']';
      caseLightboxImg.alt = item.alt;
      let fbIdx = 0;
      caseLightboxImg.onerror = () => {
        const fbs = item.fallbacks || [];
        if (fbIdx < fbs.length) {
          caseLightboxImg.src = fbs[fbIdx++];
        }
      };
      caseLightboxImg.src = item.src;
    }

    function openCaseLightbox(idx) {
      clearAutoTimer();
      renderLightboxImage(idx);
      caseLightbox.classList.add('open');
      caseLightbox.setAttribute('aria-hidden', 'false');
    }

    function closeCaseLightbox() {
      caseLightbox.classList.remove('open');
      caseLightbox.setAttribute('aria-hidden', 'true');
      scheduleAuto();
    }

    caseLbPrev.addEventListener('click', () => renderLightboxImage(lightboxIdx - 1));
    caseLbNext.addEventListener('click', () => renderLightboxImage(lightboxIdx + 1));
    caseLbClose.addEventListener('click', closeCaseLightbox);
    caseLightbox.addEventListener('click', (e) => {
      if (e.target === caseLightbox) closeCaseLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (!caseLightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeCaseLightbox();
      else if (e.key === 'ArrowLeft') renderLightboxImage(lightboxIdx - 1);
      else if (e.key === 'ArrowRight') renderLightboxImage(lightboxIdx + 1);
    });

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => measureLayout(true), 120);
    });

    updatePlayUI();
    measureLayout(false);
  }
})();
