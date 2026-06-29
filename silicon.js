document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('circuitCanvas');
    const ctx = canvas.getContext('2d');

    // Pin UI bindings
    const pinIds = ['pinA3', 'pinA2', 'pinA1', 'pinA0'];
    const pins = pinIds.map(id => document.getElementById(id));
    
    const binReadout = document.getElementById('binReadout');
    const hexReadout = document.getElementById('hexReadout');
    const dataBusLine = document.getElementById('dataBusLine');
    const dataBusValue = document.getElementById('dataBusValue');
    const dataBusBin = document.getElementById('dataBusBin');

    // 16-cell hardcoded mock values stored in memory (0x00 to 0x0F)
    const siliconMemory = [
        0xAA, 0xBB, 0xCC, 0xDD,
        0x11, 0x22, 0x33, 0x44,
        0x55, 0x66, 0x77, 0x88,
        0xFF, 0xEE, 0xDD, 0x00
    ];

    // Click event routing for pin toggling
    pins.forEach(pin => {
        pin.addEventListener('click', () => {
            const state = pin.getAttribute('data-state');
            const next = state === '0' ? '1' : '0';
            pin.setAttribute('data-state', next);
            pin.textContent = next;
            evaluateHardwareCircuit();
        });
    });

    function evaluateHardwareCircuit() {
        // Collect individual pin hardware values
        const a3 = parseInt(document.getElementById('pinA3').getAttribute('data-state'));
        const a2 = parseInt(document.getElementById('pinA2').getAttribute('data-state'));
        const a1 = parseInt(document.getElementById('pinA1').getAttribute('data-state'));
        const a0 = parseInt(document.getElementById('pinA0').getAttribute('data-state'));

        // Decode rows (Y) and columns (X) using 2-bit slices
        const selectedRow = (a3 << 1) | a2; 
        const selectedCol = (a1 << 1) | a0; 
        const absoluteAddress = (selectedRow * 4) + selectedCol;

        // UI text synchronization
        const fullBinStr = `${a3}${a2}${a1}${a0}`;
        binReadout.textContent = fullBinStr;
        hexReadout.textContent = absoluteAddress.toString(16).toUpperCase();

        // Extract raw data from memory matrix
        const dataByte = siliconMemory[absoluteAddress];
        dataBusValue.textContent = `0x${dataByte.toString(16).toUpperCase().padStart(2, '0')}`;
        dataBusBin.textContent = dataByte.toString(2).padStart(8, '0');

        // Toggle Data Bus visibility state
        if (dataByte > 0) {
            dataBusLine.classList.add('energized');
        } else {
            dataBusLine.classList.remove('energized');
        }

        renderCanvasGraphics(a3, a2, a1, a0, selectedRow, selectedCol);
    }

    function renderCanvasGraphics(a3, a2, a1, a0, targetRow, targetCol) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Core Layout Coordinates
        const gridStartX = 220;
        const gridStartY = 120;
        const cellSize = 65;
        const spacing = 15;

        // Color Palette Configuration
        const colorActive = '#10b981';
        const colorInactive = '#374151';
        const colorRowWire = '#f43f5e';
        const colorColWire = '#3b82f6';
        const colorDataLine = '#fbbf24';

        // 1. Draw Inversion Gates (NOT) and Input Address Line Traces
        ctx.font = '11px monospace';
        const inputPins = [
            { label: 'A3', val: a3, x: 20 },
            { label: 'A2', val: a2, x: 60 },
            { label: 'A1', val: a1, x: 100 },
            { label: 'A0', val: a0, x: 140 }
        ];

        inputPins.forEach(p => {
            // Main vertical trace wire line
            ctx.strokeStyle = p.val === 1 ? colorActive : colorInactive;
            ctx.lineWidth = p.val === 1 ? 3 : 1.5;
            ctx.beginPath();
            ctx.moveTo(p.x, 30);
            ctx.lineTo(p.x, 320);
            ctx.stroke();

            // Intersecting NOT Inversion bubble trace branch
            ctx.strokeStyle = p.val === 0 ? colorActive : colorInactive;
            ctx.lineWidth = p.val === 0 ? 3 : 1.5;
            ctx.beginPath();
            ctx.moveTo(p.x, 50);
            ctx.lineTo(p.x + 20, 70);
            ctx.lineTo(p.x + 20, 320);
            ctx.stroke();

            // Graphical block overlay representing the physical NOT logic bubble
            ctx.fillStyle = '#1f2937';
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 1;
            ctx.fillRect(p.x + 5, 55, 12, 12);
            ctx.fillStyle = '#ffffff';
            ctx.fillText('N', p.x + 8, 65);
        });

        // 2. Render Matrix Cell Intersections
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                const cellX = gridStartX + c * (cellSize + spacing);
                const cellY = gridStartY + r * (cellSize + spacing);
                const isCellSelected = (r === targetRow && c === targetCol);
                const currentLinearIndex = (r * 4) + c;

                // Draw X / Column Selection lines stretching down from decoders
                if (c === targetCol) {
                    ctx.strokeStyle = colorColWire;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(cellX + cellSize / 2, 10);
                    ctx.lineTo(cellX + cellSize / 2, cellY);
                    ctx.stroke();
                }

                // Draw Y / Row Selection lines stretching left from decoders
                if (r === targetRow) {
                    ctx.strokeStyle = colorRowWire;
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(170, cellY + cellSize / 2);
                    ctx.lineTo(cellX, cellY + cellSize / 2);
                    ctx.stroke();
                }

                // Render Silicon Transistor Cell Boxes
                ctx.fillStyle = isCellSelected ? '#065f46' : '#1f2937';
                ctx.strokeStyle = isCellSelected ? colorActive : '#4b5563';
                ctx.lineWidth = isCellSelected ? 3 : 1;
                ctx.fillRect(cellX, cellY, cellSize, cellSize);
                ctx.strokeRect(cellX, cellY, cellSize, cellSize);

                // Print physical hex data embedded inside the cell
                ctx.fillStyle = isCellSelected ? '#ffffff' : '#9ca3af';
                ctx.font = 'bold 12px monospace';
                ctx.fillText(`[${currentLinearIndex}]`, cellX + 6, cellY + 22);
                ctx.font = '14px monospace';
                ctx.fillStyle = isCellSelected ? colorDataLine : '#ffffff';
                ctx.fillText(`0x${siliconMemory[currentLinearIndex].toString(16).toUpperCase().padStart(2, '0')}`, cellX + 14, cellY + 45);
            }
        }

        // 3. Draw Shared Output Data Bus Line System Trace
        if (targetRow !== null && targetCol !== null) {
            const activeCellX = gridStartX + targetCol * (cellSize + spacing);
            const activeCellY = gridStartY + targetRow * (cellSize + spacing);

            ctx.strokeStyle = colorDataLine;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(activeCellX + cellSize, activeCellY + cellSize - 10);
            ctx.lineTo(canvas.width - 20, activeCellY + cellSize - 10);
            ctx.lineTo(canvas.width - 20, canvas.height - 15);
            ctx.stroke();
            
            ctx.fillStyle = colorDataLine;
            ctx.beginPath();
            ctx.arc(activeCellX + cellSize, activeCellY + cellSize - 10, 5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Initialize layout configurations on load execution
    evaluateHardwareCircuit();
});
