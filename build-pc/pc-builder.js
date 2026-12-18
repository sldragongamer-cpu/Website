(function () {
  'use strict';

  const selected = {};
  let blockingCompatibilityIssue = false;
  const TOTAL_CATEGORIES = 8;

  const categories = [
    {
      key: 'cpu', label: 'CPU', icon: '&#x1F5A5;&#xFE0F;',
      items: [
        { id: 'cpu1', name: 'AMD Ryzen 5 9600X', specs: '6 Cores, 12 Threads &middot; 4.3 / 5.4 GHz &middot; AM5', price: 115000, socket: 'AM5', tdp: 65, stock: true },
        { id: 'cpu2', name: 'AMD Ryzen 7 9700X', specs: '8 Cores, 16 Threads &middot; 3.8 / 5.5 GHz &middot; AM5', price: 145000, socket: 'AM5', tdp: 65, stock: true },
        { id: 'cpu3', name: 'AMD Ryzen 9 9900X', specs: '12 Cores, 24 Threads &middot; 4.4 / 5.6 GHz &middot; AM5', price: 210000, socket: 'AM5', tdp: 120, stock: true },
        { id: 'cpu4', name: 'Intel Core i5-14600K', specs: '14 Cores, 20 Threads &middot; 3.5 / 5.3 GHz &middot; LGA 1700', price: 125000, socket: 'LGA1700', tdp: 125, stock: true },
        { id: 'cpu5', name: 'Intel Core i7-14700K', specs: '20 Cores, 28 Threads &middot; 3.4 / 5.6 GHz &middot; LGA 1700', price: 185000, socket: 'LGA1700', tdp: 125, stock: false },
      ]
    },
    {
      key: 'gpu', label: 'GPU', icon: '&#x1F3AE;',
      items: [
        { id: 'gpu1', name: 'NVIDIA RTX 4060 8GB', specs: '8GB GDDR6 &middot; 3072 CUDA Cores &middot; DLSS 3', price: 95000, tdp: 115, stock: true },
        { id: 'gpu2', name: 'NVIDIA RTX 4060 Ti 8GB', specs: '8GB GDDR6 &middot; 4352 CUDA Cores &middot; DLSS 3', price: 130000, tdp: 160, stock: true },
        { id: 'gpu3', name: 'NVIDIA RTX 4070 Super 12GB', specs: '12GB GDDR6X &middot; 7168 CUDA Cores &middot; DLSS 3', price: 185000, tdp: 220, stock: true },
        { id: 'gpu4', name: 'NVIDIA RTX 4080 Super 16GB', specs: '16GB GDDR6X &middot; 10240 CUDA Cores &middot; DLSS 3', price: 340000, tdp: 320, stock: false },
        { id: 'gpu5', name: 'AMD RX 7700 XT 12GB', specs: '12GB GDDR6 &middot; 3456 Stream Processors &middot; FSR 3', price: 160000, tdp: 245, stock: true },
      ]
    },
    {
      key: 'ram', label: 'RAM', icon: '&#x1F4BE;',
      items: [
        { id: 'ram1', name: 'Corsair Vengeance 16GB DDR5', specs: '2&times;8GB &middot; 5600MHz &middot; CL36', price: 18000, ddr: 'DDR5', stock: true },
        { id: 'ram2', name: 'Corsair Vengeance 32GB DDR5', specs: '2&times;16GB &middot; 6000MHz &middot; CL36', price: 32000, ddr: 'DDR5', stock: true },
        { id: 'ram3', name: 'G.Skill Trident Z5 64GB DDR5', specs: '2&times;32GB &middot; 6400MHz &middot; CL32', price: 58000, ddr: 'DDR5', stock: true },
      ]
    },
    {
      key: 'storage', label: 'Storage', icon: '&#x1F5C4;&#xFE0F;',
      items: [
        { id: 'ssd1', name: 'Samsung 970 EVO Plus 1TB', specs: '1TB NVMe M.2 &middot; 3500 MB/s Read', price: 35000, stock: true },
        { id: 'ssd2', name: 'Samsung 990 Pro 2TB', specs: '2TB NVMe M.2 &middot; 7450 MB/s Read', price: 65000, stock: true },
        { id: 'ssd3', name: 'WD Black SN850X 2TB', specs: '2TB NVMe M.2 &middot; 7300 MB/s Read', price: 58000, stock: true },
      ]
    },
    {
      key: 'motherboard', label: 'Motherboard', icon: '&#x1F50C;',
      items: [
        { id: 'mb1', name: 'MSI B650M Gaming Plus', specs: 'AM5 &middot; DDR5 &middot; M.2 &middot; USB 3.2 &middot; mATX', price: 45000, socket: 'AM5', form: 'mATX', memory: 'DDR5', stock: true },
        { id: 'mb2', name: 'ASUS ROG Strix B650E-F', specs: 'AM5 &middot; DDR5 &middot; PCIe 5.0 &middot; M.2 &middot; ATX', price: 85000, socket: 'AM5', form: 'ATX', memory: 'DDR5', stock: true },
        { id: 'mb3', name: 'MSI Z790 Tomahawk DDR5', specs: 'LGA 1700 &middot; DDR5 &middot; PCIe 5.0 &middot; M.2 &middot; ATX', price: 78000, socket: 'LGA1700', form: 'ATX', memory: 'DDR5', stock: false },
      ]
    },
    {
      key: 'psu', label: 'PSU', icon: '&#x26A1;',
      items: [
        { id: 'psu1', name: 'Corsair RM750x 750W', specs: '750W &middot; 80+ Gold &middot; Fully Modular &middot; ATX', price: 28000, wattage: 750, stock: true },
        { id: 'psu2', name: 'Corsair RM850x 850W', specs: '850W &middot; 80+ Gold &middot; Fully Modular &middot; ATX', price: 38000, wattage: 850, stock: true },
        { id: 'psu3', name: 'Seasonic Focus 1000W', specs: '1000W &middot; 80+ Platinum &middot; Fully Modular &middot; ATX', price: 55000, wattage: 1000, stock: true },
      ]
    },
    {
      key: 'case', label: 'Case', icon: '&#x1F4E6;',
      items: [
        { id: 'case1', name: 'Corsair 4000D Airflow', specs: 'Mid-Tower &middot; ATX &middot; Tempered Glass &middot; 3&times;120mm Fans', price: 22000, form: 'ATX', supports: ['ATX', 'mATX'], stock: true },
        { id: 'case2', name: 'NZXT H7 Flow', specs: 'Mid-Tower &middot; ATX &middot; Tempered Glass &middot; Excellent Airflow', price: 28000, form: 'ATX', supports: ['ATX', 'mATX'], stock: true },
        { id: 'case3', name: 'Lian Li O11 Dynamic', specs: 'Mid-Tower &middot; ATX/E-ATX &middot; Dual Chamber &middot; Glass', price: 45000, form: 'EATX', supports: ['ATX', 'mATX'], stock: true },
      ]
    },
    {
      key: 'cooler', label: 'Cooler', icon: '&#x2744;&#xFE0F;',
      items: [
        { id: 'cooler1', name: 'Cooler Master Hyper 212', specs: 'Tower Cooler &middot; 120mm Fan &middot; 4 Heat Pipes', price: 12000, sockets: ['AM5', 'LGA1700'], stock: true },
        { id: 'cooler2', name: 'NZXT Kraken X63', specs: '280mm AIO Liquid &middot; 2&times;140mm Fans &middot; RGB', price: 35000, sockets: ['AM5', 'LGA1700'], stock: true },
        { id: 'cooler3', name: 'Corsair H150i Elite', specs: '360mm AIO Liquid &middot; 3&times;120mm Fans &middot; LCD', price: 55000, sockets: ['AM5', 'LGA1700'], stock: false },
      ]
    },
  ];

  const els = {};

  function $(id) { return document.getElementById(id); }

  function renderSections() {
    const container = $('builderMain');
    if (!container) return;

    container.innerHTML = categories.map(cat => `
      <div class="component-section" data-category="${cat.key}">
        <h2>
          <span class="cat-icon">${cat.icon}</span>
          ${cat.label}
          <span class="cat-count">${cat.items.length} options</span>
        </h2>
        <div class="component-grid" data-category="${cat.key}">
          ${cat.items.map(item => renderCard(cat.key, item)).join('')}
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.component-grid').forEach(grid => {
      const selectFromEvent = e => {
        const card = e.target.closest('.component-card');
        if (!card || card.classList.contains('out-stock')) return;
        const cat = grid.dataset.category;
        const id = card.dataset.id;
        const item = getItem(cat, id);
        if (!item) return;
        toggleSelection(cat, item, grid);
      };
      grid.addEventListener('click', selectFromEvent);
      grid.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        selectFromEvent(e);
      });
    });
  }

  function renderCard(catKey, item) {
    const out = !item.stock;
    return `
      <div class="component-card${out ? ' out-stock' : ''}" data-id="${item.id}" data-price="${item.price}" role="button" tabindex="${out ? '-1' : '0'}" aria-pressed="false"${out ? ' aria-disabled="true"' : ''}>
        ${out ? '<div class="card-badge out">Out of Stock</div>' : '<div class="card-badge">In Stock</div>'}
        <div class="name">${item.name}</div>
        <div class="specs">${item.specs}</div>
        <div class="price-row">
          <span class="price">Rs. ${item.price.toLocaleString()}</span>
        </div>
      </div>
    `;
  }

  function getItem(catKey, id) {
    const cat = categories.find(c => c.key === catKey);
    return cat ? cat.items.find(i => i.id === id) : null;
  }

  function toggleSelection(catKey, item, grid) {
    if (selected[catKey] && selected[catKey].id === item.id) {
      delete selected[catKey];
      grid.querySelectorAll('.component-card').forEach(c => {
        c.classList.remove('selected');
        c.setAttribute('aria-pressed', 'false');
      });
    } else {
      grid.querySelectorAll('.component-card').forEach(c => {
        c.classList.remove('selected');
        c.setAttribute('aria-pressed', 'false');
      });
      const selectedCard = grid.querySelector(`.component-card[data-id="${item.id}"]`);
      selectedCard.classList.add('selected');
      selectedCard.setAttribute('aria-pressed', 'true');
      selected[catKey] = { ...item, category: catKey };
    }
    updateUI();
  }

  function updateUI() {
    updateSummary();
    updateProgress();
    updateCompatibility();
    updateButtons();
  }

  function updateProgress() {
    const count = Object.keys(selected).length;
    const pct = (count / TOTAL_CATEGORIES) * 100;
    const fill = $('progressFill');
    const label = $('progressCount');
    const progress = document.querySelector('.progress-track[role="progressbar"]');
    if (fill) fill.style.width = pct + '%';
    if (label) label.textContent = `${count} / ${TOTAL_CATEGORIES}`;
    if (progress) progress.setAttribute('aria-valuenow', String(count));
  }

  function updateSummary() {
    const container = $('selectedItems');
    const totalEl = $('totalPrice');
    if (!container) return;

    const entries = Object.entries(selected);
    if (entries.length === 0) {
      container.innerHTML = '<div class="selected-item empty">No components selected - click any card above</div>';
      if (totalEl) totalEl.textContent = 'Rs. 0';
      return;
    }

    container.innerHTML = entries.map(([cat, item]) => {
      const catData = categories.find(c => c.key === cat);
      return `
        <div class="selected-item">
          <span class="si-cat">${catData ? catData.icon : ''} ${catData ? catData.label : cat}</span>
          <span class="si-name">${item.name}</span>
          <span class="si-price">Rs. ${item.price.toLocaleString()}</span>
          <button class="si-remove" data-category="${cat}" title="Remove">&times;</button>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.si-remove').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const cat = btn.dataset.category;
        delete selected[cat];
        const grid = document.querySelector(`.component-grid[data-category="${cat}"]`);
        if (grid) grid.querySelectorAll('.component-card').forEach(c => {
          c.classList.remove('selected');
          c.setAttribute('aria-pressed', 'false');
        });
        updateUI();
      });
    });

    const total = entries.reduce((sum, [, item]) => sum + item.price, 0);
    if (totalEl) totalEl.textContent = 'Rs. ' + total.toLocaleString();
  }

  function updateCompatibility() {
    const warnEl = $('compatibilityWarning');
    const warnText = $('warningText');
    const okEl = $('compatibilityOk');
    if (!warnEl || !warnText || !okEl) return;

    const warnings = [];
    blockingCompatibilityIssue = false;

    if (selected.cpu && selected.motherboard) {
      const cpuSocket = selected.cpu.socket;
      const mbSocket = selected.motherboard.socket;
      if (cpuSocket !== mbSocket) {
        blockingCompatibilityIssue = true;
        warnings.push(`CPU socket (${cpuSocket}) doesn't match motherboard socket (${mbSocket}). Choose a compatible motherboard.`);
      }
    }

    if (selected.ram && selected.motherboard && selected.motherboard.memory && selected.ram.ddr !== selected.motherboard.memory) {
      blockingCompatibilityIssue = true;
      warnings.push(`Selected RAM (${selected.ram.ddr}) is incompatible with this motherboard (${selected.motherboard.memory}).`);
    }

    if (selected.motherboard && selected.case && selected.case.supports && !selected.case.supports.includes(selected.motherboard.form)) {
      blockingCompatibilityIssue = true;
      warnings.push(`This case does not support the selected ${selected.motherboard.form} motherboard.`);
    }

    if (selected.cpu && selected.cooler && selected.cooler.sockets && !selected.cooler.sockets.includes(selected.cpu.socket)) {
      blockingCompatibilityIssue = true;
      warnings.push(`The selected cooler does not support the ${selected.cpu.socket} CPU socket.`);
    }

    if (selected.gpu && selected.psu) {
      const gpuTDP = selected.gpu.tdp || 0;
      const cpuTDP = selected.cpu ? (selected.cpu.tdp || 0) : 0;
      const estimatedLoad = (gpuTDP + cpuTDP) * 1.5 + 100;
      const psuWattage = selected.psu.wattage;

      if (psuWattage < estimatedLoad) {
        blockingCompatibilityIssue = true;
        warnings.push(`Estimated system load (~${Math.round(estimatedLoad)}W) exceeds PSU capacity (${psuWattage}W). Consider a higher wattage PSU.`);
      } else if (psuWattage >= estimatedLoad * 1.5) {
        warnings.push(`PSU (${psuWattage}W) is oversized for estimated load (~${Math.round(estimatedLoad)}W). You could save money with a lower wattage unit.`);
      }
    }

    if (warnings.length > 0) {
      warnText.textContent = warnings.join(' ');
      warnEl.classList.add('show');
      okEl.classList.remove('show');
    } else {
      warnEl.classList.remove('show');
      const hasComponents = Object.keys(selected).length >= 2;
      if (hasComponents) {
        okEl.classList.add('show');
      } else {
        okEl.classList.remove('show');
      }
    }
  }

  function updateButtons() {
    const btn = $('addToCartBtn');
    const count = Object.keys(selected).length;
    if (!btn) return;

    if (count === 0) {
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-shimmer"></span>Select Components to Continue';
    } else if (count < TOTAL_CATEGORIES) {
      btn.disabled = true;
      const remaining = TOTAL_CATEGORIES - count;
      btn.innerHTML = `<span class="btn-shimmer"></span>Select ${remaining} More ${remaining === 1 ? 'Component' : 'Components'}`;
    } else if (blockingCompatibilityIssue) {
      btn.disabled = true;
      btn.innerHTML = '<span class="btn-shimmer"></span>Fix Compatibility Issues';
    } else {
      btn.disabled = false;
      btn.innerHTML = '<span class="btn-shimmer"></span>Add Build to Cart';
    }
  }
  function handleAddToCart() {
    const btn = $('addToCartBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const entries = Object.entries(selected);
      if (entries.length === 0) return;

      const total = entries.reduce((sum, [, item]) => sum + item.price, 0);
      const parts = entries.map(([cat, item]) => {
        const catData = categories.find(c => c.key === cat);
        return { category: catData ? catData.label : cat, name: item.name, price: item.price };
      });

      const customBuild = {
        id: 'custom-build-' + Date.now(),
        name: 'Custom PC Build - ' + entries.map(([, item]) => item.name.split(' ').slice(0, 2).join(' ')).join(' + '),
        price: total,
        image: '/pc-images/pc1.png',
        quantity: 1,
        components: parts,
      };

      if (typeof addToCart === 'function') {
        addToCart(customBuild);
      } else {
        showMsg('Cart system not loaded. Please refresh the page.', 'error');
      }
    });
  }

  function handleClear() {
    const btn = $('clearBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      Object.keys(selected).forEach(k => delete selected[k]);
      document.querySelectorAll('.component-card.selected').forEach(c => {
        c.classList.remove('selected');
        c.setAttribute('aria-pressed', 'false');
      });
      updateUI();
      showMsg('Build cleared', 'success');
    });
  }

  function handleSave() {
    const btn = $('saveBuildBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const entries = Object.entries(selected);
      if (entries.length === 0) {
        showMsg('Select at least one component to save', 'error');
        return;
      }
      try {
        const saves = JSON.parse(localStorage.getItem('pc-builds') || '[]');
        saves.push({ id: Date.now(), date: new Date().toISOString(), components: { ...selected } });
        localStorage.setItem('pc-builds', JSON.stringify(saves));
        showMsg('Build saved! View in Saved Builds', 'success');
      } catch (e) {
        showMsg('Failed to save build', 'error');
      }
    });
  }

  function handleShare() {
    const btn = $('shareBuildBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const entries = Object.entries(selected);
      if (entries.length === 0) {
        showMsg('Select components to share', 'error');
        return;
      }
      const lines = entries.map(([cat, item]) => {
        const catData = categories.find(c => c.key === cat);
        return `${catData ? catData.icon : ''} ${catData ? catData.label : cat}: ${item.name} (Rs. ${item.price.toLocaleString()})`;
      });
      const total = entries.reduce((sum, [, item]) => sum + item.price, 0);
      const text = 'My Custom PC Build\n\n' + lines.join('\n') + `\n\nTotal: Rs. ${total.toLocaleString()}\n\nBuilt with Unet Computers`;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showMsg('Build copied to clipboard!', 'success');
        }).catch(() => fallbackCopy(text));
      } else {
        fallbackCopy(text);
      }
    });
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showMsg('Build copied to clipboard!', 'success');
    } catch (e) {
      showMsg('Could not copy. Select the text manually.', 'error');
    }
    document.body.removeChild(ta);
  }

  function showMsg(msg, type) {
    if (typeof showNotification === 'function') {
      showNotification(msg, type);
      return;
    }
    const n = document.createElement('div');
    n.style.cssText = `position:fixed;bottom:24px;left:50%;transform:translateX(-50%);padding:14px 28px;border-radius:14px;font-weight:700;z-index:100000;font-family:'Inter',sans-serif;box-shadow:0 8px 32px rgba(0,0,0,0.3);border:1px solid ${type === 'error' ? 'rgba(255,51,85,0.3)' : 'rgba(0,240,255,0.2)'};background:${type === 'error' ? 'rgba(255,51,85,0.15)' : 'rgba(0,255,136,0.15)'};color:${type === 'error' ? '#ff3355' : 'var(--neon-green)'};backdrop-filter:blur(20px);animation:slideUp 0.4s cubic-bezier(0.16,1,0.3,1)`;
    n.textContent = msg;
    document.body.appendChild(n);
    setTimeout(() => { n.style.transition = 'all 0.4s ease'; n.style.opacity = '0'; n.style.transform = 'translateX(-50%) translateY(-20px)'; setTimeout(() => n.remove(), 400); }, 2500);
  }

  function init() {
    renderSections();
    handleAddToCart();
    handleClear();
    handleSave();
    handleShare();
    updateUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

