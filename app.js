document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('busCanvas');
    const ctx = canvas.getContext('2d');

    const addressInput = document.getElementById('addressInput');
    const dataInput = document.getElementById('dataInput');
    const binAddr = document.getElementById('binAddr');
    const binData = document.getElementById('binData');

    // Modal UI Bindings
    const memoryModal = document.getElementById('memoryModal');
    const btnCloseModal = document.getElementById('btnCloseModal');
    const modalRamGrid = document.getElementById('modalRamGrid');
    const modalSearch = document.getElementById('modalSearch');

    const btnResetSubsystem = document.getElementById('btnResetSubsystem');

    // Hardcoded canvas positions for correct hit tracking boundary calculations
    const inputX = 40, inputY = 40, inputW = 100, inputH = 340;
    const ramX = 400, ramY = 40, ramW = 100, ramH = 340;
    const busTrunkX = 200;

    // Full 64KB Array representation initialized with initial seed states
    const memorySpace = {
        0x0A12: 0xA5,
        0x1234: 0xFF,
        0x0000: 0x00
    };

    let activeAddress = null;
    let activeData = null;
    let operationMode = null; 

        // Global Subsystem Hardware Master Clear Routine
    btnResetSubsystem.addEventListener('click', () => {
        // 1. Flush internal tracking registers back to null boundaries
        activeAddress = null;
        activeData = null;
        operationMode = null;

        // 2. Wipe the 64KB hash array memory clean and restore original initial seed lines
        for (let prop in memorySpace) {
            if (memorySpace.hasOwnProperty(prop)) {
                delete memorySpace[prop];
            }
        }
        memorySpace[0x0A12] = 0xA5;
        memorySpace[0x1234] = 0xFF;
        memorySpace[0x0000] = 0x00;

        // 3. Clear text fields and binary line monitor elements
        addressInput.value = "0A12";
        dataInput.value = "A5";
        binAddr.textContent = "0000 0000 0000 0000";
        binData.textContent = "0000 0000";

        // 4. Force a clean canvas repaint loop to draw cold, unenergized wires
        renderCircuitTrace();
    });


    function processOperation(mode) {
        let addrHex = addressInput.value.trim().toUpperCase();
        let dataHex = dataInput.value.trim().toUpperCase();

        if (!/^[0-9A-F]{1,4}$/.test(addrHex)) { alert("Enter a valid 4-digit Hex Address."); return; }
        if (!/^[0-9A-F]{1,2}$/.test(dataHex)) { alert("Enter a valid 2-digit Hex Data Byte."); return; }

        activeAddress = parseInt(addrHex, 16);
        operationMode = mode;

        if (mode === "READ") {
            activeData = memorySpace[activeAddress] !== undefined ? memorySpace[activeAddress] : 0x00;
            dataInput.value = activeData.toString(16).toUpperCase().padStart(2, '0');
        } else {
            activeData = parseInt(dataHex, 16);
            memorySpace[activeAddress] = activeData;
        }

        binAddr.textContent = activeAddress.toString(2).padStart(16, '0').replace(/(.{4})/g, '$1 ');
        binData.textContent = activeData.toString(2).padStart(8, '0').replace(/(.{4})/g, '$1 ');

        renderCircuitTrace();
    }

    function renderCircuitTrace() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.lineWidth = 1.5;
        ctx.font = '11px monospace';

        // 1. Controller Block Box
        ctx.fillStyle = '#111625'; ctx.strokeStyle = '#334155';
        ctx.fillRect(inputX, inputY, inputW, inputH); ctx.strokeRect(inputX, inputY, inputW, inputH);
        ctx.fillStyle = '#38bdf8'; ctx.fillText("INPUT/BUS", inputX + 18, inputY + 160);
        ctx.fillText("CONTROLLER", inputX + 14, inputY + 175);

        // 2. RAM Subsystem Block Box
        ctx.fillStyle = '#111625'; ctx.strokeStyle = '#334155';
        ctx.fillRect(ramX, ramY, ramW, ramH); ctx.strokeRect(ramX, ramY, ramW, ramH);
        ctx.fillStyle = '#10b981'; ctx.fillText("64KB RAM", ramX + 22, ramY + 160);
        ctx.fillText("SUBSYSTEM", ramX + 20, ramY + 175);

        if (activeAddress === null || activeData === null) return;

        // 3. Render 16 Address Lines
        ctx.fillStyle = '#ef4444';
        ctx.fillText("16-Bit Address Bus [A15 - A0]", busTrunkX - 40, inputY + 20);
        for (let i = 0; i < 16; i++) {
            const wireY = inputY + 35 + (i * 6);
            const isBitHigh = (activeAddress & (1 << (15 - i))) !== 0;

            ctx.strokeStyle = isBitHigh ? '#ef4444' : '#451a1a';
            ctx.lineWidth = isBitHigh ? 2 : 1;

            ctx.beginPath();
            ctx.moveTo(inputX + inputW, wireY);
            ctx.lineTo(ramX, wireY);
            ctx.stroke();

            if (isBitHigh && i % 4 === 0) {
                ctx.fillStyle = '#ef4444';
                ctx.beginPath();
                ctx.moveTo(busTrunkX + 40, wireY - 2);
                ctx.lineTo(busTrunkX + 45, wireY);
                ctx.lineTo(busTrunkX + 40, wireY + 2);
                ctx.fill();
            }
        }

        // 4. Render 8 Data Lines
        ctx.fillStyle = '#06b6d4';
        ctx.fillText(`8-Bit Data Bus [D7 - D0] (${operationMode})`, busTrunkX - 40, inputY + 195);
        for (let i = 0; i < 8; i++) {
            const wireY = inputY + 210 + (i * 10);
            const isBitHigh = (activeData & (1 << (7 - i))) !== 0;

            ctx.strokeStyle = isBitHigh ? '#06b6d4' : '#162e3d';
            ctx.lineWidth = isBitHigh ? 2 : 1;

            ctx.beginPath();
            ctx.moveTo(inputX + inputW, wireY);
            ctx.lineTo(ramX, wireY);
            ctx.stroke();

            if (isBitHigh) {
                ctx.fillStyle = '#06b6d4';
                ctx.beginPath();
                if (operationMode === "READ") {
                    ctx.moveTo(busTrunkX, wireY - 3);
                    ctx.lineTo(busTrunkX - 6, wireY);
                    ctx.lineTo(busTrunkX, wireY + 3);
                } else {
                    ctx.moveTo(busTrunkX, wireY - 3);
                    ctx.lineTo(busTrunkX + 6, wireY);
                    ctx.lineTo(busTrunkX, wireY + 3);
                }
                ctx.fill();
            }
        }
    }

    // 5. Generate and Filter Scrollable Matrix Node Arrays
    function openMemoryInspector() {
        memoryModal.style.display = 'flex';
        modalSearch.value = ''; 
        generateInspectorGrid();
    }

    function generateInspectorGrid() {
        modalRamGrid.innerHTML = '';
        const maxCapacityToRender = 0xFFFF; 
        const fragment = document.createDocumentFragment();

        for (let i = 0; i <= maxCapacityToRender; i++) {
            const valueStored = memorySpace[i];
            
            // Render filter strategy: limits footprint to occupied slots or baseline test intervals
            if (valueStored !== undefined || i < 0x0010 || (i >= 0x0A00 && i <= 0x0A20) || (i >= 0x1230 && i <= 0x1240)) {
                const cellNode = document.createElement('div');
                cellNode.classList.add('modal-cell-node');
                cellNode.id = `m-node-${i}`;
                
                const hexAddressStr = i.toString(16).toUpperCase().padStart(4, '0');
                const hexValueStr = (valueStored !== undefined ? valueStored : 0).toString(16).toUpperCase().padStart(2, '0');

                if (valueStored !== undefined) cellNode.classList.add('has-data');

                cellNode.innerHTML = `<span class="m-addr">0x${hexAddressStr}</span><span class="m-val">${hexValueStr}</span>`;
                fragment.appendChild(cellNode);
            }
        }
        modalRamGrid.appendChild(fragment);
    }

    // Canvas click detection coordinates check
    canvas.addEventListener('click', (event) => {
        const rect = canvas.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;

        if (clickX >= ramX && clickX <= (ramX + ramW) && clickY >= ramY && clickY <= (ramY + ramH)) {
            openMemoryInspector();
        }
    });

    // Hex live scroll jump search interpreter
    modalSearch.addEventListener('input', () => {
        const query = modalSearch.value.trim().toUpperCase();
        document.querySelectorAll('.modal-cell-node').forEach(n => n.classList.remove('search-match'));

        if (query.length > 0) {
            const indexValue = parseInt(query, 16);
            if (!isNaN(indexValue)) {
                const nodeMatch = document.getElementById(`m-node-${indexValue}`);
                if (nodeMatch) {
                    nodeMatch.classList.add('search-match');
                    nodeMatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        }
    });

    btnCloseModal.addEventListener('click', () => { memoryModal.style.display = 'none'; });
    document.getElementById('btnRead').addEventListener('click', () => processOperation("READ"));
    document.getElementById('btnWrite').addEventListener('click', () => processOperation("WRITE"));

    renderCircuitTrace();
});
