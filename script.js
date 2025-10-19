// --- Presentation Logic ---
const slides = document.querySelectorAll('.slide');
let currentSlide =0;

function updateSlides() {
    const slideCounter = document.getElementById('slide-counter');
    slides.forEach((slide, index) => {
        slide.classList.remove('active', 'prev');
        if (index === currentSlide) {
            slide.classList.add('active');
            runSlideAnimations(slide);
        } else if (index < currentSlide) {
            slide.classList.add('prev');
        }
    });
    slideCounter.textContent = `${currentSlide + 1} / ${slides.length}`;

    if (slides[currentSlide].id === 'slide-16') {
        if (!sim.isInitialized) {
            sim.init();
        }
    } else if (sim.isInitialized && sim.isRunning) {
        sim.pause();
    }
}

function runSlideAnimations(slide) {
    if (slide.id === 'slide-9' && typeof oxAnimation !== 'undefined') oxAnimation.reset();
    if (slide.id === 'slide-11' && typeof twoOptAnimation !== 'undefined') twoOptAnimation.play();
    if (slide.id === 'slide-12' && typeof relocateAnimation !== 'undefined') relocateAnimation.play();
}

function setupPresentationListeners() {
    document.getElementById('next-btn').addEventListener('click', () => {
        if (currentSlide < slides.length - 1) {
            currentSlide++;
            updateSlides();
        }
    });
    document.getElementById('prev-btn').addEventListener('click', () => {
        if (currentSlide > 0) {
            currentSlide--;
            updateSlides();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' && currentSlide < slides.length - 1) {
            currentSlide++;
            updateSlides();
        } else if (e.key === 'ArrowLeft' && currentSlide > 0) {
            currentSlide--;
            updateSlides();
        }
    });
}

// --- Specific Slide Animations ---
const oxAnimation = { /* ... giữ nguyên ... */ };
const twoOptAnimation = { /* ... giữ nguyên ... */ };
const relocateAnimation = { /* ... giữ nguyên ... */ };
// (Code for these animations remains the same as previous version)
Object.assign(oxAnimation, {
    p1: [1,2,5,10,7,6,8,9,11,4],p2: [9,5,6,11,4,2,7,1,3,10],
    p1El: document.getElementById('p1'),p2El: document.getElementById('p2'),
    childEl: document.getElementById('child'),btn: document.querySelector('#ox-controls button'),
    init() { if (this.btn) this.btn.onclick = () => this.reset(); },
    createGenes(parent, arr) { parent.innerHTML = ''; arr.forEach(g => parent.innerHTML += `<div class="ox-gene">${g}</div>`); },
    async run() { if (!this.p1El || !this.p2El || !this.childEl) return;
        this.p1El.childNodes.forEach(g => g.style.backgroundColor = '');
        this.childEl.childNodes.forEach(g => { g.textContent = ''; g.style.backgroundColor = ''; });
        await this.sleep(500); const start = 3, end = 6; const segment = this.p1.slice(start, end + 1);
        for (let i = start; i <= end; i++) { this.p1El.childNodes[i].style.backgroundColor = 'var(--accent-color)'; this.childEl.childNodes[i].style.backgroundColor = 'rgba(255, 193, 7, 0.3)'; }
        await this.sleep(800);
        for (let i = start; i <= end; i++) { this.childEl.childNodes[i].textContent = this.p1[i]; this.childEl.childNodes[i].style.backgroundColor = 'var(--accent-color)'; await this.sleep(200); }
        await this.sleep(800); let p2Index = 0; let childIndex = 0;
        while (childIndex < this.p1.length) { if (childIndex >= start && childIndex <= end) { childIndex++; continue; }
            while (segment.includes(this.p2[p2Index])) { p2Index++; }
            this.childEl.childNodes[childIndex].textContent = this.p2[p2Index]; this.childEl.childNodes[childIndex].style.backgroundColor = '#e8f5e9'; p2Index++; childIndex++; await this.sleep(300);
        }
    },
    reset() { if (!this.p1El) return; this.createGenes(this.p1El, this.p1); this.createGenes(this.p2El, this.p2); this.childEl.innerHTML = Array(this.p1.length).fill('<div class="ox-gene"></div>').join(''); this.run(); },
    sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms))
});
Object.assign(twoOptAnimation, {
    svg: document.getElementById('2opt-svg'), line1: document.getElementById('line1'),
    line2: document.getElementById('line2'), state: 'crossed', timeout: null,
    play() { if (this.timeout) clearTimeout(this.timeout); this.animate(); },
    animate() { if (!this.svg) return;
        this.svg.querySelectorAll('line').forEach(l => { l.style.transition = 'all 1s cubic-bezier(0.4, 0, 0.2, 1)'; });
        if (this.state === 'crossed') { this.line1.setAttribute('x2', '180'); this.line1.setAttribute('y2', '20'); this.line2.setAttribute('x2', '20'); this.line2.setAttribute('y2', '130'); this.line1.style.stroke = 'var(--success-color)'; this.line2.style.stroke = 'var(--success-color)'; this.state = 'uncrossed';
        } else { this.line1.setAttribute('x2', '180'); this.line1.setAttribute('y2', '130'); this.line2.setAttribute('x2', '180'); this.line2.setAttribute('y2', '20'); this.line1.style.stroke = 'var(--danger-color)'; this.line2.style.stroke = 'var(--danger-color)'; this.state = 'crossed'; }
        this.timeout = setTimeout(() => this.animate(), 2000);
    }
});
Object.assign(relocateAnimation, {
    node: document.getElementById('relocate-node'), state: 'routeA', timeout: null,
    play() { if (this.timeout) clearTimeout(this.timeout); this.animate(); },
    animate() { if (!this.node) return;
        this.node.style.transition = 'all 1.5s cubic-bezier(0.4, 0, 0.2, 1)';
        if (this.state === 'routeA') { this.node.setAttribute('cx', '300'); this.node.setAttribute('cy', '150'); this.node.style.fill = 'var(--success-color)'; this.state = 'routeB';
        } else { this.node.setAttribute('cx', '100'); this.node.setAttribute('cy', '50'); this.node.style.fill = 'var(--primary-color)'; this.state = 'routeA'; }
        this.timeout = setTimeout(() => this.animate(), 2500);
    }
});


// --- Simulation Logic ---
const sim = {
    // Default Config
    config: {
        POP_SIZE: 30,
        NUM_CUSTOMERS: 25,
        VEHICLE_CAPACITY: 100,
        LOCAL_SEARCH_PROB: 0.2,
        TIME_SCALE_FACTOR: 10,
    },
    
    // State
    canvas: null, ctx: null, tooltip: null, width: 0, height: 0, depot: null, customers: [],
    population: [], bestSolution: null, generation: 0, isRunning: false, animationFrameId: null, isInitialized: false, isStepRunning: false,
    
    // UI Elements
    ui: {},

    init() {
        // Cache UI elements
        this.ui = {
            generationVal: document.getElementById('generation-val'), vehiclesVal: document.getElementById('vehicles-val'),
            distanceVal: document.getElementById('distance-val'), bestDistanceVal: document.getElementById('best-distance-val'),
            actionDisplay: document.getElementById('action-display'), playPauseBtn: document.getElementById('play-pause-btn'),
            stepBtn: document.getElementById('step-btn'), resetBtn: document.getElementById('reset-btn'),
            // Parameter controls
            numCustomersSlider: document.getElementById('num-customers-slider'), numCustomersVal: document.getElementById('num-customers-val'),
            capacitySlider: document.getElementById('capacity-slider'), capacityVal: document.getElementById('capacity-val'),
            lsProbSlider: document.getElementById('ls-prob-slider'), lsProbVal: document.getElementById('ls-prob-val'),
            timeScaleSlider: document.getElementById('time-scale-slider'), timeScaleVal: document.getElementById('time-scale-val'),
        };

        // Canvas setup
        this.canvas = document.getElementById('simulation-canvas');
        this.tooltip = document.getElementById('tooltip');
        const wrapper = document.getElementById('simulation-wrapper');
        const dpr = window.devicePixelRatio || 1;
        this.width = wrapper.clientWidth; this.height = wrapper.clientHeight;
        this.canvas.width = this.width * dpr; this.canvas.height = this.height * dpr;
        this.ctx = this.canvas.getContext('2d');
        this.ctx.scale(dpr, dpr);
        this.canvas.style.width = `${this.width}px`; this.canvas.style.height = `${this.height}px`;
        
        // Event Listeners
        this.ui.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.ui.stepBtn.addEventListener('click', () => this.runStep());
        this.ui.resetBtn.addEventListener('click', () => this.reset());
        this.canvas.addEventListener('mousemove', this.showTooltip.bind(this));
        
        // Parameter Listeners
        this.ui.numCustomersSlider.addEventListener('input', (e) => this.ui.numCustomersVal.textContent = e.target.value);
        this.ui.capacitySlider.addEventListener('input', (e) => this.ui.capacityVal.textContent = e.target.value);
        this.ui.lsProbSlider.addEventListener('input', (e) => this.ui.lsProbVal.textContent = e.target.value);
        this.ui.timeScaleSlider.addEventListener('input', (e) => this.ui.timeScaleVal.textContent = e.target.value);

        this.isInitialized = true;
        this.reset();
    },

    updateConfigFromUI() {
        this.config.NUM_CUSTOMERS = parseInt(this.ui.numCustomersSlider.value);
        this.config.VEHICLE_CAPACITY = parseInt(this.ui.capacitySlider.value);
        this.config.LOCAL_SEARCH_PROB = parseFloat(this.ui.lsProbSlider.value);
        this.config.TIME_SCALE_FACTOR = parseFloat(this.ui.timeScaleSlider.value);
    },

    reset() {
        this.pause();
        this.updateConfigFromUI();
        this.generateProblem(this.config.NUM_CUSTOMERS);
        this.initializePopulation();
        if (this.population.length > 0) {
            this.updateBestSolution(this.population[0].solution);
        }
        this.drawSolution(this.bestSolution, { colors: this.generateRouteColors(this.bestSolution?.vehicles || 0) });
        this.generation = 0;
        this.updateUI();
        this.ui.actionDisplay.textContent = 'Sẵn sàng!';
    },
    
    async runStep() {
        if (this.isStepRunning) return;
        this.isStepRunning = true; this.ui.stepBtn.disabled = true;
        this.generation++;
        this.ui.actionDisplay.textContent = "Chọn lọc cha mẹ...";
        const parent1 = this.selection(); const parent2 = this.selection();
        await this.visualizeSelection(parent1, parent2);
        
        this.ui.actionDisplay.textContent = "Lai ghép...";
        const childChromosome = this.crossover(parent1.chromosome, parent2.chromosome);
        
        this.ui.actionDisplay.textContent = "Giải mã (SPLIT)...";
        let childSolution = this.evaluate(childChromosome);
        await this.visualizeNewChild(childSolution, parent1, parent2);
        
        let originalChildSolution = JSON.parse(JSON.stringify(childSolution));
        if (Math.random() < this.config.LOCAL_SEARCH_PROB) {
            this.ui.actionDisplay.textContent = "Tối ưu cục bộ (2-opt)...";
            let { improvedSolution, changed, changes } = this.localSearch(childSolution);
            if (changed) {
                childSolution = improvedSolution;
                await this.visualizeLocalSearch(originalChildSolution, improvedSolution, changes);
            }
        }
        
        this.ui.actionDisplay.textContent = "Thay thế...";
        const { replaced, worst } = this.replacement({ chromosome: childChromosome, solution: childSolution });
        if (replaced) {
            await this.visualizeReplacement(childSolution, worst);
        }

        this.drawSolution(this.bestSolution, { colors: this.generateRouteColors(this.bestSolution.vehicles) });
        this.updateUI();
        if (!this.isRunning) this.ui.actionDisplay.textContent = 'Hoàn tất bước!';
        this.isStepRunning = false;
        if (!this.isRunning) this.ui.stepBtn.disabled = false;
    },

    replacement({ chromosome, solution }) {
        let worstIndex = -1;
        let worstDistance = -Infinity;
        // Start from the second half to be more efficient
        for (let i = Math.floor(this.config.POP_SIZE / 2); i < this.config.POP_SIZE; i++) {
            if (this.population[i].solution.distance > worstDistance) {
                worstDistance = this.population[i].solution.distance;
                worstIndex = i;
            }
        }

        if (worstIndex !== -1 && solution.distance < worstDistance) {
            const worst = this.population[worstIndex];
            this.population[worstIndex] = { chromosome, solution };
            // Re-sort population after replacement
            this.population.sort((a, b) => a.solution.distance - b.solution.distance);
            if (solution.distance < this.bestSolution.distance) {
                this.updateBestSolution(solution);
            }
            return { replaced: true, worst };
        }
        return { replaced: false, worst: null };
    },

    async visualizeReplacement(child, worst) {
        this.clearCanvas();
        this.drawSolution(this.bestSolution, { colors: this.generateRouteColors(this.bestSolution.vehicles), globalAlpha: 0.1 });
        // Draw the worst solution being replaced in gray
        this.drawSolution(worst.solution, { colors: ['#cccccc'], lineWidth: 4, globalAlpha: 0.8 });
        // Draw the new child in green
        this.drawSolution(child, { colors: ['var(--success-color)'], lineWidth: 4 });
        this.drawNodes();
        await this.sleep(this.isRunning ? 200 : 600);
    },

    // ... Các hàm khác của sim giữ nguyên như trước ...
    togglePlayPause() { if (this.isRunning) this.pause(); else this.play(); },
    play() { this.isRunning = true; this.ui.playPauseBtn.textContent = 'Dừng'; this.ui.stepBtn.disabled = true; this.ui.resetBtn.disabled = true; const loop = () => { if (!this.isRunning) return; this.runStep().then(() => { this.animationFrameId = requestAnimationFrame(loop); }); }; this.animationFrameId = requestAnimationFrame(loop); },
    pause() { this.isRunning = false; this.ui.playPauseBtn.textContent = 'Chạy'; this.ui.stepBtn.disabled = false; this.ui.resetBtn.disabled = false; if (this.animationFrameId) { cancelAnimationFrame(this.animationFrameId); this.animationFrameId = null; } },
    selection() { const idx1 = Math.floor(Math.random() * this.config.POP_SIZE); const idx2 = Math.floor(Math.random() * this.config.POP_SIZE); return this.population[idx1].solution.distance < this.population[idx2].solution.distance ? this.population[idx1] : this.population[idx2]; },
    crossover(p1, p2) { const size = p1.length; let start = Math.floor(Math.random() * size); let end = Math.floor(Math.random() * size); if (start > end) [start, end] = [end, start]; const child = Array(size).fill(null); const segment = p1.slice(start, end + 1); child.splice(start, segment.length, ...segment); let p2Index = 0; for (let i = 0; i < size; i++) { if (child[i] === null) { while (segment.includes(p2[p2Index])) { p2Index++; } child[i] = p2[p2Index]; p2Index++; } } return child; },
    localSearch(solution) { let bestSolution = JSON.parse(JSON.stringify(solution)); let changedOverall = false; let changes = []; if (!solution.routes.length) return { improvedSolution: solution, changed: false, changes }; for (let rIndex = 0; rIndex < bestSolution.routes.length; rIndex++) { let route = bestSolution.routes[rIndex]; if (route.length <= 4) continue; for (let i = 1; i < route.length - 2; i++) { for (let j = i + 1; j < route.length - 1; j++) { const p1 = this.getNodeById(route[i - 1]); const p2 = this.getNodeById(route[i]); const p3 = this.getNodeById(route[j]); const p4 = this.getNodeById(route[j + 1]); const currentDist = this.distance(p1, p2) + this.distance(p3, p4); const newDist = this.distance(p1, p3) + this.distance(p2, p4); if (newDist < currentDist) { const newRoute = [...route.slice(0, i), ...route.slice(i, j + 1).reverse(), ...route.slice(j + 1)]; changes.push({ before: { p1, p2, p3, p4 }, after: { p1, p3, p2, p4 } }); bestSolution.routes[rIndex] = newRoute; route = newRoute; changedOverall = true; } } } } if (changedOverall) { bestSolution.distance = this.getTotalDistance(bestSolution.routes); } return { improvedSolution: bestSolution, changed: changedOverall, changes }; },
    evaluate(chromosome) { const n = chromosome.length; const cost = Array(n + 1).fill(Infinity); const pred = Array(n + 1).fill(-1); cost[0] = 0; for (let i = 0; i < n; i++) { if (cost[i] === Infinity) continue; let load = 0; let currentTime = 0; for (let j = i; j < n; j++) { const customer = this.customers[chromosome[j] - 1]; let arrivalTime; const travelTimeScale = (dist) => dist / this.config.TIME_SCALE_FACTOR; if (j === i) { load = customer.demand; arrivalTime = travelTimeScale(this.distance(this.depot, customer)); } else { const prevCustomer = this.customers[chromosome[j - 1] - 1]; load += customer.demand; arrivalTime = currentTime + prevCustomer.serviceTime + travelTimeScale(this.distance(prevCustomer, customer)); } if (load > this.config.VEHICLE_CAPACITY) break; currentTime = Math.max(arrivalTime, customer.readyTime); if (currentTime > customer.dueDate) break; const routeNodes = [this.depot, ...chromosome.slice(i, j + 1).map(id => this.customers[id - 1]), this.depot]; const routeDist = this.getRouteDistanceNodes(routeNodes); if (cost[i] + routeDist < cost[j + 1]) { cost[j + 1] = cost[i] + routeDist; pred[j + 1] = i; } } } const routes = []; let current = n; let safetyBreak = n + 1; while (current > 0 && safetyBreak-- > 0) { const prev = pred[current]; if (prev === -1) break; routes.push([0, ...chromosome.slice(prev, current), 0]); current = prev; } routes.reverse(); return { routes, distance: cost[n] === Infinity ? 999999 : cost[n], vehicles: routes.length }; },
    async visualizeSelection(p1, p2) { this.clearCanvas(); this.drawSolution(this.bestSolution, { colors: this.generateRouteColors(this.bestSolution.vehicles), globalAlpha: 0.2 }); this.drawSolution(p1.solution, { colors: ['rgba(255, 0, 0, 0.7)'], lineWidth: 4 }); this.drawSolution(p2.solution, { colors: ['rgba(0, 0, 255, 0.7)'], lineWidth: 4 }); this.drawNodes(); await this.sleep(this.isRunning ? 150 : 400); },
    async visualizeNewChild(childSolution, p1, p2) { this.clearCanvas(); this.drawSolution(this.bestSolution, { colors: this.generateRouteColors(this.bestSolution.vehicles), globalAlpha: 0.1 }); this.drawSolution(p1.solution, { colors: ['rgba(255, 0, 0, 0.1)'], lineWidth: 2 }); this.drawSolution(p2.solution, { colors: ['rgba(0, 0, 255, 0.1)'], lineWidth: 2 }); this.drawSolution(childSolution, { colors: this.generateRouteColors(childSolution.vehicles), lineWidth: 4 }); this.drawNodes(); await this.sleep(this.isRunning ? 150 : 400); },
    async visualizeLocalSearch(beforeSolution, afterSolution, changes) { if (!changes.length) return; const change = changes[0]; await new Promise(resolve => { let progress = 0; const duration = this.isRunning ? 100 : 500; const startTime = performance.now(); const animate = (time) => { progress = Math.min((time - startTime) / duration, 1); this.clearCanvas(); this.drawSolution(beforeSolution, { colors: this.generateRouteColors(beforeSolution.vehicles), globalAlpha: 0.3 }); const lerp = (a, b, t) => a + (b - a) * t; const x2_interp = lerp(change.before.p2.x, change.after.p2.x, progress); const y2_interp = lerp(change.before.p2.y, change.after.p2.y, progress); const x3_interp = lerp(change.before.p3.x, change.after.p3.x, progress); const y3_interp = lerp(change.before.p3.y, change.after.p3.y, progress); this.ctx.beginPath(); this.ctx.moveTo(change.before.p1.x, change.before.p1.y); this.ctx.lineTo(x3_interp, y3_interp); this.ctx.moveTo(x2_interp, y2_interp); this.ctx.lineTo(change.before.p4.x, change.before.p4.y); this.ctx.strokeStyle = 'var(--success-color)'; this.ctx.lineWidth = 5; this.ctx.stroke(); this.drawNodes(); if (progress < 1) requestAnimationFrame(animate); else resolve(); }; requestAnimationFrame(animate); }); this.drawSolution(afterSolution, { colors: this.generateRouteColors(afterSolution.vehicles), lineWidth: 4 }); this.drawNodes(); await this.sleep(this.isRunning ? 100 : 300); },
    drawSolution(solution, options = {}) { if (!solution) return; const { colors, globalAlpha = 1.0, lineWidth = 2.5 } = options; this.ctx.save(); this.ctx.globalAlpha = globalAlpha; if (solution.routes) { solution.routes.forEach((route, i) => { if (!route.length) return; this.ctx.beginPath(); this.ctx.strokeStyle = colors[i % colors.length]; this.ctx.lineWidth = lineWidth; const startNode = this.getNodeById(route[0]); if (startNode) { this.ctx.moveTo(startNode.x, startNode.y); for (let j = 1; j < route.length; j++) { const nextNode = this.getNodeById(route[j]); if(nextNode) this.ctx.lineTo(nextNode.x, nextNode.y); } this.ctx.stroke(); } }); } this.ctx.restore(); },
    drawNodes() { if (!this.customers || !this.depot) return; this.customers.forEach(c => { this.ctx.beginPath(); this.ctx.fillStyle = 'var(--secondary-color)'; this.ctx.strokeStyle = 'white'; this.ctx.lineWidth = 2; this.ctx.arc(c.x, c.y, 6, 0, 2 * Math.PI); this.ctx.fill(); this.ctx.stroke(); }); this.ctx.beginPath(); this.ctx.fillStyle = 'var(--danger-color)'; this.ctx.strokeStyle = 'white'; this.ctx.lineWidth = 2; this.ctx.rect(this.depot.x - 8, this.depot.y - 8, 16, 16); this.ctx.fill(); this.ctx.stroke(); },
    clearCanvas() { this.ctx.clearRect(0, 0, this.width, this.height); },
    updateUI() { this.ui.generationVal.textContent = this.generation; if (this.bestSolution) { this.ui.vehiclesVal.textContent = this.bestSolution.vehicles; this.ui.distanceVal.textContent = this.bestSolution.distance.toFixed(2); this.ui.bestDistanceVal.textContent = this.bestSolution.distance.toFixed(2); } else { this.ui.vehiclesVal.textContent = 'N/A'; this.ui.distanceVal.textContent = 'N/A'; this.ui.bestDistanceVal.textContent = 'N/A'; } },
    updateBestSolution(solution) { this.bestSolution = JSON.parse(JSON.stringify(solution)); const statusDisplay = document.getElementById('status-display'); statusDisplay.classList.remove('new-best-flash'); void statusDisplay.offsetWidth; statusDisplay.classList.add('new-best-flash'); },
    initializePopulation() { this.population = []; for (let i = 0; i < this.config.POP_SIZE; i++) { const chromosome = this.shuffle([...Array(this.customers.length).keys()].map(k => k + 1)); this.population.push({ chromosome, solution: this.evaluate(chromosome) }); } this.population.sort((a, b) => a.solution.distance - b.solution.distance); },
    generateProblem(num) { this.customers = []; this.depot = { id: 0, x: this.width / 2, y: this.height / 2 }; for (let i = 1; i <= num; i++) { const readyTime = Math.floor(Math.random() * 200); this.customers.push({ id: i, x: 20 + Math.random() * (this.width - 40), y: 20 + Math.random() * (this.height - 40), demand: 10 + Math.floor(Math.random() * 20), readyTime, dueDate: readyTime + 100 + Math.floor(Math.random() * 150), serviceTime: 10 }); } },
    showTooltip(e) { const rect = this.canvas.getBoundingClientRect(); const x = e.clientX - rect.left; const y = e.clientY - rect.top; let hoveredNode = null; if (this.distance({ x, y }, this.depot) < 10) { hoveredNode = this.depot; } else { for (const cust of this.customers) { if (this.distance({ x, y }, cust) < 10) { hoveredNode = cust; break; } } } if (hoveredNode) { let content = (hoveredNode.id === 0) ? 'KHO (ID: 0)' : `Khách hàng ID: ${hoveredNode.id}\nNhu cầu: ${hoveredNode.demand}\nThời gian: [${hoveredNode.readyTime}, ${hoveredNode.dueDate}]`; this.tooltip.style.display = 'block'; this.tooltip.innerHTML = content; this.tooltip.style.left = (e.clientX + 15) + 'px'; this.tooltip.style.top = (e.clientY + 15) + 'px'; } else { this.tooltip.style.display = 'none'; } },
    distance: (p1, p2) => Math.hypot(p1.x - p2.x, p1.y - p2.y),
    shuffle: (arr) => arr.sort(() => Math.random() - 0.5),
    sleep: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
    getNodeById(id) { return id === 0 ? this.depot : this.customers.find(c => c.id === id); },
    getRouteDistance(routeIds) { let d = 0; for (let i = 0; i < routeIds.length - 1; i++) { const n1 = this.getNodeById(routeIds[i]); const n2 = this.getNodeById(routeIds[i+1]); if(n1 && n2) d += this.distance(n1, n2); } return d; },
    getRouteDistanceNodes(nodes) { let d = 0; for (let i = 0; i < nodes.length - 1; i++) { d += this.distance(nodes[i], nodes[i + 1]); } return d; },
    getTotalDistance(routes) { return routes.reduce((sum, route) => sum + this.getRouteDistance(route), 0); },
    generateRouteColors(count) { if (count === 0) return []; const colors = []; for (let i = 0; i < count; i++) colors.push(`hsl(${(i * 360 / count * 0.618) % 360}, 80%, 45%)`); return colors; }
};

// --- Main Execution ---
document.addEventListener('DOMContentLoaded', () => {
    setupPresentationListeners();
    updateSlides();
    oxAnimation.init();
});



