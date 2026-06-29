document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('memoryGrid');
    const regACCDisplay = document.getElementById('regACC');
    const regADDRDisplay = document.getElementById('regADDR');
    const regPCDisplay = document.getElementById('regPC');
    const regIRDisplay = document.getElementById('regIR');
    const irDecoder = document.getElementById('irDecoder');
    const sharedDataBusDisplay = document.getElementById('sharedDataBus');
    const aluAccVal = document.getElementById('aluAccVal');
    const aluBusVal = document.getElementById('aluBusVal');
    const manualInput = document.getElementById('manualInput');

    // LMC Precision Architectural Registers (Bound 000-999)
    let ACC = 0;
    let ADDR = 0;
    let PC = 0;
    let IR = 0;
    let DATA_BUS = 0;

    const TOTAL_CELLS = 64;
    const ram = new Array(TOTAL_CELLS).fill(0);

    // Seed a standard manual subtraction problem for student practice runs
    ram[0] = 505; // LDA 05 (Load contents of cell 05 into ACC)
    ram[1] = 206; // SUB 06 (Subtract contents of cell 06 from ACC)
    ram[2] = 307; // STA 07 (Store ACC output into memory cell 07)
    ram[3] = 0;   // HLT / DAT configuration block
    
    ram[5] = 45;  // Data variable 1
    ram[6] = 12;  // Data variable 2

    function buildLmcGrid() {
        grid.innerHTML = '';
        for (let i = 0; i < TOTAL_CELLS; i++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.id = `cell-${i}`;
            cell.innerHTML = `
                <div class="addr-header">#${i.toString().padStart(2, '0')}</div>
                <div class="val-lmc">${ram[i].toString().padStart(3, '0')}</div>
            `;
            cell.addEventListener('click', () => { ADDR = i; updateUI(); });
            grid.appendChild(cell);
        }
    }

    function decodeInstruction(instructionValue) {
        if (instructionValue === 0) return "000: HLT (Halt)";
        const opcode = Math.floor(instructionValue / 100);
        const operand = instructionValue % 100;

        switch(opcode) {
            case 1: return `1${operand.toString().padStart(2,'0')}: ADD #${operand}`;
            case 2: return `2${operand.toString().padStart(2,'0')}: SUB #${operand}`;
            case 3: return `3${operand.toString().padStart(2,'0')}: STA #${operand}`;
            case 5: return `5${operand.toString().padStart(2,'0')}: LDA #${operand}`;
            default: return `${instructionValue.toString().padStart(3,'0')}: DAT (Data)`;
        }
    }

    function updateUI() {
        // Render raw integers cleanly padded to match typical machine layouts
        regACCDisplay.textContent = ACC.toString().padStart(3, '0');
        regADDRDisplay.textContent = ADDR.toString().padStart(2, '0');
        regPCDisplay.textContent = PC.toString().padStart(2, '0');
        regIRDisplay.textContent = IR.toString().padStart(3, '0');
        sharedDataBusDisplay.textContent = DATA_BUS.toString().padStart(3, '0');

        aluAccVal.textContent = ACC.toString().padStart(3, '0');
        aluBusVal.textContent = DATA_BUS.toString().padStart(3, '0');
        irDecoder.textContent = decodeInstruction(IR);

        // Reset and clear active tracking indicator overlays
        document.querySelectorAll('.cell').forEach(c => c.classList.remove('pointer-active', 'pc-highlight'));
        
        const pcCell = document.getElementById(`cell-${PC}`);
        if (pcCell) pcCell.classList.add('pc-highlight');
        
        const addrCell = document.getElementById(`cell-${ADDR}`);
        if (addrCell) addrCell.classList.add('pointer-active');
    }

    // Bus Signal Intercepts and Triggers
    document.getElementById('btnInject').addEventListener('click', () => {
        const val = parseInt(manualInput.value);
        if (val >= 0 && val <= 999) { DATA_BUS = val; updateUI(); }
    });

    document.getElementById('btnPctoAddr').addEventListener('click', () => { ADDR = PC; updateUI(); });
    document.getElementById('btnIncPC').addEventListener('click', () => { PC = (PC + 1) & 0x3F; updateUI(); });

    document.getElementById('btnMemToBus').addEventListener('click', () => { DATA_BUS = ram[ADDR]; updateUI(); });
    document.getElementById('btnBusToMem').addEventListener('click', () => {
        ram[ADDR] = DATA_BUS;
        const target = document.querySelector(`#cell-${ADDR} .val-lmc`);
        if (target) target.textContent = DATA_BUS.toString().padStart(3, '0');
        updateUI();
    });

    // The explicit shortcut feature requested to bypass shared bus constraints
    document.getElementById('btnAccToMem').addEventListener('click', () => {
        ram[ADDR] = ACC;
        const target = document.querySelector(`#cell-${ADDR} .val-lmc`);
        if (target) target.textContent = ACC.toString().padStart(3, '0');
        updateUI();
    });

    document.getElementById('btnBusToAcc').addEventListener('click', () => { ACC = DATA_BUS; updateUI(); });
    document.getElementById('btnAccToBus').addEventListener('click', () => { DATA_BUS = ACC; updateUI(); });
    document.getElementById('btnBusToIR').addEventListener('click', () => { IR = DATA_BUS; updateUI(); });
    
    document.getElementById('btnBusToAddr').addEventListener('click', () => {
        ADDR = DATA_BUS % 100; // Isolate the 2-digit operand address fields securely
        updateUI();
    });

    // Arithmetic pulses bounded strictly within LMC specs (000 - 999)
    document.getElementById('btnAluAdd').addEventListener('click', () => { ACC = (ACC + DATA_BUS) % 1000; updateUI(); });
    document.getElementById('btnAluSub').addEventListener('click', () => {
        ACC = ACC - DATA_BUS;
        if (ACC < 0) ACC = 0; // Prevent negative numbers from dropping past boundary baselines
        updateUI();
    });

    // Append this configuration code block directly inside your DOMContentLoaded event loop:

document.getElementById('btnResetLmc').addEventListener('click', () => {
    // 1. Flush core hardware state registers back to zero boundaries
    ACC = 0;
    ADDR = 0;
    PC = 0;
    IR = 0;
    DATA_BUS = 0;

    // 2. Clear out the RAM array and reload the default sample problem
    ram.fill(0);
    ram[0] = 505; // LDA 05
    ram[1] = 206; // SUB 06
    ram[2] = 307; // STA 07
    ram[3] = 0;   // HLT
    ram[5] = 45;  // Variable A
    ram[6] = 12;  // Variable B

    // 3. Update all 64 layout storage nodes inside the HTML grid view
    for (let i = 0; i < TOTAL_CELLS; i++) {
        const targetCell = document.querySelector(`#cell-${i} .val-lmc`);
        if (targetCell) {
            targetCell.textContent = ram[i].toString().padStart(3, '0');
        }
    }

    // 4. Force global UI panel repaint
    updateUI();
});


    buildLmcGrid();
    updateUI();
});
