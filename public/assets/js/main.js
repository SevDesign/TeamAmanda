document.addEventListener('DOMContentLoaded', function () {
  const WHATSAPP_NUMBER = '5588992474831';
  const CHAT_API_ENDPOINT = '/api/chat.php';

  function trackGaEvent(eventName, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params || {});
    }
  }

  // 1. Ano atual no rodapé
  const yearElement = document.getElementById('currentYear');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear().toString();
  }

  const avatarImg = document.querySelector('.avatar-img');
  if (avatarImg) {
    avatarImg.addEventListener('error', function () {
      avatarImg.src = 'https://placehold.co/240x240/fceef1/a84a5a?text=AS';
    }, { once: true });
  }

  // 2. Tags interativas do perfil
  const pillTags = document.querySelectorAll('.pill-tag');
  const feedbackBox = document.getElementById('tagFeedbackBox');

  pillTags.forEach(function (tag) {
    tag.addEventListener('click', function () {
      const isAlreadyActive = tag.classList.contains('active');
      pillTags.forEach(function (t) { t.classList.remove('active'); });

      if (isAlreadyActive) {
        feedbackBox.classList.remove('show');
      } else {
        tag.classList.add('active');
        feedbackBox.textContent = tag.getAttribute('data-info') || '';
        feedbackBox.classList.add('show');
        trackGaEvent('profile_tag_click', {
          tag_label: (tag.textContent || '').trim()
        });
      }
    });
  });

  // 3. Simulador de Planos por Cidade
  const pricingByCity = {
    forquilha: {
      cityName: 'Forquilha',
      categories: {
        funcional: {
          label: 'Treinamento Funcional',
          groups: {
            individual: {
              label: 'Individual',
              suffix: 'mensal',
              items: [
                { freq: '2x por semana', price: 'R$ 55,00' },
                { freq: '3x por semana', price: 'R$ 65,00' },
                { freq: '4x por semana', price: 'R$ 75,00' },
                { freq: '5x por semana', price: 'R$ 85,00' }
              ]
            },
            dupla: {
              label: 'Em Dupla',
              suffix: 'por pessoa',
              items: [
                { freq: '2x por semana', price: 'R$ 40,00' },
                { freq: '3x por semana', price: 'R$ 50,00' },
                { freq: '4x por semana', price: 'R$ 60,00' },
                { freq: '5x por semana', price: 'R$ 70,00' }
              ]
            },
            trio: {
              label: 'Em Trio',
              suffix: 'por pessoa',
              items: [
                { freq: '2x por semana', price: 'R$ 35,00' },
                { freq: '3x por semana', price: 'R$ 45,00' },
                { freq: '4x por semana', price: 'R$ 50,00' },
                { freq: '5x por semana', price: 'R$ 60,00' }
              ]
            }
          }
        },
        personal: {
          label: 'Personal Trainer',
          groups: {
            individual: {
              label: 'Individual',
              suffix: 'mensal',
              items: [
                { freq: '2x por semana', price: 'R$ 200,00' },
                { freq: '3x por semana', price: 'R$ 250,00' },
                { freq: '4x por semana', price: 'R$ 300,00' },
                { freq: '5x por semana', price: 'R$ 350,00' }
              ]
            },
            dupla: {
              label: 'Em Dupla',
              suffix: 'por pessoa',
              items: [
                { freq: '2x por semana', price: 'R$ 150,00' },
                { freq: '3x por semana', price: 'R$ 175,00' },
                { freq: '4x por semana', price: 'R$ 200,00' },
                { freq: '5x por semana', price: 'R$ 250,00' }
              ]
            }
          }
        }
      }
    },
    sobral: {
      cityName: 'Sobral',
      categories: {
        funcional: {
          label: 'Treinamento Funcional',
          groups: {
            individual: {
              label: 'Individual',
              suffix: 'mensal',
              items: [
                { freq: '2x por semana', price: 'R$ 90,00' },
                { freq: '3x por semana', price: 'R$ 110,00' },
                { freq: '4x por semana', price: 'R$ 130,00' },
                { freq: '5x por semana', price: 'R$ 150,00' }
              ]
            },
            dupla: {
              label: 'Em Dupla',
              suffix: 'por pessoa',
              items: [
                { freq: '2x por semana', price: 'R$ 75,00' },
                { freq: '3x por semana', price: 'R$ 90,00' },
                { freq: '4x por semana', price: 'R$ 105,00' },
                { freq: '5x por semana', price: 'R$ 120,00' }
              ]
            },
            trio: {
              label: 'Em Trio',
              suffix: 'por pessoa',
              items: [
                { freq: '2x por semana', price: 'R$ 65,00' },
                { freq: '3x por semana', price: 'R$ 80,00' },
                { freq: '4x por semana', price: 'R$ 95,00' },
                { freq: '5x por semana', price: 'R$ 110,00' }
              ]
            }
          }
        },
        personal: {
          label: 'Personal Trainer',
          groups: {
            individual: {
              label: 'Individual',
              suffix: 'mensal',
              items: [
                { freq: '2x por semana', price: 'R$ 300,00' },
                { freq: '3x por semana', price: 'R$ 380,00' },
                { freq: '4x por semana', price: 'R$ 450,00' },
                { freq: '5x por semana', price: 'R$ 520,00' }
              ]
            },
            dupla: {
              label: 'Em Dupla',
              suffix: 'por pessoa',
              items: [
                { freq: '2x por semana', price: 'R$ 240,00' },
                { freq: '3x por semana', price: 'R$ 300,00' },
                { freq: '4x por semana', price: 'R$ 360,00' },
                { freq: '5x por semana', price: 'R$ 420,00' }
              ]
            }
          }
        }
      }
    }
  };

  let currentCity = 'forquilha';
  let currentCategory = 'funcional';
  let currentGroup = 'individual';
  let selectedFreqIndex = 1;

  const cityButtons = document.querySelectorAll('.city-btn');
  const shortcutButtons = document.querySelectorAll('[data-select-city]');
  const categoryButtons = document.querySelectorAll('.plan-tab-btn');
  const groupButtons = document.querySelectorAll('.group-pill-btn');
  const btnGroupTrio = document.getElementById('btnGroupTrio');
  const priceGrid = document.getElementById('priceGrid');
  const btnPlanWhatsapp = document.getElementById('btnPlanWhatsapp');
  const btnPlanWhatsappText = document.getElementById('btnPlanWhatsappText');
  const btnAgendarConsulta = document.getElementById('btnAgendarConsulta');
  const btnLocationsCta = document.querySelector('a[href="#modalidades-section"]');
  const socialLinks = document.querySelectorAll('.social-btn');

  if (btnAgendarConsulta) {
    btnAgendarConsulta.addEventListener('click', function () {
      trackGaEvent('whatsapp_click', {
        source: 'Botão topo',
        city: 'Não informada'
      });
    });
  }

  if (btnLocationsCta) {
    btnLocationsCta.addEventListener('click', function () {
      trackGaEvent('section_nav_click', {
        target: 'modalidades'
      });
    });
  }

  socialLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      const href = link.getAttribute('href') || '';
      let channel = 'other';
      if (href.indexOf('instagram.com') !== -1) channel = 'instagram';
      else if (href.indexOf('mailto:') === 0) channel = 'email';
      else if (href.indexOf('tel:') === 0) channel = 'phone';

      trackGaEvent('contact_link_click', { channel: channel });
    });
  });

  function updatePlanSimulator() {
    const cityObj = pricingByCity[currentCity];

    function setActive(btn, isActive) {
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    }

    cityButtons.forEach(function (btn) {
      setActive(btn, btn.getAttribute('data-city') === currentCity);
    });

    categoryButtons.forEach(function (btn) {
      setActive(btn, btn.getAttribute('data-category') === currentCategory);
    });

    if (currentCategory === 'personal') {
      btnGroupTrio.hidden = true;
      if (currentGroup === 'trio') currentGroup = 'individual';
    } else {
      btnGroupTrio.hidden = false;
    }

    groupButtons.forEach(function (btn) {
      setActive(btn, btn.getAttribute('data-group') === currentGroup);
    });

    const categoryObj = cityObj.categories[currentCategory];
    const groupObj = categoryObj.groups[currentGroup];

    priceGrid.innerHTML = '';

    groupObj.items.forEach(function (item, idx) {
      const card = document.createElement('div');
      card.className = 'price-item-card' + (idx === selectedFreqIndex ? ' selected' : '');
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-pressed', idx === selectedFreqIndex ? 'true' : 'false');
      card.innerHTML =
        '<span class="price-freq">' + item.freq + '</span>' +
        '<span class="price-val">' + item.price + '</span>' +
        '<span class="price-per">' + groupObj.suffix + '</span>';

      function selectCard() {
        selectedFreqIndex = idx;
        updatePlanSimulator();
        trackGaEvent('plan_simulator_interact', {
          control: 'frequency',
          city: currentCity,
          category: currentCategory,
          group: currentGroup,
          frequency: item.freq,
          price: item.price
        });
      }

      card.addEventListener('click', selectCard);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectCard();
        }
      });

      priceGrid.appendChild(card);
    });

    const chosenItem = groupObj.items[selectedFreqIndex] || groupObj.items[0];
    const planSummary = document.getElementById('planSummary');
    if (planSummary) {
      planSummary.textContent = cityObj.cityName + ', ' + categoryObj.label + ', ' + groupObj.label +
        ': ' + chosenItem.freq + ', ' + chosenItem.price + ' ' + groupObj.suffix + '.';
    }
    btnPlanWhatsappText.textContent = 'Consultar horários em ' + cityObj.cityName;

    const customMessage =
      'Olá, Amanda! Vi na sua página o plano para ' + cityObj.cityName + ' de ' +
      categoryObj.label +
      ' (' + groupObj.label + ' - ' + chosenItem.freq + ' por ' + chosenItem.price + ') e gostaria de saber a disponibilidade de horários.';

    btnPlanWhatsapp.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(customMessage);
    btnPlanWhatsapp.dataset.city = currentCity;
    btnPlanWhatsapp.dataset.category = currentCategory;
    btnPlanWhatsapp.dataset.group = currentGroup;
    btnPlanWhatsapp.dataset.frequency = chosenItem.freq;
    btnPlanWhatsapp.dataset.price = chosenItem.price;
  }

  if (btnPlanWhatsapp) {
    btnPlanWhatsapp.addEventListener('click', function () {
      trackGaEvent('whatsapp_click', {
        source: 'Simulador de planos',
        city: (btnPlanWhatsapp.dataset.city || currentCity) === 'sobral' ? 'Sobral' : 'Forquilha',
        category: btnPlanWhatsapp.dataset.category || currentCategory,
        group: btnPlanWhatsapp.dataset.group || currentGroup,
        frequency: btnPlanWhatsapp.dataset.frequency || '',
        price: btnPlanWhatsapp.dataset.price || ''
      });
    });
  }

  cityButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentCity = btn.getAttribute('data-city') || 'forquilha';
      updatePlanSimulator();
      trackGaEvent('plan_simulator_interact', {
        control: 'city',
        city: currentCity,
        category: currentCategory,
        group: currentGroup
      });
    });
  });

  shortcutButtons.forEach(function (link) {
    link.addEventListener('click', function () {
      currentCity = link.getAttribute('data-select-city') || 'forquilha';
      updatePlanSimulator();
      trackGaEvent('city_shortcut_click', {
        city: currentCity
      });
    });
  });

  categoryButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentCategory = btn.getAttribute('data-category') || 'funcional';
      updatePlanSimulator();
      trackGaEvent('plan_simulator_interact', {
        control: 'category',
        city: currentCity,
        category: currentCategory,
        group: currentGroup
      });
    });
  });

  groupButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentGroup = btn.getAttribute('data-group') || 'individual';
      updatePlanSimulator();
      trackGaEvent('plan_simulator_interact', {
        control: 'group',
        city: currentCity,
        category: currentCategory,
        group: currentGroup
      });
    });
  });

  updatePlanSimulator();

  // 4. Sanfona FAQ
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const item = trigger.closest('.faq-item');
      const body = item ? item.querySelector('.faq-body') : null;
      if (!item || !body) return;

      faqTriggers.forEach(function (otherTrigger) {
        if (otherTrigger !== trigger) {
          otherTrigger.setAttribute('aria-expanded', 'false');
          const otherItem = otherTrigger.closest('.faq-item');
          const otherBody = otherItem ? otherItem.querySelector('.faq-body') : null;
          if (otherItem && otherBody) {
            otherItem.classList.remove('is-open');
            otherBody.style.maxHeight = '0px';
          }
        }
      });

      if (isExpanded) {
        trigger.setAttribute('aria-expanded', 'false');
        item.classList.remove('is-open');
        body.style.maxHeight = '0px';
      } else {
        trigger.setAttribute('aria-expanded', 'true');
        item.classList.add('is-open');
        body.style.maxHeight = body.scrollHeight + 'px';
        const questionText = trigger.querySelector('span')
          ? trigger.querySelector('span').textContent.trim()
          : (trigger.textContent || '').trim();
        trackGaEvent('faq_open', {
          question: questionText
        });
      }
    });
  });

  // 5. Animação suave ao rolar a página
  const revealSections = document.querySelectorAll('.reveal-section');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealSections.forEach(function (section) {
      observer.observe(section);
    });
  } else {
    revealSections.forEach(function (section) {
      section.classList.add('is-visible');
    });
  }

  // 6. Chatbot Híbrido, Pre-warming e UX WhatsApp
  const chatHistory = [];
  const floatChatToggleBtn = document.getElementById('floatChatToggleBtn');
  const chatTeaserBubble = document.getElementById('chatTeaserBubble');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const chatWidgetWindow = document.getElementById('chatWidgetWindow');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatSendBtn = document.getElementById('chatSendBtn');
  const chatMessages = document.getElementById('chatMessages');
  const chatTypingIndicator = document.getElementById('chatTypingIndicator');

  // Ajuste dinâmico ao teclado virtual no Mobile (iOS Safari / In-App Browser)
  const mobileMediaQuery = window.matchMedia('(max-width: 768px)');
  let lockedScrollY = 0;

  function syncMobileViewport() {
    const isOpen = chatWidgetWindow.classList.contains('is-open');

    if (!isOpen || !mobileMediaQuery.matches) {
      chatWidgetWindow.style.height = '';
      chatWidgetWindow.style.top = '';
      return;
    }

    if (window.visualViewport) {
      chatWidgetWindow.style.height = window.visualViewport.height + 'px';
      chatWidgetWindow.style.top = window.visualViewport.offsetTop + 'px';
    } else {
      chatWidgetWindow.style.height = window.innerHeight + 'px';
      chatWidgetWindow.style.top = '0px';
    }

    scrollChatToBottom();
  }

  function setMobileBodyLock(lock) {
    if (!mobileMediaQuery.matches) return;
    if (lock) {
      lockedScrollY = window.scrollY;
      document.body.classList.add('chat-mobile-open');
      document.body.style.top = '-' + lockedScrollY + 'px';
    } else {
      document.body.classList.remove('chat-mobile-open');
      document.body.style.top = '';
      window.scrollTo(0, lockedScrollY);
    }
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncMobileViewport);
    window.visualViewport.addEventListener('scroll', syncMobileViewport);
  }
  window.addEventListener('resize', syncMobileViewport);

  const chatHeaderStatus =
    chatWidgetWindow.querySelector('.chat-header-status, .status-text, small') ||
    Array.from(chatWidgetWindow.querySelectorAll('span, p, div')).find(function (el) {
      return el.children.length === 0 && /online/i.test(el.textContent || '');
    });
  const defaultStatusHtml = chatHeaderStatus ? chatHeaderStatus.innerHTML : '';

  let backendWarmed = false;
  function warmUpBackend() {
    if (backendWarmed) return;
    backendWarmed = true;
    fetch(CHAT_API_ENDPOINT, { method: 'HEAD' }).catch(function () {
      backendWarmed = false;
    });
  }

  function setHeaderStatus(mode) {
    if (!chatHeaderStatus) return;
    chatHeaderStatus.classList.add('is-fading');
    setTimeout(function () {
      if (mode === 'slow') {
        chatHeaderStatus.classList.add('is-waiting');
        chatHeaderStatus.textContent = 'Consultando informações...';
      } else {
        chatHeaderStatus.classList.remove('is-waiting');
        chatHeaderStatus.innerHTML = defaultStatusHtml;
      }
      chatHeaderStatus.classList.remove('is-fading');
    }, 200);
  }

  let teaserTimeoutShow;
  let teaserTimeoutHide;

  teaserTimeoutShow = setTimeout(function () {
    if (!chatWidgetWindow.classList.contains('is-open')) {
      chatTeaserBubble.classList.add('show');
      teaserTimeoutHide = setTimeout(function () {
        chatTeaserBubble.classList.remove('show');
      }, 8000);
    }
  }, 2000);

  let lastFocusBeforeChat = null;

  function toggleChatWindow(triggerSource) {
    const isOpen = chatWidgetWindow.classList.toggle('is-open');
    chatWidgetWindow.setAttribute('aria-hidden', (!isOpen).toString());
    chatWidgetWindow.inert = !isOpen;
    floatChatToggleBtn.setAttribute('aria-expanded', isOpen.toString());

    chatTeaserBubble.classList.remove('show');
    clearTimeout(teaserTimeoutShow);
    clearTimeout(teaserTimeoutHide);

    setMobileBodyLock(isOpen);
    syncMobileViewport();

    if (!isOpen && lastFocusBeforeChat) {
      lastFocusBeforeChat.focus();
      lastFocusBeforeChat = null;
    }

    if (isOpen) {
      lastFocusBeforeChat = document.activeElement;
      warmUpBackend();
      trackGaEvent('chat_open', {
        trigger: triggerSource || 'button'
      });
      setTimeout(function () {
        chatInput.focus();
        syncMobileViewport();
      }, 150);
    }
  }

  floatChatToggleBtn.addEventListener('click', function () {
    toggleChatWindow('button');
  });
  chatTeaserBubble.addEventListener('click', function () {
    toggleChatWindow('teaser');
  });
  chatCloseBtn.addEventListener('click', function () {
    toggleChatWindow('close');
  });
  chatInput.addEventListener('focus', warmUpBackend);

  // Esc fecha o chat; em tela cheia (mobile) o foco fica preso dentro dele
  document.addEventListener('keydown', function (e) {
    if (!chatWidgetWindow.classList.contains('is-open')) return;

    if (e.key === 'Escape') {
      toggleChatWindow('escape');
      return;
    }

    if (e.key === 'Tab' && mobileMediaQuery.matches) {
      const focusables = chatWidgetWindow.querySelectorAll('button:not([disabled]), a[href], input:not([disabled])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Rastreia cliques em links do WhatsApp gerados dentro do chat
  chatMessages.addEventListener('click', function (e) {
    const waLink = e.target.closest('a[href*="wa.me"]');
    if (waLink) {
      trackGaEvent('whatsapp_click', {
        source: 'Chat IA',
        city: 'Não informada'
      });
    }
  });

  function cleanPlainText(text) {
    return String(text || '')
      .replace(/\*\*/g, '')
      .replace(/\*/g, '')
      .replace(/`/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function formatBubbleHtml(text) {
    const cleaned = cleanPlainText(text);
    const escaped = cleaned
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const withLinks = escaped.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );

    return withLinks.replace(/\n/g, '<br>');
  }

  function scrollChatToBottom() {
    setTimeout(function () {
      chatMessages.scrollTo({
        top: chatMessages.scrollHeight,
        behavior: 'smooth'
      });
    }, 50);
  }

  function appendMessageBubble(text, sender) {
    const cleanText = cleanPlainText(text);
    if (!cleanText) return null;

    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble ' + sender;
    bubble.innerHTML = formatBubbleHtml(cleanText);
    chatMessages.appendChild(bubble);
    scrollChatToBottom();
    return bubble;
  }

  function createTypingBubble() {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble bot typing-bubble';
    bubble.setAttribute('aria-label', 'Digitando');
    bubble.innerHTML =
      '<span class="typing-dot"></span>' +
      '<span class="typing-dot"></span>' +
      '<span class="typing-dot"></span>';
    chatMessages.appendChild(bubble);
    scrollChatToBottom();
    return bubble;
  }

  function buildWhatsappFallbackText(userQuestion) {
    const msg = 'Olá, Amanda! Vim pelo site e gostaria de saber: ' + userQuestion;
    const link = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
    return (
      'Para te responder com total precisão e ver os horários disponíveis agora, fale direto com a Amanda no WhatsApp:\n' +
      link
    );
  }

  const instantFaqs = [
    {
      label: 'Valores dos planos',
      question: 'Quais são os valores dos planos?',
      answer:
        'Em Forquilha, o Funcional sai a partir de R$ 35/mês (trio) ou R$ 55/mês (individual), e o Personal a partir de R$ 150/mês. Em Sobral, o Funcional começa em R$ 65/mês e o Personal em R$ 240/mês. Você pode simular a frequência ideal logo acima na página!'
    },
    {
      label: 'Cidades atendidas',
      question: 'Onde a Amanda atende?',
      answer:
        'A Amanda realiza atendimentos presenciais em Forquilha e Sobral (CE), com opções de treino individual, em dupla ou em trio.'
    },
    {
      label: 'Funcional ou Personal?',
      question: 'Qual a diferença entre Funcional e Personal?',
      answer:
        'O Treinamento Funcional foca em condicionamento, agilidade, resistência e emagrecimento (individual, dupla ou trio). Já o Personal Trainer é um acompanhamento 100% individualizado na musculação para hipertrofia, força ou reabilitação.'
    },
    {
      label: 'Falar no WhatsApp',
      question: 'Quero agendar uma avaliação',
      answer:
        'Perfeito! Clique no link para falar direto com a Amanda e consultar os horários livres:\nhttps://wa.me/' +
        WHATSAPP_NUMBER +
        '?text=' +
        encodeURIComponent('Olá, Amanda! Vim pelo site e gostaria de agendar uma conversa sobre os treinos.')
    }
  ];

  const quickRepliesContainer = document.createElement('div');
  quickRepliesContainer.className = 'chat-quick-replies';

  instantFaqs.forEach(function (faq) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chat-quick-btn';
    btn.textContent = faq.label;
    btn.addEventListener('click', function () {
      trackGaEvent('chat_quick_reply', { topic: faq.label });
      appendMessageBubble(faq.question, 'user');
      quickRepliesContainer.remove();

      const typingEl = createTypingBubble();
      setTimeout(function () {
        typingEl.remove();
        appendMessageBubble(faq.answer, 'bot');
        chatHistory.push({ role: 'user', parts: [{ text: faq.question }] });
        chatHistory.push({ role: 'model', parts: [{ text: faq.answer }] });
      }, 650);
    });
    quickRepliesContainer.appendChild(btn);
  });

  chatMessages.appendChild(quickRepliesContainer);

  chatForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const userMessage = cleanPlainText(chatInput.value);
    if (!userMessage) return;

    if (quickRepliesContainer.parentNode) {
      quickRepliesContainer.remove();
    }

    trackGaEvent('chat_message_sent');
    appendMessageBubble(userMessage, 'user');
    chatInput.value = '';
    chatSendBtn.disabled = true;
    if (chatTypingIndicator) chatTypingIndicator.classList.remove('show');

    let typingBubble = null;
    const typingDelayTimer = setTimeout(function () {
      typingBubble = createTypingBubble();
    }, 1000);

    let statusChanged = false;
    const slowHeaderTimer = setTimeout(function () {
      statusChanged = true;
      setHeaderStatus('slow');
    }, 4000);

    const payloadHistory = chatHistory.slice(-8).concat([{
      role: 'user',
      parts: [{ text: userMessage }]
    }]);

    try {
      const response = await fetch(CHAT_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history: payloadHistory
        })
      });

      const data = await response.json().catch(function () { return {}; });
      clearTimeout(typingDelayTimer);
      clearTimeout(slowHeaderTimer);
      if (typingBubble) typingBubble.remove();
      if (statusChanged) setHeaderStatus('online');

      const botReply = cleanPlainText(data.reply);

      if (!response.ok || !botReply) {
        trackGaEvent('chat_fallback_triggered', {
          reason: 'api_error',
          status_code: response.status
        });
        appendMessageBubble(buildWhatsappFallbackText(userMessage), 'bot');
        return;
      }

      appendMessageBubble(botReply, 'bot');

      chatHistory.push({ role: 'user', parts: [{ text: userMessage }] });
      chatHistory.push({ role: 'model', parts: [{ text: botReply }] });
    } catch (error) {
      clearTimeout(typingDelayTimer);
      clearTimeout(slowHeaderTimer);
      if (typingBubble) typingBubble.remove();
      if (statusChanged) setHeaderStatus('online');

      trackGaEvent('chat_fallback_triggered', {
        reason: 'network_error'
      });
      appendMessageBubble(buildWhatsappFallbackText(userMessage), 'bot');
    } finally {
      clearTimeout(typingDelayTimer);
      clearTimeout(slowHeaderTimer);
      chatSendBtn.disabled = false;
      chatInput.focus();
    }
  });
});