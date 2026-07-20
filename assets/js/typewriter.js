document.addEventListener('DOMContentLoaded', () => {
  const TYPE_SPEED = 35; // мс между символами
  const START_DELAY = 700; // ждём, пока отработает AOS fade-up на этом же элементе
  const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (REDUCE_MOTION) {
    // у людей с настройкой "меньше анимаций" заголовки остаются как есть, просто открываем их
    document.querySelectorAll('.will-type').forEach((el) => {
      el.style.visibility = 'visible';
    });
    return;
  }

  const style = document.createElement('style');
  style.textContent = `
    .typing-cursor::after {
      content: '|';
      margin-left: 2px;
      animation: typing-blink 0.8s step-end infinite;
    }
    @keyframes typing-blink {
      50% { opacity: 0; }
    }
  `;
  document.head.appendChild(style);

  function emptyClone(node) {
    const clone = node.cloneNode(true);
    (function walk(n) {
      n.childNodes.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          child.textContent = '';
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    })(clone);
    return clone;
  }

  function buildQueue(sourceNode, targetNode, queue) {
    sourceNode.childNodes.forEach((child, i) => {
      const targetChild = targetNode.childNodes[i];
      if (child.nodeType === Node.TEXT_NODE) {
        for (const ch of child.textContent) {
          queue.push({ node: targetChild, char: ch });
        }
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        buildQueue(child, targetChild, queue);
      }
    });
  }

  function typeHeading(el) {
    const original = el.cloneNode(true);
    const empty = emptyClone(el);

    el.innerHTML = '';
    while (empty.childNodes.length) {
      el.appendChild(empty.childNodes[0]);
    }

    el.style.visibility = 'visible'; // текст уже пуст — теперь можно показывать без мигания

    const queue = [];
    buildQueue(original, el, queue);

    el.classList.add('typing-cursor');

    let i = 0;
    function step() {
      if (i >= queue.length) {
        setTimeout(() => el.classList.remove('typing-cursor'), 1200);
        return;
      }
      queue[i].node.textContent += queue[i].char;
      i++;
      setTimeout(step, TYPE_SPEED);
    }
    step();
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setTimeout(() => typeHeading(entry.target), START_DELAY);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll('h1, h2').forEach((heading) => observer.observe(heading));
});
