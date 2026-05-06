// Tailwind Config Injection
tailwind.config = {
    theme: {
        extend: {
            colors: {
                cream: '#FFF5F0',
                rose: '#E8567F',
                blush: '#FFD6E0',
                berry: '#8B2252',
                mint: '#A8E6CF'
            }
        }
    }
}

const MENU = [
    /* Classic Flavors */
    { id:'v1', name:'Vanilla', price:25, cat:'classic', image:'images/Vanilla.png', color:'#FFF5DC' },
    { id:'c1', name:'Dark Chocolate', price:25, cat:'classic', image:'images/Dark Chocolate.png', color:'#6B3A2A' },
    { id:'cc1', name:'Cookies & Cream', price:30, cat:'classic', image:'images/Cookies and Cream.png', color:'#D5C4A1' },
    
    /* Fruit Flavors */
    { id:'s1', name:'Strawberry', price:35, cat:'fruit', image:'images/Strawberry.png', color:'#FF8FAB' },
    { id:'mn1', name:'Mango', price:39, cat:'fruit', image:'images/Mango.png', color:'#FFB347' },
    { id:'b1', name:'Blueberry', price:45, cat:'fruit', image:'images/Blueberry.png', color:'#9B59B6' },
    
    /* Premium Flavors */
    { id:'p1', name:'Pistachio', price:60, cat:'premium', image:'images/Pistachio.png', color:'#90EE90' },
    { id:'m1', name:'Matcha', price:60, cat:'premium', image:'images/Matcha.png', color:'#A8D5A2' },
    { id:'s2', name:'Salted Caramel', price:60, cat:'premium', image:'images/SaltCar.png', color:'#DAA520' },

    /* Toppings */
    { id:'t1', name:'Sprinkles', price:5, cat:'toppings', image:'images/Sprinkles.png', color:'#FF69B4' },
    { id:'t2', name:'Choco Chips', price:5, cat:'toppings', image:'images/ChocChips.png', color:'#8B4513' },
    { id:'t3', name:'Waffle Cone', price:10, cat:'toppings', image:'images/Cone.png', color:'#DEB887' },
    { id:'t4', name:'Crushed Oreo', price:13, cat:'toppings', image:'images/Oreo.png', color:'#333' },
    { id:'t5', name:'KitKat', price:17, cat:'toppings', image:'images/KitKat.png', color:'#C41E3A' },
    { id:'t6', name:'M&M', price:15, cat:'toppings', image:'images/M&M.png', color:'#FF8C42' },
    { id:'t7', name:'Marshmallows', price:10, cat:'toppings', image:'images/Marshmallow.png', color:'#F5F5DC' },
    { id:'t8', name:'Matcha Powder', price:20, cat:'toppings', image:'images/Matcha Powder.webp', color:'#B2E82E' },
    { id:'t9', name:'Cherry', price:18, cat:'toppings', image:'images/Cherry.webp', color:'#a30101' },
];

let cart = {}; 
let selectedPayment = null;
let currentCategory = 'all';

const defaultConfig = {
    shop_name: 'Love at First Lick',
    tagline: 'Handcrafted happiness in every scoop',
    background_color: '#FFF5F0',
    surface_color: '#FFFFFF',
    text_color: '#8B2252',
    primary_action_color: '#E8567F',
    secondary_action_color: '#FFD6E0',
    font_family: 'Fredoka',
    font_size: 16
};

// Element SDK Initialization
window.elementSdk.init({
    defaultConfig,
    onConfigChange: async (config) => {
        const c = { ...defaultConfig, ...config };
        document.getElementById('el-shop-name').textContent = c.shop_name;
        document.getElementById('el-tagline').textContent = c.tagline;

        const app = document.getElementById('app');
        app.style.background = `linear-gradient(135deg, ${c.background_color} 0%, ${c.secondary_action_color}88 50%, ${c.background_color} 100%)`;

        document.querySelectorAll('.font-brand').forEach(el => {
            el.style.color = c.text_color;
        });
        document.querySelectorAll('.text-berry').forEach(el => el.style.color = c.text_color);

        const ff = `${c.font_family}, Fredoka, sans-serif`;
        document.querySelectorAll('.font-brand').forEach(el => el.style.fontFamily = ff);
        document.body.style.fontFamily = `${c.font_family}, Nunito, sans-serif`;
        document.body.style.fontSize = c.font_size + 'px';
    },
    mapToCapabilities: (config) => {
        const c = { ...defaultConfig, ...config };
        const mkColor = (key) => ({
            get: () => c[key] || defaultConfig[key],
            set: (v) => { c[key] = v; window.elementSdk.setConfig({ [key]: v }); }
        });
        return {
            recolorables: [
                mkColor('background_color'),
                mkColor('surface_color'),
                mkColor('text_color'),
                mkColor('primary_action_color'),
                mkColor('secondary_action_color')
            ],
            borderables: [],
            fontEditable: {
                get: () => c.font_family || defaultConfig.font_family,
                set: (v) => { c.font_family = v; window.elementSdk.setConfig({ font_family: v }); }
            },
            fontSizeable: {
                get: () => c.font_size || defaultConfig.font_size,
                set: (v) => { c.font_size = v; window.elementSdk.setConfig({ font_size: v }); }
            }
        };
    },
    mapToEditPanelValues: (config) => {
        const c = { ...defaultConfig, ...config };
        return new Map([
            ['shop_name', c.shop_name],
            ['tagline', c.tagline]
        ]);
    }
});

// Data SDK Initialization
window.dataSdk.init({
    onDataChanged(data) { /* logic for persistent data if needed */ }
});

// Helper for dynamic text contrast
function isLightColor(hex) {
    const c = hex.replace('#','');
    const r = parseInt(c.substr(0,2),16), g = parseInt(c.substr(2,2),16), b = parseInt(c.substr(4,2),16);
    return (r*299 + g*587 + b*114) / 1000 > 150;
}

function getTextColorForBackground(bgHex) {
    return isLightColor(bgHex) ? 'text-gray-800' : 'text-white';
}

// Navigation Logic
function showScreen(id) {
    // Added screen-intro to the transition list
    ['screen-intro', 'screen-menu','screen-cart','screen-payment','screen-confirm'].forEach(s => {
        const el = document.getElementById(s);
        if(el) el.classList.toggle('hidden', s !== id);
    });
    window.scrollTo(0,0);
}

// Logic: Menu Rendering
function renderMenu() {
    const grid = document.getElementById('menu-grid');
    const toppingGrid = document.getElementById('toppings-grid');
    
    if (!grid || !toppingGrid) return;
    
    grid.innerHTML = '';
    toppingGrid.innerHTML = '';

    const iceCreamItems = MENU.filter(i => i.cat !== 'toppings');
    const filteredIceCream = currentCategory === 'all' ? iceCreamItems : MENU.filter(i => i.cat === currentCategory);
    const toppings = MENU.filter(i => i.cat === 'toppings');

    const createCard = (item, idx) => {
        const qty = cart[item.id] || 0;
        const textCls = getTextColorForBackground(item.color);
        const card = document.createElement('div');
        
        const visualHTML = item.image 
            ? `<img src="${item.image}" alt="${item.name}" class="h-16 w-auto object-contain mx-auto mb-2">`
            : `<span class="text-4xl block mb-2">${item.emoji}</span>`;

        card.className = `flavor-card rounded-2xl p-4 cursor-pointer scoop-shadow fade-in ${qty > 0 ? 'selected' : ''}`;
        card.style.background = item.color;
        card.style.animationDelay = `${idx * 0.04}s`;
        card.innerHTML = `
            <div class="text-center">
                ${visualHTML}
                <h3 class="font-brand font-bold text-sm ${textCls} leading-tight mb-1">${item.name}</h3>
                <p class="font-bold ${textCls} opacity-80 text-xs mb-3">₱${item.price}</p>
                <div class="flex items-center justify-center gap-2">
                    ${qty > 0 ? `
                        <button onclick="event.stopPropagation();changeQty('${item.id}',-1)" class="w-7 h-7 rounded-full bg-white/80 text-berry font-bold text-lg flex items-center justify-center hover:bg-white transition-colors">−</button>
                        <span class="font-bold ${textCls} w-6 text-center">${qty}</span>
                    ` : ''}
                    <button onclick="event.stopPropagation();changeQty('${item.id}',1)" class="w-7 h-7 rounded-full bg-white/80 text-berry font-bold text-lg flex items-center justify-center hover:bg-white transition-colors">+</button>
                </div>
            </div>`;
        return card;
    };

    filteredIceCream.forEach((item, idx) => grid.appendChild(createCard(item, idx)));
    toppings.forEach((item, idx) => toppingGrid.appendChild(createCard(item, idx)));

    updateCartBar();
    lucide.createIcons();
}

// Logic: Cart Management
function changeQty(id, delta) {
    cart[id] = Math.max(0, (cart[id]||0) + delta);
    if (cart[id] === 0) delete cart[id];
    renderMenu();
}

function updateCartBar() {
    const count = Object.values(cart).reduce((a,b)=>a+b, 0);
    const total = getTotal();
    const cartBar = document.getElementById('cart-bar');
    if (cartBar) {
        document.getElementById('cart-count').textContent = count;
        document.getElementById('cart-total').textContent = '₱' + total.toLocaleString();
        cartBar.classList.toggle('hidden', count === 0);
    }
}

function getTotal() {
    return Object.entries(cart).reduce((a,[id,q]) => a + MENU.find(m=>m.id===id).price * q, 0);
}

// Navigation Actions
function startOrdering() {
    showScreen('screen-menu');
    renderMenu();
}

function goToMenu() { showScreen('screen-menu'); renderMenu(); }

function goToCart() {
    showScreen('screen-cart');
    const container = document.getElementById('cart-items');
    container.innerHTML = '';
    const entries = Object.entries(cart);
    const empty = entries.length === 0;
    document.getElementById('cart-empty').classList.toggle('hidden', !empty);
    document.getElementById('cart-summary').classList.toggle('hidden', empty);
    document.getElementById('btn-checkout').disabled = empty;

    entries.forEach(([id, qty]) => {
        const item = MENU.find(m=>m.id===id);
        const row = document.createElement('div');
        
        const cartVisual = item.image 
            ? `<img src="${item.image}" alt="${item.name}" class="w-10 h-10 object-contain">`
            : `<span class="text-3xl">${item.emoji}</span>`;

        row.className = 'bg-white rounded-xl p-4 flex items-center gap-3 scoop-shadow fade-in';
        row.innerHTML = `
            ${cartVisual}
            <div class="flex-1">
                <p class="font-bold text-berry text-sm">${item.name}</p>
                <p class="text-berry/60 text-xs">₱${item.price} each</p>
            </div>
            <div class="flex items-center gap-2">
                <button onclick="changeQty('${id}',-1);goToCart()" class="w-8 h-8 rounded-full bg-blush text-berry font-bold flex items-center justify-center hover:bg-rose hover:text-white transition-colors">−</button>
                <span class="font-bold text-berry w-6 text-center">${qty}</span>
                <button onclick="changeQty('${id}',1);goToCart()" class="w-8 h-8 rounded-full bg-blush text-berry font-bold flex items-center justify-center hover:bg-rose hover:text-white transition-colors">+</button>
            </div>
            <p class="font-bold text-rose ml-2 text-sm">₱${item.price * qty}</p>`;
        container.appendChild(row);
    });

    const total = getTotal();
    document.getElementById('summary-subtotal').textContent = '₱' + total.toLocaleString();
    document.getElementById('summary-total').textContent = '₱' + total.toLocaleString();
    lucide.createIcons();
}

function goToPayment() {
    selectedPayment = null;
    showScreen('screen-payment');
    document.getElementById('pay-total').textContent = '₱' + getTotal().toLocaleString();
    document.getElementById('btn-place-order').disabled = true;
    document.querySelectorAll('.pay-btn').forEach(b => {
        b.classList.remove('border-rose','bg-rose/10','shadow-md');
        b.classList.add('border-blush');
    });
    lucide.createIcons();
}

function selectPayment(method) {
    selectedPayment = method;
    document.querySelectorAll('.pay-btn').forEach(b => {
        const active = b.dataset.pay === method;
        b.classList.toggle('border-rose', active);
        b.classList.toggle('bg-rose/10', active);
        b.classList.toggle('shadow-md', active);
        b.classList.toggle('border-blush', !active);
    });
    document.getElementById('btn-place-order').disabled = false;
}

// Logic: Order Processing
async function placeOrder() {
    const btn = document.getElementById('btn-place-order');
    const txt = document.getElementById('btn-place-text');
    const spinner = document.getElementById('btn-place-spinner');
    btn.disabled = true;
    txt.textContent = 'Placing...';
    spinner.classList.remove('hidden');

    const orderId = String(Math.floor(1000 + Math.random() * 9000));
    const itemsSummary = Object.entries(cart).map(([id,q]) => {
        const item = MENU.find(m=>m.id===id);
        return `${item.name} x${q}`;
    }).join(', ');
    const total = getTotal();

    const result = await window.dataSdk.create({
        order_id: orderId,
        items: itemsSummary,
        total: total,
        payment_method: selectedPayment,
        created_at: new Date().toISOString()
    });

    spinner.classList.add('hidden');
    txt.textContent = 'Place Order';
    btn.disabled = false;

    if (result.isError) {
        showToast('Something went wrong. Please try again.', 'error');
        return;
    }

    showScreen('screen-confirm');
    document.getElementById('confirm-id').textContent = '#' + orderId;
    document.getElementById('confirm-payment').textContent = 'Paid via ' + selectedPayment;
    document.getElementById('confirm-total').textContent = '₱' + total.toLocaleString();
    const confirmItems = document.getElementById('confirm-items');
    confirmItems.innerHTML = '';
    Object.entries(cart).forEach(([id,q]) => {
        const item = MENU.find(m=>m.id===id);
        const row = document.createElement('div');
        
        const confirmVisual = item.image 
            ? `<img src="${item.image}" alt="${item.name}" class="w-5 h-5 inline-block mr-1 object-contain">`
            : `<span>${item.emoji}</span>`;

        row.className = 'flex justify-between text-sm text-berry';
        row.innerHTML = `<span>${confirmVisual} ${item.name} × ${q}</span><span class="font-bold">₱${item.price*q}</span>`;
        confirmItems.appendChild(row);
    });
}

function newOrder() {
    cart = {};
    selectedPayment = null;
    currentCategory = 'all';
    // Returns to the splash screen like a real kiosk
    showScreen('screen-intro');
}

function filterCategory(cat) {
    currentCategory = cat;
    document.querySelectorAll('.cat-btn').forEach(b => {
        if (b.dataset.cat === cat) { b.className = 'cat-btn px-4 py-2 rounded-full text-sm font-bold transition-all bg-rose text-white'; }
        else { b.className = 'cat-btn px-4 py-2 rounded-full text-sm font-bold transition-all bg-white text-berry border border-blush'; }
    });
    renderMenu();
}

function showToast(msg, type='success') {
    const container = document.getElementById('toast-container');
    const t = document.createElement('div');
    const bg = type === 'error' ? 'bg-red-500' : 'bg-berry';
    t.className = `toast-anim ${bg} text-white px-6 py-3 rounded-full font-semibold text-sm shadow-lg`;
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 3200);
}

// Global Init
document.addEventListener('DOMContentLoaded', () => {
    // Show splash screen on first load
    showScreen('screen-intro');
    lucide.createIcons();
});