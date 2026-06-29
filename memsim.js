document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('memoryGrid');
    const addressInput = document.getElementById('addressInput');
    const widthSelect = document.getElementById('widthSelect');
    const valueInput = document.getElementById('valueInput');
    const writeBtn = document.getElementById('writeBtn');
    const pushBtn = document.getElementById('pushBtn');
    const clearBtn = document.getElementById('clearBtn');
    
    const hexReadout = document.getElementById('hexReadout');
    const binReadout = document.getElementById('binReadout');
    const dataBusHex = document.getElementById('dataBusHex');
    const dataBusDec = document.getElementById('dataBusDec');
    const dataBusAscii = document.getElementById('dataBusAscii');

    const TOTAL_CELLS = 64;
    const memoryStorage = new Array(TOTAL_CELLS).fill('00');

    // 1. Convert Raw Hex String to Readable ASCII Characters
    function hexToAscii(hexStr) {
        const num = parseInt(hexStr, 16);
        if (num >= 32 && num <= 126) return String.fromCharCode(num);
        return '.'; // Return safe dot literal for unprintable characters
    }

    // 2. Build Physical DOM Grid Structure
    function buildGrid() {
        grid.innerHTML = '';
        for (let i = 0; i < TOTAL_CELLS; i++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.index = i;

            cell.innerHTML = `
                <div class="addr-label">A:${i.toString().padStart(2, '0')}</div>
                <div class="val-hex">${memoryStorage[i]}</div>
                <div class="val-ascii">"${hexToAscii(memoryStorage[i])}"</div>
            `;

            cell.addEventListener('click', () => {
                addressInput.value = i;
                updateSystemBus();
            });

            grid.appendChild(cell);
        }
    }

    // 3. Perform Address Decoding and Update Readouts
    function updateSystemBus() {
        const baseAddr = parseInt(addressInput.value) || 0;
        const width = parseInt(widthSelect.value);

        // Address Bus update processing
        hexReadout.textContent = `0x${baseAddr.toString(16).toUpperCase().padStart(2, '0')}`;
        binReadout.textContent = `0b${baseAddr.toString(2).padStart(6, '0')}`;

        // Compute Multi-Byte block selections and update the grid layout
        const cells = document.querySelectorAll('.cell');
        let combinedHexStr = '';

        cells.forEach(cell => {
            const idx = parseInt(cell.dataset.index);
            cell.classList.remove('base-active', 'span-active');

            if (idx >= baseAddr && idx < (baseAddr + width) && idx < TOTAL_CELLS) {
                cell.classList.add('span-active');
                if (idx === baseAddr) cell.classList.add('base-active');
                combinedHexStr += memoryStorage[idx];
            }
        });

        // 4. Update the Shared Data Bus Output Panel
        if (combinedHexStr) {
            const combinedVal = parseInt(combinedHexStr, 16) || 0;
            dataBusHex.textContent = `0x${combinedHexStr.toUpperCase()}`;
            dataBusDec.textContent = combinedVal.toLocaleString();
            
            // Generate combined ASCII string for the multi-byte block
            let asciiString = '';
            for (let i = 0; i < combinedHexStr.length; i += 2) {
                asciiString += hexToAscii(combinedHexStr.substring(i, i + 2));
            }
            dataBusAscii.textContent = asciiString;
        }
    }

    // 5. Parse Data Inputs and Execute Memory Writes
    function commitToMemory(isStackPush = false) {
        const baseAddr = parseInt(addressInput.value) || 0;
        const width = parseInt(widthSelect.value);
        let rawInput = valueInput.value.replace(/[\s,]/g, '').toUpperCase();

        // Match input parsing constraints to your target width allocation
        const expectedChars = width * 2;
        if (!/^[0-9A-F]+$/.test(rawInput)) {
            alert("Invalid entry format. Enter standard Hex data characters only.");
            return;
        }

        // Pad or slice string to match character expectations
        rawInput = rawInput.padEnd(expectedChars, '0').substring(0, expectedChars);

        // Chop input text stream into byte chunks and write them into memory addresses
        for (let i = 0; i < width; i++) {
            const targetIndex = baseAddr + i;
            if (targetIndex >= TOTAL_CELLS) break; // Terminate execution at bounds limit

            const targetByte = rawInput.substring(i * 2, (i * 2) + 2);
            memoryStorage[targetIndex] = targetByte;

            // Direct inner elements text container refresh routine
            const cellDOM = document.querySelector(`.cell[data-index="${targetIndex}"]`);
            if (cellDOM) {
                cellDOM.querySelector('.val-hex').textContent = targetByte;
                cellDOM.querySelector('.val-ascii').textContent = `"${hexToAscii(targetByte)}"`;
            }
        }

        // Handle auto-incrementing pointer calculations for stack logic paths
        if (isStackPush) {
            let nextAddr = baseAddr + width;
            if (nextAddr >= TOTAL_CELLS) nextAddr = 0; // Wrap pointer tracking securely back to base
            addressInput.value = nextAddr;
        }

        updateSystemBus();
    }

    // 6. Global Memory Reset
    function clearAllMemory() {
        memoryStorage.fill('00');
        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.querySelector('.val-hex').textContent = '00';
            cell.querySelector('.val-ascii').textContent = '"."';
        });
        updateSystemBus();
    }

    // Control Listeners Configuration
    addressInput.addEventListener('input', () => {
        if (addressInput.value >= TOTAL_CELLS) addressInput.value = TOTAL_CELLS - 1;
        if (addressInput.value < 0) addressInput.value = 0;
        updateSystemBus();
    });
    
    widthSelect.addEventListener('change', updateSystemBus);
    writeBtn.addEventListener('click', () => commitToMemory(false));
    pushBtn.addEventListener('click', () => commitToMemory(true));
    clearBtn.addEventListener('click', clearAllMemory);

    // Bootstrap app cycle
    buildGrid();
    updateSystemBus();
});
