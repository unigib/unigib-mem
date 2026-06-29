document.addEventListener('DOMContentLoaded', () => {
    const pinA1 = document.getElementById('pinA1');
    const pinA0 = document.getElementById('pinA0');
    const addrReadout = document.getElementById('addrReadout');
    const decReadout = document.getElementById('decReadout');
    const dataInput = document.getElementById('dataInput');
    const btnPulse = document.getElementById('btnPulse');
    const inputWire = document.getElementById('inputWire');

    const memoryState = ['00', '00', '00', '00'];

    // 1. Hook Selector Inputs
    [pinA1, pinA0].forEach(pin => {
        pin.addEventListener('click', () => {
            const current = pin.getAttribute('data-state');
            const next = current === '0' ? '1' : '0';
            pin.setAttribute('data-state', next);
            pin.textContent = next;
            evaluateDemuxCircuit();
        });
    });

    // 2. Main Logic Routing Evaluation Loop
    function evaluateDemuxCircuit() {
        const a1 = parseInt(pinA1.getAttribute('data-state'));
        const a0 = parseInt(pinA0.getAttribute('data-state'));

        // Calculate decoded index matching selector bus values
        const targetAddressIndex = (a1 << 1) | a0;

        // Sync Text Readouts
        addrReadout.textContent = `${a1}${a0}`;
        decReadout.textContent = targetAddressIndex;

        // Clear active logic traces across elements
        document.querySelectorAll('.gate-logic').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('.mem-row').forEach(el => el.classList.remove('selected'));

        // Energize targeted logic pathway indicators
        document.getElementById(`logic${targetAddressIndex}`).classList.add('active');
        document.getElementById(`row${targetAddressIndex}`).classList.add('selected');
        
        // Turn input tracking wire on if data field is filled
        if(dataInput.value.trim() !== '') {
            inputWire.classList.add('active');
        } else {
            inputWire.classList.remove('active');
        }
    }

    // 3. Pulse the Signal to Write to Memory
    btnPulse.addEventListener('click', () => {
        let cleanHex = dataInput.value.trim().toUpperCase();
        if (!/^[0-9A-F]{1,2}$/.test(cleanHex)) {
            alert("Enter a valid 2-digit Hex string (00-FF).");
            return;
        }
        cleanHex = cleanHex.padStart(2, '0');

        const a1 = parseInt(pinA1.getAttribute('data-state'));
        const a0 = parseInt(pinA0.getAttribute('data-state'));
        const targetIndex = (a1 << 1) | a0;

        // Save data value down to array element 
        memoryState[targetIndex] = cleanHex;

        // Execute temporary circuit pulse animation overlay
        const activeRowDOM = document.getElementById(`row${targetIndex}`);
        activeRowDOM.querySelector('.cell-val').textContent = cleanHex;
        
        activeRowDOM.classList.add('flash-pulse');
        setTimeout(() => {
            activeRowDOM.classList.remove('flash-pulse');
        }, 350);
    });

    // Bootstrap hardware assessment initialization routines
    evaluateDemuxCircuit();
});
