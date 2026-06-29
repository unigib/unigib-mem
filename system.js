document.addEventListener('DOMContentLoaded', () => {
    const pinA2 = document.getElementById('pinA2');
    const pinA1 = document.getElementById('pinA1');
    const pinA0 = document.getElementById('pinA0');
    
    const rowIdxBin = document.getElementById('rowIdxBin');
    const rowIdxDec = document.getElementById('rowIdxDec');
    const dataInput = document.getElementById('dataInput');
    const colInput = document.getElementById('colInput');
    const btnClock = document.getElementById('btnClock');
    const gridContainer = document.getElementById('memoryMatrixGrid');

    const ROWS = 8;
    const COLS = 8;
    const ramMatrix = Array.from({ length: ROWS }, () => new Array(COLS).fill('00'));

    // 1. Build the 2D Physical Grid Matrix DOM Elements
    function buildMatrix() {
        gridContainer.innerHTML = '';
        for (let r = 0; r < ROWS; r++) {
            const rowStrip = document.createElement('div');
            rowStrip.classList.add('matrix-row-strip');
            rowStrip.id = `matrix-row-${r}`;

            for (let c = 0; c < COLS; c++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.id = `cell-${r}-${c}`;
                cell.dataset.row = r;
                cell.dataset.col = c;

                // Absolute structural layout conversion mapping index (00-63)
                const absoluteIndex = (r * 8) + c;
                
                cell.innerHTML = `
                    <div class="cell-addr">${absoluteIndex.toString().padStart(2, '0')}</div>
                    <div class="cell-val">${ramMatrix[r][c]}</div>
                `;

                rowStrip.appendChild(cell);
            }
            gridContainer.appendChild(rowStrip);
        }
    }

    // 2. Main Logic Routing Evaluation Loop
    function evaluateSubsystemCircuit() {
        const a2 = parseInt(pinA2.getAttribute('data-state'));
        const a1 = parseInt(pinA1.getAttribute('data-state'));
        const a0 = parseInt(pinA0.getAttribute('data-state'));

        // Standard 3-to-8 Demultiplexer Binary Translation Math
        const decodedRowTarget = (a2 << 2) | (a1 << 1) | a0;
        const selectedColumnTarget = parseInt(colInput.value) || 0;

        // Sync Text Dashboards
        rowIdxBin.textContent = `${a2}${a1}${a0}`;
        rowIdxDec.textContent = decodedRowTarget;

        // Clear active logic traces across layout configurations
        document.querySelectorAll('.dec-line').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('.matrix-row-strip').forEach(el => el.classList.remove('row-energized'));
        document.querySelectorAll('.cell').forEach(el => el.classList.remove('col-targeted'));

        // Energize targeted demultiplexer row wires
        document.getElementById(`decLine${decodedRowTarget}`).classList.add('active');
        document.getElementById(`matrix-row-${decodedRowTarget}`).classList.add('row-energized');

        // Isolate the X/Y intersection point inside the memory grid
        const intersectCell = document.getElementById(`cell-${decodedRowTarget}-${selectedColumnTarget}`);
        if (intersectCell) {
            intersectCell.classList.add('col-targeted');
        }
    }

    // 3. Connect Toggles to Hardware Pins
    [pinA2, pinA1, pinA0].forEach(pin => {
        pin.addEventListener('click', () => {
            const state = pin.getAttribute('data-state');
            const next = state === '0' ? '1' : '0';
            pin.setAttribute('data-state', next);
            pin.textContent = next;
            evaluateSubsystemCircuit();
        });
    });

    // Handle column validation updates
    colInput.addEventListener('input', () => {
        if (colInput.value > 7) colInput.value = 7;
        if (colInput.value < 0 || colInput.value === '') colInput.value = 0;
        evaluateSubsystemCircuit();
    });

    // 4. Synchronize Memory Updates with the Clock Pulse
    btnClock.addEventListener('click', () => {
        let cleanHex = dataInput.value.trim().toUpperCase();
        if (!/^[0-9A-F]{1,2}$/.test(cleanHex)) {
            alert("Enter a valid 2-digit Hex string (00-FF).");
            return;
        }
        cleanHex = cleanHex.padStart(2, '0');

        const a2 = parseInt(pinA2.getAttribute('data-state'));
        const a1 = parseInt(pinA1.getAttribute('data-state'));
        const a0 = parseInt(pinA0.getAttribute('data-state'));
        
        const targetRow = (a2 << 2) | (a1 << 1) | a0;
        const targetCol = parseInt(colInput.value) || 0;

        // Commit value to virtual memory state matrix
        ramMatrix[targetRow][targetCol] = cleanHex;

        // Trigger visual write pulse animation at the grid intersection
        const targetedCellDOM = document.getElementById(`cell-${targetRow}-${targetCol}`);
        if (targetedCellDOM) {
            targetedCellDOM.querySelector('.cell-val').textContent = cleanHex;
            
            // Execute clock synchronization flash overlay
            targetedCellDOM.classList.add('flash-write');
            setTimeout(() => {
                targetedCellDOM.classList.remove('flash-write');
            }, 300);
        }
    });

    // Bootstrap subsystem configurations
    buildMatrix();
    evaluateSubsystemCircuit();
});
